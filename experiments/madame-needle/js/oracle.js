// Decides what Madame Needle says. No model, no page and no clock in here, only choices.
import { isCrisis } from './crisis.js';
import { hardSubject } from './hard-subjects.js';
import { normalise } from './matcher.js';
import { Memory, hasSlots } from './memory.js';

// Below this best score a message matches nothing well enough. Chosen on tests/dev.json.
const CONFUSED_BELOW = 0.25;
// How much of the previous turn's scores carry into this one.
const CARRY = 0.2;
const FOLLOW_UP_CARRY = 4;
const PREFER_SLOTS = 0.6;
// After a crisis message, this many turns stay out of character.
const QUIET_TURNS = 2;
// After a loss or abuse, the spirits stay silent for this many more turns.
const SILENT_TURNS = 2;

const FOLLOW_UP = /^(?:(?:but|and|so|ok|okay|wait|no|yes|um|uh|well|oh|hmm*|huh|lol) )*(?:why(?: not)?|how(?: so| come)?|what(?: do you mean(?: by that)?| does that mean)?|really|seriously|for real|tell me more|say more|go on|more|explain|explain that|like what|says who|and|then what|and then|what else|what then|are you sure|you sure|is that (?:true|so|bad|good)|ok|okay|yes|no|yeah|yep|nope|hmm*|oh|huh|wow|sure|maybe|i see|interesting)(?: (?:is that|though|please|exactly|then|tho|madame|madame needle))*$/;

export class Oracle {
  #matcher;
  #data;
  #random;
  #memory = new Memory();
  #context = null;
  #quietTurns = 0;
  #hardSubject = null;
  #silentTurns = 0;
  #turn = 0;
  #lastUsed = new Map();

  constructor({ matcher, data, random = Math.random }) {
    this.#matcher = matcher;
    this.#data = data;
    this.#random = random;
  }

  /**
   * Handles messages that must not reach the model. Call this first, for every message.
   * @returns {object | null} a serious card, or null when the message is an ordinary one
   */
  screen(message) {
    const crisis = isCrisis(normalise(message));
    if (!crisis && this.#quietTurns === 0) return null;
    this.#quietTurns = crisis ? QUIET_TURNS : this.#quietTurns - 1;
    this.#context = null;
    this.#hardSubject = null;
    const { first, after, links } = this.#data.CRISIS;
    return { kind: 'serious', title: '', text: crisis ? first : after, links };
  }

  /** @returns {object} the fortune card for an ordinary message. `canWhisper` says if the spirits may comment. */
  answer(message, embedding) {
    this.#turn += 1;
    this.#memory.learn(message);
    const normalised = normalise(message);
    const isFollowUp = FOLLOW_UP.test(normalised);
    this.#hardSubject = hardSubject(message) ?? (isFollowUp ? this.#hardSubject : null);
    if (this.#hardSubject) {
      this.#silentTurns = SILENT_TURNS;
      this.#context = null;
      return { ...this.#reply(this.#data.HARD_SUBJECTS[this.#hardSubject], isFollowUp), canWhisper: false };
    }
    const canWhisper = this.#silentTurns === 0;
    if (!canWhisper) this.#silentTurns -= 1;
    const topic = this.#match(normalised, embedding, isFollowUp);
    if (topic) return { ...this.#reply(topic, isFollowUp), canWhisper };
    this.#context = null;
    return { ...this.#card('confused', this.#data.CONFUSED, this.#data.CONFUSED.replies), canWhisper };
  }

  #reply(topic, isFollowUp) {
    return this.#card('fortune', topic, isFollowUp ? topic.followups : topic.replies, topic.replies);
  }

  #match(normalised, embedding, isFollowUp) {
    if (!normalised || (isFollowUp && !this.#context)) return null;
    const carry = isFollowUp ? FOLLOW_UP_CARRY : CARRY;
    const scores = this.#matcher.score(normalised, embedding)
      .map((score, index) => score + carry * (this.#context?.[index] ?? 0));
    const best = Math.max(...scores);
    if (best < CONFUSED_BELOW) return null;
    // Capped at 1 so that a run of follow-ups does not pin the conversation to one topic.
    this.#context = scores.map((score) => score / Math.max(1, best));
    return this.#topic(this.#matcher.topics[scores.indexOf(best)]);
  }

  #topic(id) {
    return this.#data.TOPICS.find((topic) => topic.id === id);
  }

  #card(kind, topic, ...pools) {
    return { kind, topic: topic.id, title: topic.title, text: this.#pick(pools) };
  }

  /** Prefers a reply that has not been used, then the one used longest ago. */
  #pick(pools) {
    const usable = pools.map((pool) => pool
      .map((template) => ({ template, text: this.#memory.fill(template) }))
      .filter(({ text }) => text !== null));
    const fresh = usable.map((pool) => pool.filter(({ template }) => !this.#lastUsed.has(template)))
      .find((pool) => pool.length > 0);
    const chosen = fresh ? this.#pickFresh(fresh) : this.#oldest(usable.flat());
    this.#lastUsed.set(chosen.template, this.#turn);
    return chosen.text;
  }

  #pickFresh(replies) {
    const personal = replies.filter(({ template }) => hasSlots(template));
    const general = replies.filter(({ template }) => !hasSlots(template));
    const usePersonal = personal.length > 0 && (general.length === 0 || this.#random() < PREFER_SLOTS);
    const pool = usePersonal ? personal : general;
    return pool[Math.floor(this.#random() * pool.length)];
  }

  #oldest(replies) {
    return replies.reduce((oldest, reply) =>
      (this.#lastUsed.get(reply.template) < this.#lastUsed.get(oldest.template) ? reply : oldest));
  }
}
