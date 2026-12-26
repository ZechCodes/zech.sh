// One visit: whose turn it is, what she has asked, what has been said, and what she says next.
// No model, no page and no clock in here, only choices.
import { readAnswer, smallTalk } from './answers.js';
import { isCrisis } from './crisis.js';
import { hardSubject } from './hard-subjects.js';
import { saysGoodbye, saysHello } from './hello-and-goodbye.js';
import { LinePicker } from './line-picker.js';
import { normalise } from './matcher.js';
import { Memory, extract, hasSlots } from './memory.js';
import { HEAVY_TOPICS, Prompter } from './prompter.js';
import { SOCIAL_TOPICS, TopicFinder } from './topic-finder.js';

// How much of the previous turn's scores carry into this one.
const CARRY = 0.2;
const FOLLOW_UP_CARRY = 4;
// "He sleeps on my face" is about whoever was being talked about.
const PRONOUN_CARRY = 0.6;
// And "it was a nice day" is about the day, not a compliment to her, unless the matcher is this sure.
const PRONOUN_SOCIAL = 0.5;
// After a crisis message, this many turns stay out of character, and up to this many more while the
// visitor only says things like "ok" and "no".
const QUIET_TURNS = 2;
const EXTRA_QUIET_TURNS = 4;
// After a loss or abuse, she stays plain and the spirits stay silent for this many more turns.
const SILENT_TURNS = 4;
// And for the rest of the visit, these bring her straight back to listening.
const STILL_HURTS = /\b(?:hurts?|hurting|miss (?:him|her|them|it|my)|cry|cries|cried|crying|tears|grie\w+|gone|buried|ashes|funeral|unfair|not fair|heartbroken|devastated|broken|my fault|scared|afraid|alone|bruis\w+|he said sorry|she said sorry)\b/;

// How sure the matcher must be that a message is about something else than her question.
const CHANGE = { afterTurningWord: 0.4, social: 0.5, plain: 0.55, aboutMe: 0.45, afterYesOrNo: 0.65, whileQuiet: 0.6, whileQuietAsking: 0.45, scrap: 0.45, short: 0.55, aboutThem: 0.75 };
/** "My car broke down again" is no answer to "what is your name?", whatever it is about. */
const STATEMENT = /^(?:(?:so|well|oh|um|uh|yeah|ok|okay|and|also) )*(?:i|im|ive|id|my|we|weve|our|the|theres|there|theyre|this|that|today|yesterday) (?!.*\b(?:names?|named|call(?:s|ed)?)\b)(?:\S+ ){2,}\S+/;
const TURNING_WORD = /\b(?:but|actually|anyway|instead|by the way|btw|speaking of|different subject|change the subject)\b/;
// Shortly after a loss or abuse, these still count as talking about it.
const CLOSE_TO_HOME = new Set(['sad', 'stress', 'angry', 'family', 'pets', 'love', 'health', 'ghosts', 'meaning', 'sleep', 'howareyou', 'greeting', 'thanks', 'goodbye', 'confused', 'compliment', 'insult']);

const FOLLOW_UP = /^(?:(?:but|and|so|ok|okay|wait|no|yes|um|uh|well|oh|hmm*|huh|lol) )*(?:why(?: not)?|how(?: so| come)?|what(?: do you mean(?: by that)?| does that mean)?|really|seriously|for real|tell me more|say more|go on|more|explain|explain that|like what|says who|and|then what|and then|what else|what then|what happened(?: then| next)?|are you sure|you sure|is that (?:true|so|bad|good))(?: (?:is that|though|please|exactly|then|tho|madame|madame needle))*$/;
const ANOTHER = /^(?:(?:ok|okay|yes|haha|lol|no) )*(?:another|another one|one more|again|do another|tell me another(?: one)?|give me another(?: one)?|next)(?: (?:one|please|card|joke|fortune))*$/;
const QUESTION = /\?\s*$|^(?:(?:so|but|and|ok|okay|no|yes|well|hey|wait|um|uh|hmm|actually|anyway|also|oh|lol) )*(?:what|whats|who|whos|when|where|wheres|why|how|hows|which|is|are|am|was|were|do|does|did|can|could|will|would|should|have you|has|tell me|give me|show me|sing|say|help me|ask me|lets talk|i want to (?:know|talk|ask))\b/i;
const ABOUT_THEM = /^(?:(?:yes|yeah|no|well|and|but|oh|also|because|lol|haha) )*(?:he|she|they|it|hes|shes|theyre|its)\b/;
const GOOD_NEWS = /\b(?:got (?:a|the|my) (?:new |first |dream )?(?:job|raise|promotion)|got promoted|got engaged|(?:im|were|we are|i am) (?:engaged|getting married|pregnant)|(?:i|we) (?:passed|won|graduated|got in|had a baby)|got into (?:college|uni\w*|\w+ school))\b/;
// What a fact is about, when she has nothing better to go on.
const TOPIC_OF_FACT = { pet: 'pets', job: 'work', place: 'travel', event: 'stress', person: null, name: null, thing: null };
// She prints a card when somebody asks what will happen, or asks for a card.
const FORTUNE = [
  /^(?:(?:so|but|and|ok|okay|well|hey|please|now|madame needle) )*(?:will|shall) (?!you\b)/,
  /\b(?:what|when|where|who|how|if|know|whether)\b.* (?:will|wont) (?!you\b)\w+/,
  /\bwill (?:i|we) (?:ever|be|get|find|have|win|pass|make|meet)\b/,
  /\bam i (?:ever )?(?:going to|gonna)\b|\bis (?:it|he|she|this|that|my \w+|the \w+) (?:ever )?(?:going to|gonna)\b/,
  /\b(?:my|the|our|a) (?:future|fortune|destiny|fate|horoscope|stars|tarot|palm|prediction)\b|\b(?:predict|horoscope|tarot|lucky numbers?|in store for|read my)\b/,
  /\b(?:a|my|another|the) reading\b|\b(?:a|another|print|my) card\b|^card\b|^(?:fortune|reading)(?: please)?$/,
  /\btell (?:me )?(?:my|a|the) fortune\b/,
];
// Bad news that is not a death. Her everyday lines would be too bright for it.
const BAD_NEWS = /\b(?:(?:is|are|im|got|been|feel|so|very|really) (?:sick|ill)(?! of)|(?:in|at|to) (?:the )?hospital|surgery|at the vet|laid off|(?:got|was|been|being|were) fired|lost my job|broke up|break ?up|dumped me|left me|cheated on|divorc\w*|lonely|(?:been|was|am|im|keep) crying|failed my|evicted)\b/;

/** "The people are nice" is no complaint, though the matcher has heard many that begin with people. */
const CONTENT = /\b(?:is|are|was|were|its|hes|shes|theyre|im|been) (?:\w+ )?(?:ok|okay|fine|good|nice|great|lovely|friendly|kind|fun|happy|sweet|wonderful|helpful)\b/;
const DISCONTENT = /\b(?:not|no|never|nobody|nothing|dont|doesnt|isnt|arent|wasnt|werent|but|until|except|though|if|when|hate\w*|angry|mad|furious|livid|annoy\w*|unfair)\b/;

// A reaction and a question this short share one bubble.
const ONE_BUBBLE = 110;
const ASIDE_CHANCE = 0.4;

export class Conversation {
  #data;
  #topics;
  #lines;
  #prompter;
  #random;
  #memory = new Memory();
  /** The question she is waiting on, if any. */
  #pending = null;
  #topic = null;
  #lastWasCard = false;
  /** She left the last word to the visitor, so a scrap of a message carries on from there. */
  #isListening = false;
  /** How many very short messages have come in a row. */
  #shortMessages = 0;
  #quietTurns = 0;
  #extraQuietTurns = 0;
  #hadCrisis = false;
  /** What was last mentioned that calls for plain words, and whether she is still on it. */
  #hardSubject = null;
  #isPlain = false;
  #silentTurns = 0;

  constructor({ matcher, data, random = Math.random }) {
    this.#data = data;
    this.#random = random;
    this.#topics = new TopicFinder(matcher);
    this.#lines = new LinePicker((template, extra) => this.#memory.fill(template, extra), random);
    this.#prompter = new Prompter({ questions: data.QUESTIONS, callbacks: data.CALLBACKS, memory: this.#memory, random });
  }

  /** She speaks first. @returns {object} her opening turn */
  begin() {
    const { question, text } = this.#prompter.open('name');
    this.#pending = question;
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
    } else if (this.#hadCrisis && STILL_HURTS.test(normalise(message))) {
      // Not one of the phrases, but this is no time to be sure of that.
      this.#extraQuietTurns = EXTRA_QUIET_TURNS;
    } else if (this.#quietTurns > 0) {
      this.#quietTurns -= 1;
    } else if (this.#extraQuietTurns > 0 && smallTalk(message)) {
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
   * An ordinary message.
   * @returns {{kind: string, topic: string | null, messages: object[], canWhisper: boolean}}
   *   `messages` holds what she says, in order: `{text}`, or `{card: {title, text}}` for a printed fortune.
   *   `canWhisper` says whether the spirits may comment.
   */
  answer(message, embedding) {
    this.#prompter.startTurn();
    const normalised = normalise(message);
    const hard = this.#answerHardSubject(message, normalised, embedding);
    if (hard) return hard;

    const isSilent = this.#silentTurns > 0;
    if (isSilent) this.#silentTurns -= 1;
    const learned = isSilent ? [] : this.#learn(message);
    this.#shortMessages = normalised.split(' ').length <= 2 ? this.#shortMessages + 1 : 0;
    if (saysGoodbye(message)) return { ...this.#sayGoodbye(normalised, isSilent), canWhisper: false };
    const situation = { message, normalised, embedding, learned, isSilent };
    const wasListening = this.#isListening;
    this.#isListening = false;
    const turn = this.#answerQuestion(situation) ?? this.#answerSmallTalk(situation) ?? (wasListening ? this.#answerScrap(situation) : null) ?? this.#answerMessage(situation);
    return { ...turn, canWhisper: !isSilent && normalised.split(' ').length >= 3 };
  }

  // Loss, illness and abuse

  #answerHardSubject(message, normalised, embedding) {
    const named = hardSubject(message);
    if (named) {
      this.#hardSubject = named;
      this.#memory.learn(message); // forgets, rather than learns
      this.#goQuiet();
    }
    const { topic, score } = this.#subjectOf(message, normalised, embedding);
    const isFollowUp = FOLLOW_UP.test(normalised);
    // "What do I do with his bed?" is still about him.
    const isAsking = QUESTION.test(normalised) && !/\b(?:he|him|his|she|her|hers|them|their|it)\b/.test(normalised);
    const hasMovedOn = score >= (isAsking ? CHANGE.whileQuietAsking : CHANGE.whileQuiet) && normalised.split(' ').length >= 3 && !CLOSE_TO_HOME.has(topic) && !isFollowUp;
    const stillHurts = this.#hardSubject && !hasMovedOn && STILL_HURTS.test(normalised);
    if (named || stillHurts) {
      this.#isPlain = true;
      this.#silentTurns = SILENT_TURNS;
      this.#goQuiet();
      const { replies, listening } = this.#data.HARD_SUBJECTS[this.#hardSubject];
      return this.#plainly(this.#pick(named ? replies : listening));
    }
    if (!this.#isPlain) return null;
    if (this.#silentTurns === 0 || hasMovedOn) {
      this.#isPlain = false;
      return null;
    }
    this.#silentTurns -= 1;
    const gentle = score >= CHANGE.social && !isFollowUp && this.#data.GENTLY[topic];
    if (gentle) return this.#plainly(gentle);
    const { followups, listening, asked = followups } = this.#data.HARD_SUBJECTS[this.#hardSubject];
    const isQuestion = QUESTION.test(message.trim()) || QUESTION.test(normalised);
    return this.#plainly(this.#pick(isFollowUp ? followups : isQuestion ? asked : listening));
  }

  #plainly(text) {
    return { kind: 'gentle', topic: this.#hardSubject, messages: [{ text }], canWhisper: false };
  }

  #goQuiet() {
    this.#isListening = false;
    this.#pending = null;
    this.#topic = null;
    this.#topics.forget();
    this.#memory.loseTrack();
    this.#prompter.beTender();
    this.#prompter.rest();
  }

  /** Leaving ends the talk, whatever she was waiting to hear and whatever else the message says. */
  #sayGoodbye(normalised, isSilent) {
    this.#pending = null;
    this.#isListening = false;
    this.#settleOn('goodbye');
    this.#prompter.rest();
    const { replies } = this.#data.TOPICS.find(({ id }) => id === 'goodbye');
    return this.#reply('goodbye', [isSilent || BAD_NEWS.test(normalised) ? this.#data.GENTLY.goodbye : this.#pick(replies)]);
  }

  // Answers to what she asked

  #answerQuestion(situation) {
    const question = this.#pending;
    if (!question) return null;
    const { message } = situation;
    const answer = readAnswer(message, question);
    if (answer.kind === 'why') return this.#reply(question.topic, [this.#pick(this.#data.WHY_ASKED)]);
    if (answer.kind === 'mine') return this.#reply(question.topic, [this.#pick(question.mine ?? this.#data.MINE)]);
    if (this.#isAnotherSubject(answer, question, situation)) {
      this.#pending = null;
      return null;
    }
    const talk = smallTalk(message);
    if (question.again && !answer.option && !answer.facts && this.#isGreetingOrNod(situation, talk)) {
      return this.#askAgain(question, talk);
    }
    this.#pending = null;
    if ((talk === 'laugh' || (talk === 'nod' && answer.kind !== 'yes') || talk === 'picture') && !answer.option) return null;
    return this.#react(answer, question, situation);
  }

  #isGreetingOrNod({ message, normalised, embedding }, talk) {
    if (talk === 'nod' || talk === 'laugh') return true;
    const { topic, score } = this.#subjectOf(message, normalised, embedding);
    return topic === 'greeting' && score >= CHANGE.social;
  }

  #askAgain(question, talk) {
    const greeting = this.#data.TOPICS.find(({ id }) => id === 'greeting');
    const pool = { nod: this.#data.ACKNOWLEDGED, laugh: this.#data.LAUGH }[talk] ?? greeting.replies;
    const again = question.again;
    this.#pending = { ...question, again: undefined };
    return this.#reply('greeting', [this.#pick(pool), again]);
  }

  #isAnotherSubject(answer, question, { message, normalised, embedding, learned }) {
    if (answer.isFirm) return false;
    if (answer.kind === 'unread' && question.learns && STATEMENT.test(normalised)) return true;
    const { topic, score } = this.#subjectOf(message, normalised, embedding);
    const hasTurned = TURNING_WORD.test(normalised);
    const words = normalised.split(' ').length;
    // Greeting her is no way to change the subject from "what is your name?".
    if (topic === 'greeting' && question.again) return false;
    if (QUESTION.test(message.trim()) || QUESTION.test(normalised) || asksForFortune(normalised)) return true;
    if (this.#lastWasCard && ANOTHER.test(normalised)) return true;
    const canUseWords = answer.words && question.got?.some((line) => line.includes('{it}'));
    // "Yes" or "no" at the front of something longer.
    const isPolar = ['yes', 'no', 'unsure'].includes(answer.kind);
    if (BAD_NEWS.test(normalised) && !HEAVY_TOPICS.has(question.topic)) return true;
    if (!isPolar && !canUseWords && !HEAVY_TOPICS.has(question.topic) && learned.some((slot) => ['pet', 'place'].includes(slot) && TOPIC_OF_FACT[slot] !== question.topic)) return true;
    if (topic === question.topic || question.near?.includes(topic)) return false;
    if (GOOD_NEWS.test(normalised)) return true;
    if (words >= 3 && Object.keys(extract(message)).some((slot) => slot !== question.learns && this.#isNewFact(slot, question))) return true;
    if (ABOUT_THEM.test(normalised)) return score >= CHANGE.aboutThem;
    if (SOCIAL_TOPICS.has(topic) && !isPolar) return score >= CHANGE.social && (words <= 4 || score >= CHANGE.plain);
    if (words < 3) return /^(?:i|im)\b/.test(normalised) && !isPolar && score >= CHANGE.short;
    if (hasTurned) return score >= CHANGE.afterTurningWord;
    if (answer.kind === 'fact') return score >= CHANGE.afterYesOrNo && words > 5;
    if (isPolar) return score >= CHANGE.afterYesOrNo;
    return score >= (words >= 4 && !canUseWords && /^(?:i|im|ive|my)\b/.test(normalised) ? CHANGE.aboutMe : CHANGE.plain);
  }

  #isNewFact(slot, { topic, near = [] }) {
    const about = TOPIC_OF_FACT[slot];
    return Boolean(about) && about !== topic && !near.includes(about);
  }

  #react(answer, question, situation) {
    const { kind, option, facts, words, returned } = answer;
    if (facts) this.#remember(facts);
    const { YES_TO_THAT, NO_TO_THAT, UNSURE, REFUSED } = this.#data;
    const extra = words ? { it: words } : {};
    const isWordy = situation.normalised.split(' ').length >= 2;
    const pool = {
      option: () => option.replies,
      yes: () => question.yes ?? (isWordy ? question.other : YES_TO_THAT),
      no: () => question.no ?? (isWordy ? question.other : NO_TO_THAT),
      unsure: () => UNSURE,
      refused: () => REFUSED,
      fact: () => question.got,
      words: () => question.got ?? question.other,
      unread: () => question.other,
    }[kind]();
    const card = question.card && kind === 'yes';
    const text = this.#pickWith(extra, pool, question.other ?? pool);
    if (words && question.recall) this.#prompter.keep(this.#memory.fill(question.recall, { it: words }));
    if (question.topic) this.#settleOn(question.topic);
    if (card) return this.#print('future', text);
    if (returned) return this.#reply(question.topic, [text, this.#pick(question.mine ?? this.#data.MINE)]);

    const isUnderstood = ['option', 'yes', 'no', 'fact', 'words'].includes(kind) && pool !== question.other;
    const then = kind === 'no' ? question.thenNo : option?.then ?? question.then;
    const isStuck = !isUnderstood || !isWordy;
    return this.#leadOn({ topic: this.#topic, reaction: text, then: isUnderstood ? then : null, isStuck: isStuck && !then });
  }

  // Nothing in particular

  #answerSmallTalk({ message, normalised }) {
    if (ANOTHER.test(normalised)) return this.#another();
    const talk = smallTalk(message);
    if (!talk || (FOLLOW_UP.test(normalised) && this.#topic)) return null;
    const { LAUGH, ACKNOWLEDGED, AGREED, DISAGREED, UNSURE_OF_NOTHING, PICTURE } = this.#data;
    const pool = { laugh: LAUGH, nod: ACKNOWLEDGED, yes: AGREED, no: DISAGREED, unsure: UNSURE_OF_NOTHING, picture: PICTURE }[talk];
    return this.#leadOn({ kind: 'small-talk', topic: this.#topic, reaction: this.#pick(pool), isStuck: true });
  }

  #another() {
    const topic = this.#data.TOPICS.find(({ id }) => id === this.#topic);
    if (this.#lastWasCard) return this.#print(topic?.id ?? 'future');
    return topic ? this.#leadOn({ topic: topic.id, reaction: this.#pick(topic.replies ?? topic.followups) }) : null;
  }

  /** "A really loud yellow", from somebody who has just been telling her about a kitchen. */
  #answerScrap({ message, normalised, embedding, learned, isSilent }) {
    const isScrap = normalised.split(' ').length <= 6 && learned.length === 0 && !QUESTION.test(message.trim()) && !QUESTION.test(normalised)
      && !FOLLOW_UP.test(normalised) && !BAD_NEWS.test(normalised) && !GOOD_NEWS.test(normalised);
    if (!isScrap || this.#subjectOf(message, normalised, embedding).score >= CHANGE.scrap) return null;
    return this.#leadOn({ topic: this.#topic, reaction: this.#pick(this.#data.WENT_ON), isSilent });
  }

  // A subject

  #answerMessage({ message, normalised, embedding, learned, isSilent }) {
    const isFollowUp = FOLLOW_UP.test(normalised);
    const isNews = learned.length > 0;
    const found = this.#findTopic(message, normalised, embedding, isFollowUp);
    this.#topic = found?.id ?? null;
    if (!isFollowUp && asksForFortune(normalised)) return this.#print(found?.id ?? 'future');
    if (!found) {
      this.#topics.forget();
      const { question, statement } = this.#data.CONFUSED;
      const isAsking = QUESTION.test(message.trim()) || QUESTION.test(normalised);
      // "It was a nice day" leaves out what "it" was, but it is clear enough to nod along to.
      const pool = isAsking ? question : ABOUT_THEM.test(normalised) ? this.#data.WENT_ON : statement;
      const reaction = this.#pickNoted(learned) ?? this.#pick(pool);
      return this.#leadOn({ kind: 'confused', topic: 'confused', reaction, isNews, isStuck: true, isSilent });
    }
    const say = (reaction, extra) => this.#leadOn({ topic: found.id, reaction, isPrompted: true, isNews, isSilent, ...extra });
    if (isFollowUp) return say(this.#pick(found.followups, found.replies ?? []));
    if (BAD_NEWS.test(normalised)) {
      const sad = this.#data.TOPICS.find(({ id }) => id === 'sad');
      this.#settleOn('sad');
      return { ...say(this.#pick(sad.replies.filter((line) => !hasSlots(line))), { topic: 'sad' }), topic: found.id };
    }
    if (GOOD_NEWS.test(normalised)) return say(this.#pick(this.#data.GOOD_NEWS), { isNews: true });

    // Nothing is "again" the first time it is mentioned.
    const replies = (found.replies ?? []).filter((line) => !isNews || !/\bagain\b/.test(line));
    // A reply that uses what she has just been told is the best one there is.
    const personal = replies.filter((line) => learned.some((slot) => line.includes(`{${slot}}`)));
    const noted = personal.length === 0 ? this.#pickNoted(learned) : null;
    if (noted) {
      const about = TOPIC_OF_FACT[learned.find((slot) => this.#data.NOTED[slot])] ?? found.id;
      this.#settleOn(about);
      return { ...say(noted, { topic: about }), topic: found.id };
    }
    if (!found.replies) return this.#print(found.id);
    return say(this.#pick(...(personal.length > 0 ? [personal] : []), replies));
  }

  /** A fortune: something short, then the card, then perhaps a question. */
  #print(topicId, leadIn = this.#pick(this.#data.CARD_COMING)) {
    const topic = this.#data.TOPICS.find(({ id }) => id === topicId);
    const future = this.#data.TOPICS.find(({ id }) => id === 'future');
    // Somebody who has mentioned a death does not get a funny card about their family.
    const source = topic?.fortunes && !(this.#prompter.isTender && CLOSE_TO_HOME.has(topicId)) ? topic : future;
    this.#settleOn(topicId);
    const card = { title: source.title, text: this.#pick(source.fortunes) };
    const next = this.#silentTurns > 0 ? null : this.#prompter.next({ topic: topicId });
    this.#pending = next?.question ?? null;
    if (!next) this.#prompter.rest();
    this.#lastWasCard = true;
    return { kind: 'fortune', topic: topicId, messages: [{ text: leadIn }, { card }, { text: next?.text ?? this.#pick(this.#data.CARD_PRINTED) }] };
  }

  /** Her reaction, and then usually something to keep the talk going. */
  #leadOn({ kind = 'chat', topic, reaction, then, isPrompted = false, isNews = false, isStuck = false, isSilent = false }) {
    const isLeaving = topic === 'goodbye';
    const next = isLeaving || isSilent ? null : this.#prompter.next({ topic, then, isPrompted, isNews, isStuck, isTerse: this.#shortMessages >= 2 });
    this.#pending = next?.question ?? null;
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

  #learn(message) {
    const learned = this.#memory.learn(message);
    for (const slot of learned) this.#prompter.learned(slot);
    return learned;
  }

  #remember(facts) {
    this.#memory.note(facts);
    for (const slot of Object.keys(facts)) this.#prompter.learned(slot);
  }

  #pickNoted(learned) {
    const slot = learned.find((candidate) => this.#data.NOTED[candidate]);
    return slot ? this.#pick(this.#data.NOTED[slot]) : null;
  }

  // Finding and picking

  #subjectOf(message, normalised, embedding) {
    if (saysGoodbye(message)) return { topic: 'goodbye', score: 1 };
    return normalised ? this.#topics.onItsOwn(normalised, embedding, ruledOutBy(message)) : { topic: null, score: 0 };
  }

  #findTopic(message, normalised, embedding, isFollowUp) {
    if (!normalised || (isFollowUp && !this.#topics.hasContext)) return null;
    const isAboutThem = ABOUT_THEM.test(normalised);
    const carry = isFollowUp ? FOLLOW_UP_CARRY : isAboutThem ? PRONOUN_CARRY : CARRY;
    const found = this.#topics.find(normalised, embedding, { carry, socialFrom: isAboutThem ? PRONOUN_SOCIAL : 0, isFollowUp, ruledOut: ruledOutBy(message) });
    return found && this.#data.TOPICS.find(({ id }) => id === found);
  }

  #settleOn(topic) {
    this.#topic = topic;
    if (topic) this.#topics.settleOn(topic);
  }

  #pick(...pools) {
    return this.#lines.pick({}, ...pools);
  }

  #pickWith(extra, ...pools) {
    return this.#lines.pick(extra, ...pools);
  }
}

/** Whatever the matcher makes of it, nobody has said hello who has not said hello. */
const ruledOutBy = (message) => new Set([
  ...(saysHello(message) ? [] : ['greeting']),
  ...(isContent(normalise(message)) ? ['angry'] : []),
]);
const isContent = (normalised) => CONTENT.test(normalised) && !DISCONTENT.test(normalised);
const asksForFortune = (normalised) => FORTUNE.some((pattern) => pattern.test(normalised));
