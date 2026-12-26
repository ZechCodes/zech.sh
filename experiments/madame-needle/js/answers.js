// Reads a message as an answer to what she has just asked. Plain code, no model: the model scores
// short answers like "Biscuit" and "not really" as if they were subjects of their own.
import { answerFor } from './memory.js';
import { normalise } from './matcher.js';

const LEAD_IN = /^(?:(?:um+|uh+|er+|well|oh|ah|hmm+|haha\w*|lol|honestly|i think|i guess|i suppose|i would say|id say|probably|definitely|always|just|like|so|a bit|tbh|actually|im|i am|its|it is|it was|i like|i prefer|more of) )+(?=\S)/;
const TRAILING = /(?: (?:lol|haha\w*|i guess|i think|i suppose|please|tbh|though|tho|honestly|really|obviously|of course|for sure|probably|actually|mostly|madame|needle|madame needle|darling))+$/;
const RETURNED = /(?:^|[\s,.!?]+)(?:(?:and|what|how) about (?:you|yours|yourself)|(?:and )?(?:you|yours|yourself)|hbu|wbu)\s*\?+\s*$/i;

const WHY = /^(?:but |and )?(?:why|why do you ask|why do you (?:want|need) to know|why would you ask(?: that)?|why does (?:it|that) matter|why are you asking(?: me)?(?: that)?|who wants to know|whats it to you)$/;
const MINE = /^(?:(?:and |but )?(?:what|how) about (?:you|yours|yourself)|and you|you first|you|hbu|wbu|you tell me|same question to you)$/;
const UNSURE = /^(?:(?:i )?(?:really |honestly |still )?(?:dont|do not) (?:really |even )?(?:know|remember)|i dunno|dunno|idk|not (?:really |so |too )?sure|im not sure|i am not sure|unsure|no idea|no clue|(?:i have )?no idea|maybe|perhaps|possibly|kinda|kind of|sort of|hard to say|depends|it depends|(?:i )?cant (?:remember|decide|say|choose)|sometimes|who knows|good question|tough one|50 50)\b/;
const REFUSED = /\b(?:none of your|mind your own|not telling|wont tell|not going to (?:say|tell)|rather not|prefer not|a secret|its private|no comment|not saying|dont want to (?:say|tell|talk|answer|share)|do not want to (?:say|tell|talk))\b|^(?:secret|private|pass|skip|next|next question)$/;
const NO = /^(?:no|nope|nah|naw|non|never|nothing|none|nobody|no one|nowhere|not (?:really|at all|yet|today|exactly|particularly|one|any)|i (?:dont|do not|didnt|havent|have not|wouldnt|wasnt|cant|never)|(?:it|he|she|they) (?:doesnt|dont|didnt|does not|wouldnt)|hardly|no way|of course not|absolutely not|definitely not)\b/;
const YES = /^(?:yes|yeah|yea|yep|yup|ya|yas|yess+|aye|sure|of course|definitely|absolutely|totally|certainly|obviously|i (?:think so|(?:do|did|have|am|would|was)(?=$| (?:really|actually|sometimes|once|too|indeed|and|but|most|every|a few|a couple|a bit|a little)\b))|(?:it|he|she|they) (?:does|do|did|would|has|have)(?=$| )|mhm+|uh huh|for sure|true|always|all the time|a (?:few|couple|lot)|one of them|several|lots|very|so much)\b/;
const GO_ON = /^(?:ok|okay|k|alright|all right|go on|go ahead|please|please do|yes please|do it|tell me|tell me more|hit me|lets hear it|lets go|lets do it|why not|if you want|fine|cool|who is it|who)\b/;
/** "I can't sleep" is news, not a no. */
const NEGATED_VERB = /^i (?:cant|never|didnt|havent|have not|wouldnt|wasnt) \w/;
/** Things that are said without saying anything. */
const LAUGH = /^(?:(?:a?(?:ha|he)+h?|lol+|lmf?ao+|rofl|hehe+|funny|thats funny|good one|you(?:re| are) funny)\s*)+$/;
const LAUGHTER = /^(?:(?:a?(?:ha|he)+h?|lol+|lmf?ao+|rofl|hehe+)(?: |$))+/;
const NOD = /^(?:(?:ok|okay|k|kk|cool|nice|great|wow|oh|ah|aha|hm+|mm+|right|i see|got it|gotcha|fair|fair enough|interesting|huh|sure|fine|alright|neat|good|good to know|makes sense|whatever|oh well|noted|true|then|enough|point)(?: |$))+$/;

/** Words that turn up inside other sentences too often to be read as an answer there. */
const WEAK = new Set('you me well that all go c day late still same him her who just mine both home cold fine ok okay normal call text happy art'.split(' '));
const NEGATION = /\b(?:not|no|never|dont|isnt|wasnt|arent|hate|neither|nor|without)\b/;

const countWords = (text) => (text ? text.split(' ').length : 0);

/** @returns {'laugh' | 'nod' | 'unsure' | 'yes' | 'no' | 'picture' | null} for messages with no subject of their own */
export function smallTalk(message) {
  const text = normalise(message);
  if (!text) return 'picture';
  const sober = text.replace(LAUGHTER, '').trim();
  if (LAUGH.test(text) || (sober !== text && (sober === '' || NOD.test(sober)))) return 'laugh';
  if (NOD.test(text)) return 'nod';
  if (countWords(text.replace(TRAILING, '')) > 4 || NEGATED_VERB.test(text)) return null;
  return [['unsure', UNSURE], ['no', NO], ['yes', YES]].find(([, pattern]) => pattern.test(text))?.[0] ?? null;
}

/**
 * @returns {{kind: string, isFirm: boolean, option?: object, facts?: object, words?: string, returned?: boolean}}
 *   kind      option, yes, no, unsure, refused, fact, words, why, mine or unread
 *   isFirm    the message is this answer and nothing else, whatever subject it resembles
 *   returned  it ended with "and you?"
 */
export function readAnswer(message, question) {
  const whole = normalise(message);
  if (WHY.test(whole)) return { kind: 'why', isFirm: true };
  if (MINE.test(whole) && !findOption(whole, question)) return { kind: 'mine', isFirm: true };
  const returned = RETURNED.test(message) && normalise(message.replace(RETURNED, '')) !== '';
  const said = returned ? message.replace(RETURNED, '') : message;
  return { ...readPlain(said, question), returned };
}

function readPlain(message, question) {
  const text = normalise(message);
  const core = text.replace(LEAD_IN, '').replace(TRAILING, '');
  const words = countWords(text);
  const isShort = words <= 4;
  const option = findOption(text, question) ?? findOption(core, question);
  if (option) return { kind: 'option', option, isFirm: true };
  if (REFUSED.test(text)) return { kind: 'refused', isFirm: words <= 8 };
  if (UNSURE.test(text) || UNSURE.test(core)) return { kind: 'unsure', isFirm: isShort };
  if (question.offer && GO_ON.test(text)) return { kind: 'yes', isFirm: isShort };
  if (NO.test(text) || NO.test(core)) return { kind: 'no', isFirm: isShort && !NEGATED_VERB.test(text) };
  if (YES.test(text) || YES.test(core)) return { kind: 'yes', isFirm: isShort };
  const mentioned = words <= 6 && !message.includes('?') ? mentionedOption(text, question) : null;
  if (mentioned) return { kind: 'option', option: mentioned, isFirm: words <= 3 };
  if (question.learns) {
    const value = answerFor(question.learns, message);
    if (value) return { kind: 'fact', facts: { [question.learns]: value }, isFirm: words <= 3 };
  }
  const echo = echoOf(message);
  if (echo && !question.learns) return { kind: 'words', words: echo, isFirm: false };
  return { kind: words >= 2 && !question.learns ? 'words' : 'unread', isFirm: false };
}

const phrases = (option) => option.heard.split(',').map((phrase) => phrase.trim());

function findOption(text, { options = [] }) {
  const bare = text.replace(/^(?:a|an|the) /, '');
  return options.find((option) => phrases(option).some((phrase) => phrase === text || phrase === bare));
}

/** The option named inside a short message, unless it is negated or there are two of them. */
function mentionedOption(text, { options = [] }) {
  const found = options
    .map((option) => ({
      option,
      phrase: phrases(option)
        .filter((phrase) => !WEAK.has(phrase) && ` ${text} `.includes(` ${phrase} `))
        .sort((a, b) => b.length - a.length)[0],
    }))
    .filter(({ phrase }) => phrase)
    .sort((a, b) => b.phrase.length - a.phrase.length);
  if (found.length === 0) return null;
  const rest = ` ${text} `.replace(` ${found[0].phrase} `, ' ');
  const isAmbiguous = found.slice(1).some(({ phrase }) => rest.includes(` ${phrase} `));
  return isAmbiguous || NEGATION.test(rest) ? null : found[0].option;
}

const ECHO_LEAD = /^(?:(?:um+|uh+|er+|well|oh|hmm+|honestly|i think|i guess|i suppose|probably|maybe|definitely|just|like|so|it's|its|it is|it was|that's|that would be|there was|mostly|a lot of|lots of|yes|yeah|ok|okay)[, ]+)+/i;
const ECHO_VERB = /^(?:i|we)(?:['’]?(?:m|d|ve|ll))?(?: (?:am|was|were|have|had|has|would|will|just|really|only|usually|been|got|get|want|wanted|need|needed|to|probably|also|finally|mostly|love|loved|like|liked|ate|eat|made|bought|buy|dreamed|dreamt|dream|saw|see|watched|watch|watching|heard|hear|listened|listen|listening|played|play|playing|studied|study|studying|learning|taking|doing|do|did|go|going|went|visit|hope|hoping|good at|great at|about|of|for))+ /i;
const ECHO_OPENER = /^(?:(?:been )?(?:playing|listening to|watching|studying|learning|eating|buying|buy|dreamed about|dreamt about|to go to|go to|going to|to|about|for|some)) /i;
const ECHO_TAIL = /[\s,]*(?:\b(?:lol|haha\w*|lmao|i guess|i think|i suppose|tbh|though|tho|honestly|obviously|please|for sure|too|really|probably|today|yesterday|this morning|last night|right now|lately|these days|again))+$/i;
/** With one of these left over, it is a sentence, and would read oddly on its own. */
const NOT_ECHOED = /\b(?:i|im|ive|id|me|you|we|us|he|she|they|them|him|is|are|was|were|am|be|did|does|do|has|have|had|got|get|went|made|said|told|will|would|can|could|cant|dont|didnt|not|no|never|nothing|when|if|what|who|how|why|that|this|it|because|which)\b|'(?:m|d|ve|ll|re)\b|n't\b/i;
/** Said back, these would sound like mockery. */
const EMPTY_WORDS = /^(?:fine|good|great|ok|okay|bad|stuff|things|many things|everything|anything|something|whatever|lots|loads|many|much|all|some|one|normal|usual|the usual|same|cool|nice)$/i;
/** Not fit to be repeated cheerfully. */
const UNFIT = /\b(?:kill\w*|murder\w*|rap(?:e|ed|ing|ist)|suicid\w*|di(?:e|ed|es)|dying|dead|death|funeral|blood\w*|hurt\w*|cancer|sick|ill|hospital|surgery|fired|divorc\w*|cry\w*|abus\w*|drugs?|cocaine|heroin|porn\w*|sex\w*|naked|nudes?|fuck\w*|shit\w*|cunt\w*|bitch\w*|cock|dick|penis|vagina|ass|asshole|nazi\w*|hitler|bomb\w*|shoot\w*|guns?|weapons?|slut\w*|whore\w*|fag\w*|nigg\w*|retard\w*)\b/i;

/** The visitor's own words, if they are short and tidy enough to say back at the start of a sentence. */
export function echoOf(message) {
  if (/[<>{}\[\]\\/@#*_=|~^]|https?:/.test(message) || UNFIT.test(message)) return null;
  let text = message.replace(/’/g, "'").replace(/[^\p{L}\p{N}\p{M}'&+.,;:!?()\s-]/gu, ' ').replace(/\s+/g, ' ').trim();
  text = text.replace(ECHO_LEAD, '');
  text = text.split(/[.,;:!?()]+(?:\s|$)|\s+-+\s+|\s+(?:because|but|cause|cuz|since|which|so)\s+/i)[0].trim();
  text = text.replace(ECHO_VERB, '').replace(ECHO_OPENER, '').replace(ECHO_TAIL, '').trim()
    .replace(/\bmy\b/gi, 'your').replace(/\bmine\b/gi, 'yours');
  const words = text.split(' ');
  if (!/\p{L}{2}|\p{N}/u.test(text) || words.length > 5 || text.length > 42 || words.some((word) => word.length > 20)) return null;
  if (EMPTY_WORDS.test(text) || NOT_ECHOED.test(text) || /^(?:and|or|of|in|on|at|with|by|from|as)\b|\b(?:and|or|of|the|a|an|to|in|with|for|your)$/i.test(text)) return null;
  // Shouting is not repeated, but a name like "FIFA" is.
  if (words.length > 1 && text === text.toUpperCase()) return text.toLowerCase();
  return text;
}
