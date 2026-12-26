// Tells somebody who is saying hello or goodbye from somebody who only mentions one. Plain code, no
// model: the model scores "this was fun, bye" by the fun, and "we had a good evening" as a hello.
import { normalise } from './matcher.js';

/** What may come before a hello or a goodbye without changing what it is. */
const LEAD_IN = '(?:(?:ok|okay|k|well|oh|ah|um|uh|anyway|anyways|alright|all right|right|yeah|yes|no|sorry|thanks|thank you|thx|ty|cheers|haha|lol|im afraid|for now|actually|and|so) )*';
/** And what may follow a goodbye. */
const TAIL = '(?: (?:now|then|soon|later|tomorrow|tonight|again|next time|around|for now|for today|everyone|all|dear|darling|friend|my friend|cactus|madame|needle|sleep well|thanks|thank you|and thanks|and thank you))*';

const FAREWELL = '(?:(?:good ?)?by+e+(?: by+e+)*|good ?night|night night|nighty night|farewell|toodles|toodle ?oo|ta ta|cheerio|laters|gtg|g2g|ttyl|cya|brb|peace out)';
const UNTIL = '(?:(?:ill |i will |well |we will )?(?:see|catch|talk to|speak to) (?:you|ya|u)|see ya|talk (?:later|soon)|(?:until|till) next time)';
const MUST = '(?:have to|have got to|got to|gotta|need to|must|should|better|had better|ought to)';
const GO = '(?:go|run|leave|dash|scoot|bounce|be going|be off|get going|head off|head out|head home|go home|get home|sign off|log off)';
const OFF = `(?:(?:i |id |ive )?(?:really |probably |just )?${MUST} (?:really |probably |just )?${GO})`;
const WISH = '(?:(?:you )?take care|(?:hope you |you )?have a (?:good|great|nice|lovely|wonderful) (?:one|day|night|evening|weekend)|im off|time to go|time for me to go)';

/** A stretch between two punctuation marks that is a goodbye and nothing else. */
const WHOLE = new RegExp(`^${LEAD_IN}(?:${FAREWELL}|${UNTIL}|${OFF}|${WISH})${TAIL}$`);
/** A goodbye that comes straight after something else: "this was fun bye". */
const AT_THE_END = new RegExp(`^(.*?\\S) (?:(${FAREWELL})|(${UNTIL})|(${OFF}))${TAIL}$`);

/** "I never said goodbye", "a good night", "a song called bye bye bye": the goodbye is what is being talked about. */
const IS_MENTION = /\b(?:say|says|said|saying|tell|tells|told|telling|wav(?:e|es|ed|ing)|kiss\w*|wish\w*|whisper\w*|shout\w*|yell\w*|scream\w*|bark\w*|text\w*|wrote|write|call(?:s|ed)?|named|without|mean|means)\b|\b(?:a|an|the|my|your|his|her|our|their|its|this|that|no|not|any|another|one|every|last|of|for|to|with|about|than|like|is|was|hates?|hated|loves?|loved|likes?|liked|dont|didnt|never|or)$/;
/** Except here: "I will say goodnight", "so this is goodbye". */
const IS_MEANT = /^(?:(?:ok|okay|well|anyway|so|and|but|then) )*(?:(?:ill|i will|let me|its time to|time to|i should|i must|i have to) say|(?:i guess )?this is)$/;
/** "Can't wait to see you", "when can I see you". */
const IS_WISH_TO_MEET = /\b(?:i|to|can|could|may|might|cant|dont|didnt|wont|never|not|if|when|will|would|he|she|they)$/;
/** What people say as they get up. After it, "gotta go" means now. */
const PARTING_REMARK = /\b(?:thanks|thank you|thx|(?:nice|lovely|good|great|fun|pleasure) (?:to meet|to talk|to chat|meeting|talking|chatting|speaking)|(?:this|it|that) (?:was|is|has been|s been) (?:\w+ )?(?:fun|nice|lovely|great|a pleasure|a laugh|late)|its (?:\w+ )?(?:late|been \w+)|enjoyed (?:this|that|it|talking|chatting)|sorry)\b/;
/** Whoever asks for something more has not left yet. */
const ASKS = /^(?:(?:but|and|so|first|before that|wait) )*(?:what|whats|who|whos|when|where|wheres|why|how|hows|which|is|are|am|do|does|did|can|could|will|would|should|have you|tell me|give me|show me|one more|just one|print)\b/;

/** @returns {{text: string, isAsked: boolean}[]} what stands between the punctuation marks, normalised */
const clausesOf = (message) => [...message.matchAll(/([^.!?,;:…()\n–—]+)([.!?,;:…()\n–—]*)/g)]
  .map(([, text, mark]) => ({ text: normalise(text), isAsked: mark.includes('?') }))
  .filter(({ text }) => text);

function isGoodbyeClause({ text, isAsked }, before) {
  const isAfterMention = /\b(?:say|says|said|saying|called|goes|went)$/.test(before);
  if (WHOLE.test(text)) return !isAfterMention && !(isAsked && /\bi\b/.test(text));
  const [, lead = '', farewell, until, off] = AT_THE_END.exec(text) ?? [];
  if (farewell) return IS_MEANT.test(lead) || !IS_MENTION.test(lead);
  if (until) return !IS_WISH_TO_MEET.test(lead) && !IS_MENTION.test(lead);
  return Boolean(off) && !isAsked && PARTING_REMARK.test(`${before} ${lead}`) && !IS_MENTION.test(lead);
}

/** Whether the visitor is leaving, whatever else the message says. */
export function saysGoodbye(message) {
  const clauses = clausesOf(message);
  return clauses.some((clause, index) => isGoodbyeClause(clause, clauses.slice(0, index).map(({ text }) => text).join(' '))
    && !clauses.slice(index + 1).some(({ text, isAsked }) => isAsked || ASKS.test(text)));
}

const HELLO = new RegExp(`^${LEAD_IN}(?:(?:h+e+y+a*|h+i+|h+i+y+a+|hell+o+|hallo|hullo|yo+|howdy|greetings|good (?:morning|afternoon|evening|day)|(?:its )?(?:nice|good|lovely|pleased) to meet you|knock knock|(?:is )?any(?:one|body) (?:there|home|in|here))\\b|(?:morning|afternoon|evening|sup|you there|im back|(?:its |it is )?(?:only |just )?me again)(?: (?:madame|needle|darling|cactus|all))*$)`);

/** Whether the visitor is greeting her. */
export const saysHello = (message) => clausesOf(message).some(({ text }) => HELLO.test(text));
