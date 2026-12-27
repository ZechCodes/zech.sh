// One visit: where they are in the tree, what has been said, and what she says next.
//
// A turn has two halves. `read` asks Needle's scores what the message is and which blank it could
// fill. Then the caller has Needle fill that blank, and `answer` says something. No model, no page
// and no clock in here, only choices.
import { isTitle } from './blanks.js';
import { isCrisis } from './crisis.js';
import { hardSubject } from './hard-subjects.js';
import { LinePicker } from './line-picker.js';
import { normalise } from './matcher.js';
import { Memory, hasSlots } from './memory.js';
import { HEAVY_TOPICS, Prompter } from './prompter.js';
import { isBrief, isFollowUp, isQuestion, mentionsThem, stillHurts } from './quiet.js';
import { isHalfGoodbye, readAnswer, readChange, readMention, readRefusal, readSubject } from './reader.js';

// After a crisis message, this many turns stay out of character, and up to this many more while the
// visitor only says things like "ok" and "no".
const QUIET_TURNS = 2;
const EXTRA_QUIET_TURNS = 4;
// After a loss or abuse, she stays plain and the spirits stay silent for this many more turns.
const SILENT_TURNS = 4;
// How sure Needle must be that somebody has moved on from it.
const MOVED_ON = { saying: 0.4, asking: 0.3, thanking: 0.3 };
// Shortly after a loss or abuse, these still count as talking about it.
const CLOSE_TO_HOME = new Set(['sad', 'stress', 'angry', 'family', 'pets', 'love', 'health', 'ghosts', 'meaning', 'sleep', 'howareyou', 'greeting', 'thanks', 'goodbye', 'confused', 'compliment', 'insult']);
const MOVES_ON = new Set(['fortune', 'trivia', 'good_news']);
// She does these however faintly she hears them. A card, a kind word or a name is never far off.
const ALWAYS_DONE = new Set(['fortune', 'another', 'recall', 'bad_news']);

// What a fact is about, when she has nothing better to go on.
const TOPIC_OF_FACT = { pet: 'pets', job: 'work', place: 'travel', event: 'stress', person: null, name: null, thing: null };
const NO_SUBJECT = { topic: null, move: null, certainty: 'none', strength: 0, about: null, score: 0 };
// Too short to hold a fact, unless it answers a question.
const WORDS_IN_A_MENTION = 2;
const WORDS_IN_A_NAME = 3;
const FAINT = 0.3;

// A reaction and a question this short share one bubble.
const ONE_BUBBLE = 110;
const ASIDE_CHANCE = 0.4;

export class Conversation {
  #data;
  #plainData;
  #matcher;
  #lines;
  #prompter;
  #random;
  #memory = new Memory();
  /** The node she is waiting at, if any, and whether she has already put its question again. */
  #pending = null;
  #hasAskedAgain = false;
  #topic = null;
  #lastWasCard = false;
  /** She left the last word to the visitor, so a scrap of a message carries on from there. */
  #isListening = false;
  /** She has just asked them to say it again. Twice in a row would be tiresome. */
  #wasLost = false;
  /** Her last line would have fitted anything. Twice in a row would be evasive. */
  #wasVague = false;
  /** How many very short messages have come in a row. */
  #shortMessages = 0;
  #quietTurns = 0;
  #extraQuietTurns = 0;
  #hadCrisis = false;
  /** What was last mentioned that calls for plain words, and whether she is still on it. */
  #hardSubject = null;
  #isPlain = false;
  #silentTurns = 0;

  /**
   * @param {object} data everything she can say
   * @param {object} [plainData] the same without the lines that are only for fun, for when
   *   something hard has been said
   */
  constructor({ matcher, data, plainData = data, random = Math.random }) {
    this.#data = data;
    this.#plainData = plainData;
    this.#random = random;
    this.#matcher = matcher;
    this.#lines = new LinePicker((template, extra) => this.#memory.fill(template, extra), random);
    this.#prompter = new Prompter({ tree: data.TREE, callbacks: data.CALLBACKS, memory: this.#memory, random });
  }

  /** She speaks first. @returns {object} her opening turn */
  begin() {
    const { question, text } = this.#prompter.open('name');
    this.#wait(question);
    return { kind: 'chat', topic: 'greeting', messages: [{ text: this.#pick(this.#data.OPENINGS) }, { text }], canWhisper: false };
  }

  /**
   * Handles messages that must not reach the model. Call this first, for every message.
   * @returns {object | null} a serious turn, or null when the message is an ordinary one
   */
  screen(message) {
    const crisis = isCrisis(normalise(message));
    if (crisis) {
      this.#quietTurns = QUIET_TURNS;
      this.#extraQuietTurns = EXTRA_QUIET_TURNS;
      this.#hadCrisis = true;
    } else if (this.#hadCrisis && stillHurts(message)) {
      // Not one of the phrases, but this is no time to be sure of that.
      this.#extraQuietTurns = EXTRA_QUIET_TURNS;
    } else if (this.#quietTurns > 0) {
      this.#quietTurns -= 1;
    } else if (this.#extraQuietTurns > 0 && isBrief(message)) {
      this.#extraQuietTurns -= 1;
    } else {
      this.#extraQuietTurns = 0;
      return null;
    }
    this.#goQuiet();
    // Afterwards she only listens, until the visitor has moved on.
    this.#hardSubject = 'crisis';
    this.#isPlain = true;
    this.#silentTurns = SILENT_TURNS;
    const { first, after, links } = this.#data.CRISIS;
    return { kind: 'serious', messages: [{ text: crisis ? first : after, links }], canWhisper: false };
  }

  /**
   * Reads an ordinary message. Changes nothing, so it can be thrown away if the visitor types on.
   * @param {Float32Array} embedding Needle's embedding of it
   * @returns {object} a reading, for `answer`. `wants` is the blank Needle should fill from the
   *   message, if any. `by` says who decided what the message is: 'needle', or 'code'.
   */
  read(message, embedding) {
    const normalised = normalise(message);
    const node = this.#pending;
    // A message made only of pictures has nothing for Needle to read.
    const scores = normalised ? this.#matcher.score(embedding, node?.id ?? null) : null;
    const subject = scores ? readSubject(scores.subjects, this.#topic, scores.leaving) : NO_SUBJECT;
    const heard = scores && node && readAnswer(scores.answer, subject, node);
    const refusal = heard ? this.#refusalOfName(node, heard, scores) : null;
    const isUnclear = heard?.certainty !== 'clear' && (subject.certainty === 'none' || ['no', 'refuse'].includes(subject.move));
    const answer = refusal === 'refuse' && isUnclear ? { ...heard, branch: null, move: 'refuse', certainty: 'clear' } : heard;
    const reading = {
      message,
      words: normalised ? normalised.split(' ').length : 0,
      node,
      answer,
      subject: answer?.move === 'away' ? readChange(subject) : subject,
      wants: null,
      by: 'needle',
    };
    reading.hard = this.#weigh(reading);
    if (reading.hard?.isPlain || !normalised) return { ...reading, by: 'code' };
    if (this.#silentTurns > 0) return reading;
    return { ...reading, wants: refusal ? null : this.#blankIn(reading, readMention(scores.mentions)) };
  }

  /** "Rather not say" is no name, whatever the tool makes of it. */
  #refusalOfName(node, answer, scores) {
    const isTold = answer.branch === 'tells' && answer.certainty !== 'none';
    return node.learns === 'name' && !isTold ? readRefusal(scores.answer, scores.subjects, answer.branch === 'no') : null;
  }

  #blankIn({ node, answer, subject, words }, mention) {
    if (this.#mayBeName(node, answer, subject, words)) return this.#told(node).fills;
    if (answer?.branch && answer.certainty !== 'none') return this.#branch(node, answer.branch).fills ?? null;
    // Not sure it is an answer: whether the tool finds one in it will tell.
    if (node && answer.certainty === 'none' && this.#couldTell(node, answer)) return this.#told(node).fills;
    const isFree = !answer || answer.certainty === 'none' || answer.move === 'away';
    // "His name is Biscuit" sounds a little like "what is his name?".
    const isStatement = !subject.move || ['scrap', 'good_news'].includes(subject.move) || (subject.move === 'recall' && subject.certainty === 'none');
    const canTell = isFree && words >= WORDS_IN_A_MENTION && isStatement;
    const isOffLimits = this.#prompter.isTender && ['pet', 'person', 'theirName'].includes(mention);
    if (!canTell || isOffLimits) return null;
    if (mention === 'theirName') return [this.#topic, subject.topic].includes('pets') ? 'petName' : 'person';
    return mention;
  }

  /**
   * To an embedding, "Noah" looks like "no" and "Skye" like the weather. The tool can tell, so when
   * a short answer means nothing much by itself, it gets a say.
   */
  #mayBeName(node, answer, subject, words) {
    return node?.learns === 'name' && words <= WORDS_IN_A_NAME && answer.branch !== 'mood' && (answer.branch === 'no' || subject.strength < FAINT);
  }

  /** Whether an unclear answer would still be welcome, if there is something in it for the blank. */
  #couldTell(node, answer) {
    return Boolean(node.learns) || (answer.branch !== null && answer.branch === this.#told(node)?.id);
  }

  /** The branch for an answer in the visitor's own words. */
  #told(node) {
    return node.branches.find(({ fills }) => fills);
  }

  #branch(node, id) {
    return node.branches.find((branch) => branch.id === id);
  }

  /**
   * Answers a message.
   * @param {object} reading what `read` made of it
   * @param {string | null} value what Needle filled the blank with, checked by blanks.js
   * @returns {{kind: string, topic: string | null, messages: object[], canWhisper: boolean}}
   *   `messages` holds what she says, in order: `{text}`, or `{card: {title, text}}` for a printed fortune.
   *   `canWhisper` says whether the spirits may comment.
   */
  answer(reading, value = null) {
    this.#prompter.startTurn();
    const hard = this.#answerHardSubject(reading);
    if (hard) return hard;

    const isSilent = this.#silentTurns > 0;
    if (isSilent) this.#silentTurns -= 1;
    this.#shortMessages = reading.words <= 2 ? this.#shortMessages + 1 : 0;
    const situation = { ...reading, isSilent, value, learned: value ? this.#learn(reading.wants, value) : [] };
    const wasListening = this.#isListening;
    const wasLost = this.#wasLost;
    // No cold reading for somebody who has mentioned a loss, abuse or a crisis.
    const canBeVague = !isSilent && !this.#prompter.isTender && !this.#wasVague;
    this.#isListening = false;
    this.#wasLost = false;
    this.#wasVague = false;
    const known = { ...situation, canBeVague };
    const turn = this.#answerAtNode(known, wasLost) ?? this.#answerMessage({ ...known, wasListening });
    return { ...turn, canWhisper: turn.topic !== 'goodbye' && !isSilent && reading.words >= 3 };
  }

  // Loss, illness and abuse

  /** @returns {object | null} what this message means for a talk that is, or now becomes, a hard one */
  #weigh({ message, words, subject }) {
    const named = hardSubject(message);
    if (!named && !this.#hardSubject) return null;
    const isAsking = isQuestion(message) && !mentionsThem(message);
    const isElsewhere = subject.move ? MOVES_ON.has(subject.move) : !this.#isCloseToHome(subject.topic);
    const hasMovedOn = isElsewhere && subject.score >= (isAsking ? MOVED_ON.asking : MOVED_ON.saying) && words >= 3 && !isFollowUp(message);
    const isHurting = !hasMovedOn && stillHurts(message);
    return { named, isHurting, isPlain: Boolean(named) || isHurting || (this.#isPlain && this.#silentTurns > 0 && !hasMovedOn) };
  }

  #answerHardSubject({ message, subject, hard }) {
    if (!hard) return null;
    if (hard.named) {
      this.#hardSubject = hard.named;
      this.#memory.forgetPeopleAndPets();
    }
    if (hard.named || hard.isHurting) {
      this.#isPlain = true;
      this.#silentTurns = SILENT_TURNS;
      this.#goQuiet();
      const { replies, listening } = this.#data.HARD_SUBJECTS[this.#hardSubject];
      return this.#plainly(this.#pick(hard.named ? replies : listening));
    }
    this.#isPlain = hard.isPlain;
    if (!hard.isPlain) return null;
    this.#silentTurns -= 1;
    const topic = subject.move === 'bye' && subject.certainty === 'clear' ? 'goodbye' : subject.topic;
    const gentle = subject.score >= MOVED_ON.thanking && !isFollowUp(message) && this.#data.GENTLY[topic];
    if (gentle) return this.#plainly(gentle);
    const { followups, listening, asked = followups } = this.#data.HARD_SUBJECTS[this.#hardSubject];
    return this.#plainly(this.#pick(isFollowUp(message) ? followups : isQuestion(message) ? asked : listening));
  }

  #plainly(text) {
    return { kind: 'gentle', topic: this.#hardSubject, messages: [{ text }], canWhisper: false };
  }

  #goQuiet() {
    this.#data = this.#plainData;
    this.#isListening = false;
    this.#wait(null);
    this.#topic = null;
    this.#prompter.beTender();
    this.#prompter.rest();
  }

  // Answers to what she asked

  #answerAtNode(situation, wasLost) {
    const { node, answer, subject, words, value, learned } = situation;
    if (!node || words === 0) return null;
    if (value && (node.learns || answer.certainty === 'none') && situation.wants === this.#told(node)?.fills) return this.#take(this.#told(node), situation);
    // No answer, but it told her something.
    if (answer.certainty === 'none' && learned.length > 0) return this.#leaveNode(situation);
    if (isHalfGoodbye(answer)) return this.#answerHalfGoodbye(situation);
    if (answer.certainty === 'none') return this.#admitLost(situation, wasLost);
    // "Merry christmas" sounds like a name, and "happy new year" like a mood, but there is no answer in either.
    const isNoAnswer = answer.move === 'away' || (!value && (words <= 2 || answer.certainty === 'weak' || subject.certainty === 'clear'));
    const isGreeting = isNoAnswer && subject.certainty !== 'none' && this.#topicOf(subject.topic)?.greets;
    if (node.again && !this.#hasAskedAgain && (isGreeting || ['laugh', 'nod'].includes(answer.move))) {
      return this.#askAgain(node, this.#pick(isGreeting ? this.#topicOf(subject.topic).replies : this.#poolForMove(answer.move)));
    }
    if (answer.move === 'away') return this.#leaveNode(situation);
    // It may have been a name after all, so she does not conclude that there is none.
    const isDoubtful = answer.branch === 'no' && situation.wants && !value && subject.move !== 'no';
    if (isDoubtful && node.again && !this.#hasAskedAgain) return this.#askAgain(node);
    if (answer.certainty === 'weak' && this.#canHedge(situation)) return this.#hedge(situation);
    if (answer.branch) return this.#take(this.#branch(node, answer.branch), situation);
    return this.#answerMove(situation);
  }

  /** The visitor is talking about something else, unless there is nothing to suggest what. */
  #leaveNode({ node, subject, learned }) {
    if ((subject.certainty !== 'none' && subject.move !== 'scrap') || learned.length > 0) {
      this.#wait(null);
      return null;
    }
    return this.#react({ node, pool: node.other });
  }

  /**
   * Needle could not choose. If the question was about a fact, she asks once more. Otherwise she
   * says something that fits whatever it was, and the talk goes on.
   */
  #admitLost({ node, canBeVague }, wasLost) {
    if (node.learns && !wasLost && !this.#hasAskedAgain) {
      this.#wasLost = true;
      this.#hasAskedAgain = true;
      return this.#reply(node.topic, [this.#pick(this.#data.ASK_AGAIN)]);
    }
    // On a sore subject the question's own lines are the kinder ones.
    if (!canBeVague || node.learns || HEAVY_TOPICS.has(node.topic)) return this.#react({ node, pool: node.other });
    return this.#react({ node, text: this.#beVague(this.#data.COLD) });
  }

  /** Whether a weak answer gets a line that is true of any answer. Some are safe to act on. */
  #canHedge({ node, answer, value, canBeVague }) {
    const isSafe = answer.branch ? this.#branch(node, answer.branch).card || value : ALWAYS_DONE.has(answer.move) || (node.offer && ['yes', 'nod', 'more'].includes(answer.move));
    return canBeVague && !isSafe;
  }

  /** She goes on to the next question only if every answer leads there. */
  #hedge({ node, answer }) {
    const next = new Set(node.branches.map(({ then }) => then).filter(Boolean));
    const reaction = this.#beVague(node.other);
    if (!answer.isReturned) return this.#react({ node, text: reaction, then: next.size === 1 ? [...next][0] : null });
    this.#settleOn(node.topic);
    this.#wait(null);
    return this.#reply(node.topic, [reaction, this.#pick(node.mine ?? this.#data.MINE)]);
  }

  /** Cold reading: a line that sounds true whatever was meant. */
  #beVague(pool, extra = {}) {
    this.#wasVague = true;
    return this.#pickWith(extra, pool);
  }

  /** They may be going, or not. She does not see them off, and does not hold them up with a question. */
  #answerHalfGoodbye({ isSilent }) {
    this.#wait(null);
    this.#prompter.rest();
    this.#isListening = true;
    return this.#reply(this.#topic, [isSilent || this.#prompter.isTender ? this.#pick(this.#data.CONFUSED.statement) : this.#beVague(this.#data.HALF_GOODBYE)]);
  }

  #askAgain(node, greeting = '') {
    this.#hasAskedAgain = true;
    return this.#reply('greeting', [greeting, node.again]);
  }

  #answerMove(situation) {
    const { node, answer: { move }, words } = situation;
    const { WHY_ASKED, MINE, YES_TO_THAT, NO_TO_THAT, UNSURE, REFUSED } = this.#data;
    const accepts = node.offer && ['yes', 'nod', 'more'].includes(move);
    if (accepts) return this.#take(this.#branch(node, 'yes'), situation);
    // With these two the question stays open.
    if (move === 'why') return this.#reply(node.topic, [this.#pick(WHY_ASKED)]);
    if (move === 'you') return this.#reply(node.topic, [this.#pick(node.mine ?? MINE)]);
    // "Yes" is no answer to "which one?", but "yes, the green one" may have been.
    if (move === 'yes') return this.#react({ node, pool: words >= 2 ? node.other : YES_TO_THAT });
    if (move === 'no') return this.#react({ node, pool: words >= 2 ? node.other : NO_TO_THAT });
    if (move === 'unsure') return this.#react({ node, pool: UNSURE });
    if (move === 'refuse') return this.#react({ node, pool: REFUSED });
    if (move === 'bad_news' && HEAVY_TOPICS.has(node.topic)) return this.#react({ node, pool: node.other });
    this.#wait(null);
    if (node.topic) this.#settleOn(node.topic);
    return this.#move(move, situation);
  }

  /** Goes down a branch. A line that needs a blank Needle could not fill is never used. */
  #take(branch, { node, value, learned, words, answer, canBeVague }) {
    const extra = value ? { it: value } : {};
    const isPersonal = (line) => line.includes('{it}') || learned.some((fact) => line.includes(`{${fact}}`));
    const usable = branch.says.filter((line) => this.#memory.fill(line, extra) !== null && (!branch.fills || value || !hasSlots(line)));
    if (usable.length === 0 && node.again && !this.#hasAskedAgain) return this.#askAgain(node);
    if (usable.length === 0) return this.#react({ node, pool: node.other });
    // Not sure it was an answer, but they did say this. A fact has lines of its own.
    const isGuess = value && !node.learns && answer.certainty !== 'clear' && canBeVague && !HEAVY_TOPICS.has(node.topic);
    const text = isGuess ? this.#beVague(this.#data.DETAIL, extra) : this.#pickWith(extra, ...(value ? [usable.filter(isPersonal)] : []), usable);
    if (value && node.recall && branch.fills) this.#prompter.keep(this.#memory.fill(node.recall, extra));
    if (branch.card) {
      this.#settleOn(node.topic ?? 'future');
      return this.#print(branch.card === true ? 'future' : branch.card, text);
    }
    if (answer.isReturned) {
      this.#settleOn(node.topic);
      this.#wait(null);
      return this.#reply(node.topic, [text, this.#pick(node.mine ?? this.#data.MINE)]);
    }
    return this.#react({ node, text, then: branch.then ?? null, isStuck: words < 2 && !branch.then });
  }

  #react({ node, pool, text = this.#pick(pool), then = null, isStuck = true }) {
    if (node.topic) this.#settleOn(node.topic);
    return this.#leadOn({ topic: this.#topic, reaction: text, then, isStuck });
  }

  // Anything else

  #poolForMove(move) {
    const { LAUGH, ACKNOWLEDGED, AGREED, DISAGREED, UNSURE_OF_NOTHING, REFUSED, MINE, CONFUSED } = this.#data;
    return { laugh: LAUGH, nod: ACKNOWLEDGED, yes: AGREED, no: DISAGREED, unsure: UNSURE_OF_NOTHING, refuse: REFUSED, you: MINE, trivia: CONFUSED.question }[move];
  }

  /** The things people do in any talk, whatever it is about. */
  #move(move, situation) {
    const { subject, isSilent } = situation;
    if (move === 'bye') return this.#sayGoodbye(isSilent);
    if (move === 'fortune') return this.#print(subject.score >= 0.2 ? subject.about : this.#topic ?? 'future');
    if (move === 'another') return this.#another();
    if (move === 'recall') return this.#recite(isSilent);
    if (move === 'why' || move === 'more') {
      const topic = this.#topicOf(this.#topic);
      if (!topic) return this.#beConfused(this.#data.CONFUSED.question, situation);
      return this.#leadOn({ topic: topic.id, reaction: this.#pick(topic.followups, topic.replies ?? []), isSilent });
    }
    if (move === 'bad_news') {
      this.#settleOn('sad');
      const reaction = this.#pick(this.#topicOf('sad').replies.filter((line) => !hasSlots(line)));
      return this.#leadOn({ topic: 'sad', reaction, isPrompted: true, isNews: true, isSilent });
    }
    if (move === 'good_news') {
      if (subject.score >= 0.2) this.#settleOn(subject.about);
      return this.#leadOn({ topic: this.#topic, reaction: this.#pick(this.#data.GOOD_NEWS), isNews: true, isSilent });
    }
    if (move === 'trivia') return this.#beConfused(this.#data.CONFUSED.question, situation);
    return this.#leadOn({ kind: 'small-talk', topic: this.#topic, reaction: this.#pick(this.#poolForMove(move)), isStuck: true, isSilent });
  }

  /** Leaving ends the talk, whatever she was waiting to hear. */
  #sayGoodbye(isSilent) {
    this.#wait(null);
    this.#settleOn('goodbye');
    this.#prompter.rest();
    return this.#reply('goodbye', [isSilent ? this.#data.GENTLY.goodbye : this.#pick(this.#topicOf('goodbye').replies)]);
  }

  /** "What's my name?" She says all she has, so the answer is in there whichever thing they meant. */
  #recite(isSilent) {
    const { BOTH, ONE, NOTHING } = this.#data.REMEMBERED;
    const known = [BOTH, ONE].find((pool) => pool.some((line) => this.#memory.fill(line) !== null));
    return this.#leadOn({ kind: 'small-talk', topic: this.#topic, reaction: this.#pick(known ?? NOTHING), isStuck: true, isSilent });
  }

  #another() {
    const topic = this.#topicOf(this.#topic);
    if (this.#lastWasCard || !topic) return this.#print(topic?.id ?? 'future');
    return this.#leadOn({ topic: topic.id, reaction: this.#pick(topic.replies ?? topic.followups) });
  }

  #answerMessage(situation) {
    const { words, subject, learned, isSilent, wasListening, canBeVague } = situation;
    if (words === 0) {
      this.#wait(null);
      return this.#leadOn({ kind: 'small-talk', topic: this.#topic, reaction: this.#pick(this.#data.PICTURE), isStuck: true, isSilent });
    }
    const isNews = learned.length > 0;
    const isScrap = subject.move === 'scrap';
    if (isHalfGoodbye(subject)) return this.#answerHalfGoodbye(situation);
    const isFaint = subject.certainty === 'weak' && canBeVague;
    if (isFaint && subject.move && !isScrap && !ALWAYS_DONE.has(subject.move)) return this.#beConfused(null, situation);
    if (subject.certainty !== 'none' && subject.move && !isScrap) return this.#move(subject.move, situation);
    if (subject.certainty === 'none' || isScrap) return this.#beConfused(wasListening ? this.#data.WENT_ON : canBeVague ? null : this.#data.CONFUSED.statement, situation);

    this.#topic = subject.topic;
    const found = this.#topicOf(subject.topic);
    // Nothing is "again" the first time it is mentioned.
    const replies = (found.replies ?? found.followups).filter((line) => !isNews || !/\bagain\b/.test(line));
    // A reply that uses what she has just been told is the best one there is.
    const personal = replies.filter((line) => learned.some((fact) => line.includes(`{${fact}}`)));
    const noted = personal.length === 0 ? this.#pickNoted(learned) : null;
    const about = noted ? TOPIC_OF_FACT[learned[0]] ?? found.id : found.id;
    this.#settleOn(about);
    const turn = this.#leadOn({ topic: about, reaction: noted ?? (isFaint && found.cold && personal.length === 0 ? this.#beVague(found.cold) : this.#pick(personal, replies)), isPrompted: true, isNews, isSilent });
    return { ...turn, topic: found.id };
  }

  /** Nothing she can place. Without a pool, she says something that fits whatever it was. */
  #beConfused(pool, { learned, isSilent }) {
    const wasOn = this.#topic;
    this.#topic = TOPIC_OF_FACT[learned[0]] ?? null;
    const reaction = this.#pickNoted(learned) ?? (pool ? this.#pick(pool) : this.#beVague(this.#data.COLD));
    const isCarryingOn = pool === this.#data.WENT_ON;
    if (isCarryingOn) this.#topic ??= wasOn;
    return this.#leadOn({ kind: isCarryingOn ? 'chat' : 'confused', topic: isCarryingOn ? this.#topic : 'confused', reaction, isNews: learned.length > 0, isStuck: true, isSilent });
  }

  /** A fortune: something short, then the card, then perhaps a question. */
  #print(topicId, leadIn = this.#pick(this.#data.CARD_COMING)) {
    const topic = this.#topicOf(topicId);
    const future = this.#topicOf('future');
    // Somebody who has mentioned a death does not get a funny card about their family.
    const source = topic?.fortunes && !(this.#prompter.isTender && this.#isCloseToHome(topicId)) ? topic : future;
    this.#settleOn(topicId);
    const card = { title: source.title, text: this.#pick(source.fortunes) };
    const next = this.#silentTurns > 0 ? null : this.#prompter.next({ topic: topicId });
    this.#wait(next?.question);
    if (!next) this.#prompter.rest();
    this.#lastWasCard = true;
    return { kind: 'fortune', topic: topicId, messages: [{ text: leadIn }, { card }, { text: next?.text ?? this.#pick(this.#data.CARD_PRINTED) }] };
  }

  /** Her reaction, and then usually something to keep the talk going. */
  #leadOn({ kind = 'chat', topic, reaction, then, isPrompted = false, isNews = false, isStuck = false, isSilent = false }) {
    const isLeaving = topic === 'goodbye';
    const next = isLeaving || isSilent ? null : this.#prompter.next({ topic, then, isPrompted, isNews, isStuck, isTerse: this.#shortMessages >= 2 });
    this.#wait(next?.question);
    if (next) return this.#reply(topic, [reaction, next.text], kind);
    this.#prompter.rest();
    this.#isListening = !isLeaving;
    const hasAside = !isLeaving && !isSilent && !this.#prompter.isTender && !HEAVY_TOPICS.has(topic) && this.#random() < ASIDE_CHANCE;
    return this.#reply(topic, hasAside ? [reaction, this.#pick(this.#data.ASIDES)] : [reaction], kind);
  }

  #reply(topic, texts, kind = 'chat') {
    const said = texts.filter(Boolean);
    this.#lastWasCard = false;
    const joined = said.join(' ');
    return { kind, topic: topic ?? null, messages: (joined.length <= ONE_BUBBLE ? [joined] : said).map((text) => ({ text })) };
  }

  // Remembering

  /** @returns {string[]} the fact this taught her, if it is news */
  #learn(blank, value) {
    const { fact } = this.#data.BLANKS[blank];
    // "You are sales" is not worth remembering, but she need not ask about it either.
    const isUseless = fact === 'job' && !isTitle(value);
    if (isUseless) this.#prompter.learned(fact);
    if (!fact || isUseless || !this.#memory.note(fact, value)) return [];
    this.#prompter.learned(fact);
    return [fact];
  }

  #pickNoted(learned) {
    const slot = learned.find((candidate) => this.#data.NOTED[candidate]);
    return slot ? this.#pick(this.#data.NOTED[slot]) : null;
  }

  // Places in the tree, and lines

  #wait(node) {
    this.#pending = node ?? null;
    this.#hasAskedAgain = false;
  }

  #settleOn(topicId) {
    this.#topic = topicId ?? this.#topic;
  }

  #isCloseToHome(id) {
    return CLOSE_TO_HOME.has(id) || Boolean(this.#topicOf(id)?.isCloseToHome);
  }

  #topicOf(id) {
    return this.#data.TOPICS.find((topic) => topic.id === id);
  }

  #pick(...pools) {
    return this.#lines.pick({}, ...pools);
  }

  #pickWith(extra, ...pools) {
    return this.#lines.pick(extra, ...pools);
  }
}
