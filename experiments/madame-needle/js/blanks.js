// Fills a blank in one of her lines by asking Needle, and checks what comes back.
//
// Needle decides what the value is. The code here only refuses values that cannot be right or
// would read badly, and makes the rest fit into a sentence. It never looks for a value itself.
import { BLANKS } from '../data/blanks.js';
import { normalise } from './matcher.js';

/** The tool as Needle wants it described. */
function describe([name, description, argument, meaning], kind) {
  const properties = { [argument]: { type: 'string', description: meaning } };
  if (kind) properties[kind[0]] = { type: 'string', description: kind[1] };
  return { name, description, parameters: { type: 'object', properties, required: [kind ? kind[0] : argument] } };
}

/**
 * @param {string} id a key of `blanks`
 * @param {string} message exactly what the visitor typed
 * @param {(message: string, tool: object) => Promise<object | null>} call asks Needle to call the
 *   tool, and gives the arguments it chose
 * @param {object} [blanks] what `id` is a key of, if there are more than the everyday ones
 * @returns {Promise<{value: string | null, tries: number}>}
 */
export async function fillBlank(id, message, call, blanks = BLANKS) {
  const { fact, tool, retry, kind } = blanks[id];
  const first = check(id, await call(message, describe(tool, kind)), message, tool[2], fact);
  if (first || !retry) return { value: first, tries: 1 };
  return { value: check(id, await call(message, describe(retry)), message, retry[2], fact), tries: 2 };
}

/** Not fit to be repeated cheerfully. */
const UNFIT = /\b(?:laid off|sacked|redundan\w*|evict\w*|kill\w*|murder\w*|rap(?:e|ed|ing|ist)|suicid\w*|di(?:e|ed|es)|dying|dead|death|funeral|blood\w*|hurt\w*|cancer|sick|ill|hospital|surgery|fired|divorc\w*|cry\w*|abus\w*|drugs?|cocaine|heroin|porn\w*|sex\w*|naked|nudes?|fuck\w*|shit\w*|cunt\w*|bitch\w*|cock|dick|penis|vagina|ass|asshole|nazi\w*|hitler|bomb\w*|shoot\w*|guns?|weapons?|slut\w*|whore\w*|fag\w*|nigg\w*|retard\w*)\b/i;
/** Said back, these would sound like mockery, or like nothing at all. */
const EMPTY_WORDS = /^(?:hi|hiya|heya|hey|hello|howdy|sup|greetings|morning|evening|um|uh|oh|well|yo|bye|thanks|fine|good|great|ok|okay|bad|stuff|things|many things|everything|anything|something|whatever|lots|loads|many|much|all|some|one|normal|usual|the usual|same|cool|nice|yes|no|nope|nah|maybe|nothing|none|help|fortune|my fortune|secret|a secret|customer|a customer|bored|lol|haha|here|there|home|work|school|bed|outside|inside|today|tonight|tomorrow|yesterday|now|weekend|(?:mon|tues|wednes|thurs|fri|satur|sun)day|user|everyone|everybody|someone|somebody|anyone|anybody|nobody|people|guess|darling|madame|needle|madame needle)$/i;
/** How somebody is, and nobody's name: "im tired". */
const MOODS = /^(?:tired|sleepy|exhausted|hungry|thirsty|starving|sad|happy|angry|mad|annoyed|upset|cold|hot|lost|confused|stressed|anxious|nervous|scared|afraid|worried|excited|curious|lonely|alone|single|married|taken|drunk|high|broke|poor|busy|free|late|early|new|old|young|ready|done|waiting|working|looking|browsing|visiting|killing time|human|sorry|sure|serious|kidding|joking|alive|awake|better|worse|weird|normal|shy|stuck|down|low|glad|grumpy|hungover|pregnant|anonymous|private)$/i;
/** Said to anybody, so there is nothing of theirs in it: "merry christmas" is not from Merry. */
const WISHES = /\b(?:have an? )?(?:very )?(?:merry|happy|good|seasons) (?:christmas|xmas|new years?(?: eve| day)?|holidays?|hanukkah|chanukah|kwanzaa|diwali|eid|easter|birthday|greetings|morning|afternoon|evening|day)\b/g;
/** When, and not what or where. */
const MONTH = /^(?:(?:early|mid|late|last|next|this) )?(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)$/i;
/** The months that people are named after. */
const NAMESAKE = /^(?:jan|april|may|june?|august)$/i;
/** With one of these left in it, it is a sentence, and would read oddly on its own. */
const SENTENCE = /\b(?:i|im|its|wont|doesnt|keeps|ive|id|me|you|we|us|he|she|they|them|him|is|are|was|were|am|be|did|does|do|has|have|had|got|get|went|made|said|told|will|would|can|could|cant|dont|didnt|not|never|when|if|what|who|how|why|that|this|it|because|which)\b|'(?:m|d|ve|ll|re)\b|n't\b/i;
const DOING = /^(?:give|go|going|do|doing|make|making|take|taking|see|study|studying|work|working|start|starting|finish|meet|move|run|write|play|visit|buy|leave|sing|speak|stand|help|pick|drive|fly|clean|cook)\b/i;
const LEAD = /^(?:(?:a lot of|lots of|some|about|to|for|probably|maybe|just|its|it is|it's)\s+)+/i;
const TRAILING = /\s+(?:lol|lmao|haha\w*|tbh|btw|pls|please|though|tho)[.!]*$/i;
const LOOSE_END = /^(?:and|or|of|in|on|at|with|by|from|as)\b|\b(?:and|or|of|the|a|an|to|in|with|for|your)$/i;
/** People who are somebody's. "Mum" becomes "your mum", and anybody else keeps their name. */
const RELATION = /^(?:ex|boss|manager|supervisor|coworker|colleague|teacher|professor|landlord|landlady|neighbou?r|roommate|flatmate|brother|sister|mom|mum|mam|mother|dad|father|cousin|uncle|aunt|auntie|nan|gran|granny|grandma|grandmother|grandpa|grandad|grandfather|wife|husband|girlfriend|boyfriend|partner|friend|best friend|mate|son|daughter|kids?|children|parents|family|twins|dog|cat|client|crush|team|in-laws)$/i;
/** Work that is also what the person is called, so she can say "you are a nurse". */
const WORKER = /(?:er|or|ist|ian|eer|ant|man|woman|nurse|chef|cook|vet|pilot|student|artist|clerk|nanny|coach|judge|guard|priest|poet|smith|wright)$/i;

/** @returns {string | null} the value as it reads in the middle of a sentence, or null if it will not do */
export function check(id, given, message, argument = BLANKS[id].tool[2], fact = BLANKS[id]?.fact) {
  if (!given || /[<>{}\[\]\\/@#*_=|~^]|https?:/.test(message)) return null;
  const isShouted = message.length > 8 && message === message.toUpperCase();
  const typed = (value) => {
    if (typeof value !== 'string' || !wasTyped(value, message) || !isFit(value)) return null;
    return (isShouted ? value.toLowerCase() : value).trim().replace(TRAILING, '').replace(/^["'“]|["'”.,!?]$/g, '');
  };
  const value = typed(given[argument]);
  if (id === 'pet') return petName(value, given.kind, message) ?? petKind(typed(given.kind ?? given.animal));
  if (id === 'petName') return petName(value, null, message);
  if (!value || !wasTyped(value, normalise(message).replace(WISHES, ' '))) return null;
  const isWhoSomebodyIs = fact === 'name' || ['plantName', 'person', 'who'].includes(id);
  if (MONTH.test(value) && !(isWhoSomebodyIs && NAMESAKE.test(value))) return null;
  if (fact === 'name' || id === 'plantName') return introduced(value);
  if (id === 'person' || id === 'who') return person(value);
  if (id === 'place' || id === 'destination') return place(value);
  const words = tidy(value);
  if (!words) return null;
  // "Your give a speech" is no event.
  if (id === 'event' && DOING.test(words)) return null;
  if (id === 'event') return `your ${words.replace(/^(?:an?|the|your) /i, '')}`;
  if (id === 'job') return job(words, message);
  return words;
}

/** Needle sometimes answers with the example from the tool, or with something it made up. */
function wasTyped(value, message) {
  const wanted = normalise(value);
  return wanted !== '' && ` ${normalise(message)} `.includes(` ${wanted} `);
}

const isFit = (value) => !UNFIT.test(value) && !EMPTY_WORDS.test(value.trim());

function tidy(value) {
  const text = value.replace(/’/g, "'").replace(/\s+/g, ' ').trim().replace(LEAD, '')
    .replace(/\bmy\b/gi, 'your').replace(/\bmine\b/gi, 'yours').trim();
  const words = text.split(' ');
  if (!/\p{L}{2}|\p{N}/u.test(text) || words.length > 5 || text.length > 42 || words.some((word) => word.length > 20)) return null;
  if (EMPTY_WORDS.test(text) || SENTENCE.test(text) || LOOSE_END.test(text)) return null;
  // Shouting is not repeated, but a name like "FIFA" is.
  return words.length > 1 && text === text.toUpperCase() ? text.toLowerCase() : text;
}

function properName(value) {
  const words = value.trim().split(/\s+/);
  const isName = words.length <= 3 && words.every((word) => /^\p{L}[\p{L}'’.-]{0,17}$/u.test(word)) && !SENTENCE.test(value);
  if (!isName || /^(?:my|the|an?|our)$/i.test(words[0])) return null;
  return titleCase(words);
}

/** Needle may hand over the whole introduction: "im owen". */
function introduced(value) {
  const name = value.replace(LEAD, '').replace(/^i(?:['’]?m| am) (?=\S+$)/i, '');
  return isFit(name) && !MOODS.test(name) ? properName(name) : null;
}

/** "The cat hates me" is not about a cat called Cat. */
function petName(value, kind, message) {
  if (!value || normalise(value) === normalise(String(kind ?? ''))) return null;
  const isNoun = new RegExp(`\\b(?:my|the|an?|our|his|her|their|this|that|one|two|three)(?: \\w+)? ${normalise(value)}\\b`).test(normalise(message));
  return isNoun && value === value.toLowerCase() ? null : properName(value);
}

function petKind(kind) {
  const word = kind?.toLowerCase().replace(/^(?:my|an?|the|our) /, '');
  return word && /^\p{L}+(?: \p{L}+)?$/u.test(word) && !SENTENCE.test(word) ? `your ${word}` : null;
}

function person(value) {
  const who = value.replace(/^(?:my|our|the|your|an?) /i, '');
  if (RELATION.test(who.split(' ').at(-1)) || who !== value) return tidy(who) && `your ${who.toLowerCase()}`;
  return properName(who);
}

function place(value) {
  const words = value.trim().split(/\s+/);
  if (words.length > 4 || SENTENCE.test(value) || LOOSE_END.test(value) || !words.every((word) => /^\p{L}[\p{L}'’.,-]*$/u.test(word))) return null;
  return titleCase(words);
}

function job(words, message) {
  const bare = words.replace(/^(?:an?|the|your) /i, '').toLowerCase();
  const said = normalise(message);
  const is = (before) => new RegExp(`\\b${before}an? ${normalise(bare)}\\b`).test(said);
  // Somebody "writing a compiler" is not a compiler.
  const isTitle = is('(?:im|am|as|be|being|was) ') || (WORKER.test(bare) && !is(''));
  return isTitle ? `${/^[aeiou]/.test(bare) ? 'an' : 'a'} ${bare}` : bare;
}

/** Whether "you are {job}" would read properly. */
export const isTitle = (value) => /^an? /.test(value);

const SMALL_WORDS = new Set(['of', 'the', 'and', 'de', 'la', 'von', 'van', 'in', 'near']);
function titleCase(words) {
  const isShouting = words.join('').length > 3 && words.join('') === words.join('').toUpperCase();
  return words.map((word, index) => {
    if (!isShouting && word !== word.toLowerCase()) return word;
    const lower = word.toLowerCase();
    return index > 0 && SMALL_WORDS.has(lower) ? lower : lower.replace(/(^|-)(\p{L})/gu, (_, before, letter) => before + letter.toUpperCase());
  }).join(' ');
}
