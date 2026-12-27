// Reading messages while she is being plain, after a crisis, a loss, an illness or abuse.
//
// These patterns are the only ones left that read what a visitor means. They stay because a wrong
// guess here costs far more than an odd joke, and because a crisis message never reaches the model.
import { normalise } from './matcher.js';

/** For the rest of a visit in which something hard came up, these bring her straight back to listening. */
const STILL_HURTS = /\b(?:hurts?|hurting|miss (?:him|her|them|it|my)|cry|cries|cried|crying|tears|grie\w+|gone|buried|ashes|funeral|unfair|not fair|heartbroken|devastated|broken|my fault|scared|afraid|alone|bruis\w+|he said sorry|she said sorry)\b/;
const FOLLOW_UP = /^(?:(?:but|and|so|ok|okay|wait|no|yes|um|uh|well|oh|hmm*|huh|lol) )*(?:why(?: not)?|how(?: so| come)?|what(?: do you mean(?: by that)?| does that mean)?|really|seriously|for real|tell me more|say more|go on|more|explain|explain that|like what|says who|and|then what|and then|what else|what then|what happened(?: then| next)?|are you sure|you sure|is that (?:true|so|bad|good))(?: (?:is that|though|please|exactly|then|tho|madame|madame needle))*$/;
const QUESTION = /\?\s*$|^(?:(?:so|but|and|ok|okay|no|yes|well|hey|wait|um|uh|hmm|actually|anyway|also|oh|lol) )*(?:what|whats|who|whos|when|where|wheres|why|how|hows|which|is|are|am|was|were|do|does|did|can|could|will|would|should|have you|has|tell me|give me|show me|sing|say|help me|ask me|lets talk|i want to (?:know|talk|ask))\b/i;
// Said without saying anything: "ok", "lol", "not really".
const LAUGH = /^(?:(?:a?(?:ha|he)+h?|lol+|lmf?ao+|rofl|hehe+|funny|thats funny|good one|you(?:re| are) funny)\s*)+$/;
const LAUGHTER = /^(?:(?:a?(?:ha|he)+h?|lol+|lmf?ao+|rofl|hehe+)(?: |$))+/;
const NOD = /^(?:(?:ok|okay|k|kk|cool|nice|great|wow|oh|ah|aha|hm+|mm+|right|i see|got it|gotcha|fair|fair enough|interesting|huh|sure|fine|alright|neat|good|good to know|makes sense|whatever|oh well|noted|true|then|enough|point)(?: |$))+$/;
const UNSURE = /^(?:(?:i )?(?:really |honestly |still )?(?:dont|do not) (?:really |even )?(?:know|remember)|i dunno|dunno|idk|not (?:really |so |too )?sure|im not sure|i am not sure|unsure|no idea|no clue|(?:i have )?no idea|maybe|perhaps|possibly|kinda|kind of|sort of|hard to say|depends|it depends|(?:i )?cant (?:remember|decide|say|choose)|sometimes|who knows|good question|tough one|50 50)\b/;
const NO = /^(?:no|nope|nah|naw|non|never|nothing|none|nobody|no one|nowhere|not (?:really|at all|yet|today|exactly|particularly|one|any)|i (?:dont|do not|didnt|havent|have not|wouldnt|wasnt|cant|never)|(?:it|he|she|they) (?:doesnt|dont|didnt|does not|wouldnt)|hardly|no way|of course not|absolutely not|definitely not)\b/;
const YES = /^(?:yes|yeah|yea|yep|yup|ya|yas|yess+|aye|sure|of course|definitely|absolutely|totally|certainly|obviously|i (?:think so|(?:do|did|have|am|would|was)(?=$| (?:really|actually|sometimes|once|too|indeed|and|but|most|every|a few|a couple|a bit|a little)\b))|(?:it|he|she|they) (?:does|do|did|would|has|have)(?=$| )|mhm+|uh huh|for sure|true|always|all the time|a (?:few|couple|lot)|one of them|several|lots|very|so much)\b/;
const NEGATED_VERB = /^i (?:cant|never|didnt|havent|have not|wouldnt|wasnt) \w/;
const TRAILING = /(?: (?:lol|haha\w*|i guess|i think|i suppose|please|tbh|though|tho|honestly|really|obviously|of course|for sure|probably|actually|mostly|madame|needle|madame needle|darling))+$/;

export const stillHurts = (message) => STILL_HURTS.test(normalise(message));
export const isFollowUp = (message) => FOLLOW_UP.test(normalise(message));
export const isQuestion = (message) => QUESTION.test(message.trim()) || QUESTION.test(normalise(message));
/** "What do I do with his bed?" is still about him. */
export const mentionsThem = (message) => /\b(?:he|him|his|she|her|hers|them|their|it)\b/.test(normalise(message));

/** Whether a message says too little to show that the visitor has moved on. */
export function isBrief(message) {
  const text = normalise(message);
  const sober = text.replace(LAUGHTER, '').trim();
  if (!text || LAUGH.test(text) || NOD.test(sober)) return true;
  const isShort = text.replace(TRAILING, '').split(' ').length <= 4;
  return isShort && !NEGATED_VERB.test(text) && [UNSURE, NO, YES].some((pattern) => pattern.test(text));
}
