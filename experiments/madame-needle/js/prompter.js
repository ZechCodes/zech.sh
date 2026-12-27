// Decides what Madame Needle raises next, and whether she should: a question on the subject, the
// one that follows from an answer, something the visitor told her a while ago, or a new subject.

// She does not ask a question on more turns in a row than this, unless one leads to the next.
const MAX_STREAK = 2;
const MAX_CHAIN = 4;
const ASK_AGAIN = 0.75;
// How old something must be before she returns to it, and how long she waits before another.
const RIPE_AFTER = 4;
const RECALL_GAP = 5;
const RECALL_CHANCE = 0.6;
// In season, how often she picks one of the season's questions when she could ask anything.
const FESTIVE_CHANCE = 0.4;
// Not raised with somebody who has mentioned a death, an illness, abuse or a crisis.
const TENDER_TOPICS = new Set(['pets', 'family', 'love', 'ghosts', 'meaning', 'joke', 'sleep', 'health']);
// Subjects on which old stories can wait.
export const HEAVY_TOPICS = new Set(['sad', 'stress', 'angry']);

export class Prompter {
  #tree;
  #callbacks;
  #memory;
  #random;
  #turn = 0;
  #streak = 0;
  #asked = new Set();
  #notes = [];
  #learnedOn = new Map();
  #lastRecall = 0;
  #isTender = false;

  constructor({ tree, callbacks, memory, random }) {
    this.#tree = tree;
    this.#callbacks = callbacks;
    this.#memory = memory;
    this.#random = random;
  }

  startTurn() {
    this.#turn += 1;
  }

  /** From here on, nothing the visitor said is brought up again, and some subjects are left alone. */
  beTender() {
    this.#isTender = true;
    this.#notes = [];
  }

  get isTender() {
    return this.#isTender;
  }

  learned(slot) {
    this.#learnedOn.set(slot, this.#turn);
  }

  /** Keeps a line about something the visitor told her, to be said much later. */
  keep(text) {
    if (!this.#isTender) this.#notes.push({ text, turn: this.#turn });
  }

  /** A turn that ends on a statement. */
  rest() {
    this.#streak = 0;
  }

  /**
   * @param {object} situation
   * @param {string | null} situation.topic
   * @param {string | null} [situation.then] the question that follows from an answer
   * @param {boolean} [situation.isPrompted] the message itself was about the topic
   * @param {boolean} [situation.isNews] the visitor has just told her something, so this is no time for old stories
   * @param {boolean} [situation.isStuck] nothing was said that she can go on with, so it is up to her
   * @param {boolean} [situation.isTerse] the visitor is only saying "yes" and "ok"
   * @returns {{question?: object, text: string} | null}
   */
  next({ topic, then = null, isPrompted = false, isNews = false, isStuck = false, isTerse = false }) {
    const memory = isNews || then ? null : this.#remember(topic, isStuck);
    if (memory) return memory;
    const following = then && this.#find(then);
    if (following && (following.ask === '' || this.#streak < MAX_CHAIN)) return this.#ask(following);
    if (!isStuck && (this.#streak >= MAX_STREAK || (this.#streak > 0 && this.#random() >= ASK_AGAIN))) return null;
    const askable = this.#tree.filter((question) => !question.chained && (isPrompted || !question.prompted) && this.#isAskable(question));
    const onTopic = askable.filter((question) => question.topic === topic);
    const general = askable.filter((question) => !question.topic || question.anytime);
    const pool = [
      onTopic.filter(({ learns }) => learns), // "What is your cat called?" before anything else about the cat
      onTopic,
      ...(isTerse ? [general.filter(({ branches }) => branches.some(({ id }) => id === 'yes'))] : []),
      general,
    ].find((questions) => questions.length > 0);
    if (!pool) return null;
    const festive = pool.filter((question) => question.festive);
    return this.#ask(this.#choose(festive.length > 0 && this.#random() < FESTIVE_CHANCE ? festive : pool));
  }

  /** Asks a particular question, if it still makes sense. */
  open(id) {
    const question = this.#find(id);
    return question ? this.#ask(question) : null;
  }

  #find(id) {
    return this.#tree.find((question) => question.id === id && this.#isAskable(question));
  }

  #isAskable({ id, ask, learns, unless, spooky, festive, topic, early, after = 0 }) {
    if (this.#asked.has(id) || this.#turn < after || (early && this.#turn > 3)) return false;
    if (this.#isTender && (spooky || festive || TENDER_TOPICS.has(topic))) return false;
    if (unless && this.#memory.recall(unless)) return false;
    // They told her, but not in words she could keep.
    if (learns && this.#learnedOn.has(learns) && !this.#memory.recall(learns)) return false;
    // "Your cat" is known, but not by name.
    if (learns && this.#memory.recall(learns) && !(learns === 'pet' && this.#memory.recall('pet').startsWith('your '))) return false;
    return this.#memory.fill(ask) !== null;
  }

  #ask(question) {
    this.#asked.add(question.id);
    this.#streak += 1;
    return { question, text: this.#memory.fill(question.ask) };
  }

  #remember(topic, isStuck) {
    if (this.#isTender || HEAVY_TOPICS.has(topic) || this.#turn - this.#lastRecall < RECALL_GAP) return null;
    const isRipe = (turn) => turn !== undefined && this.#turn - turn >= RIPE_AFTER;
    const notes = this.#notes.filter(({ turn }) => isRipe(turn));
    const callbacks = this.#callbacks.filter((question) => isRipe(this.#learnedOn.get(question.about)) && this.#isAskable(question));
    if (notes.length + callbacks.length === 0 || (!isStuck && this.#random() >= RECALL_CHANCE)) return null;
    this.#lastRecall = this.#turn;
    const chosen = this.#choose([...notes, ...callbacks]);
    if (chosen.ask) return this.#ask(chosen);
    this.#notes.splice(this.#notes.indexOf(chosen), 1);
    this.rest();
    return { text: chosen.text };
  }

  #choose(list) {
    return list[Math.floor(this.#random() * list.length)];
  }
}
