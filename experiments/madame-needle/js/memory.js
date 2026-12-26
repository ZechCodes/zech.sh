// What Madame Needle remembers about a visitor, and how it is printed into a reply.
//
// Extraction is deliberately narrow. Each slot is either a word from a fixed list or a name in a
// position that leaves little doubt, because a missed detail is invisible and a garbled one is not.

import { hardSubject } from './hard-subjects.js';

const PETS = 'cat|kitten|kitty|dog|puppy|hamster|rabbit|bunny|parrot|budgie|goldfish|fish|snake|lizard|gecko|turtle|tortoise|horse|pony|ferret|rat|guinea pig|chicken|goat';
const PEOPLE = 'boss|manager|supervisor|coworker|colleague|teacher|professor|landlord|landlady|neighbor|neighbour|roommate|flatmate|brother|sister|mom|mum|mother|dad|father|cousin|uncle|aunt|grandma|grandmother|grandpa|grandfather|mother-in-law|father-in-law';
const EVENTS = 'interview|exam|wedding|presentation|recital|audition|deadline|performance|speech|graduation|marathon|birthday party|first day';
const JOBS = 'nurse|doctor|teacher|developer|programmer|software engineer|engineer|designer|writer|artist|musician|chef|cook|baker|barista|bartender|waiter|waitress|student|lawyer|accountant|plumber|electrician|carpenter|mechanic|farmer|gardener|librarian|scientist|dentist|vet|pilot|driver|firefighter|paramedic|photographer|architect|actor|cashier|receptionist|manager|salesman|pharmacist|therapist|truck driver|data scientist|web developer';
// Places typed without a capital letter are only trusted when they are on this list.
const PLACES = 'ohio|texas|florida|california|alaska|hawaii|oregon|colorado|arizona|nevada|utah|michigan|georgia|virginia|new york|new jersey|new mexico|chicago|boston|seattle|denver|portland|austin|dallas|houston|miami|las vegas|los angeles|san francisco|toronto|vancouver|montreal|canada|mexico|london|manchester|scotland|ireland|dublin|england|wales|paris|france|spain|madrid|barcelona|portugal|lisbon|italy|rome|venice|greece|athens|germany|berlin|munich|austria|vienna|switzerland|amsterdam|belgium|denmark|copenhagen|sweden|stockholm|norway|oslo|finland|iceland|poland|prague|turkey|istanbul|egypt|cairo|morocco|kenya|nigeria|lagos|south africa|india|mumbai|delhi|china|beijing|shanghai|hong kong|japan|tokyo|osaka|kyoto|korea|seoul|thailand|bangkok|vietnam|singapore|bali|indonesia|australia|sydney|melbourne|new zealand|brazil|argentina|chile|peru|colombia';

const NOT_A_NAME = new Set('a an the not no so is was be been am are im i me my you he she it we they and or but if when what who how why that this just really very too also back later maybe crazy when because from in on at to of for with has had have will would can does did do keeps wont always never now still old new sick sad tired bored hungry fine good ok okay here there ready done sorry stupid dumb ugly mad angry happy lost stuck glad single broke home names unknown secret none nobody'.split(' '));
const NOT_A_THING = new Set('you u it this that these those them him her he she we us me my your his their our the a an to how when what who where why being having getting and but or if because not myself everyone everything someone something nothing madame needle one everybody anybody'.split(' '));

export class Memory {
  #facts = {};
  #avoidPeopleAndPets = false;
  #hasJustMetPet = false;

  /**
   * Picks up anything worth remembering from a message. Newer facts replace older ones.
   * @returns {string[]} the slots that changed
   */
  learn(text) {
    if (hardSubject(text)) {
      this.#avoidPeopleAndPets = true;
      delete this.#facts.pet;
      delete this.#facts.person;
      this.loseTrack();
      return [];
    }
    const facts = extract(text);
    // "My cat hates it", and then "his name is Biscuit".
    const petName = this.#hasJustMetPet && nameOfThem(text);
    if (petName) facts.pet ??= petName;
    if (this.#avoidPeopleAndPets) {
      delete facts.pet;
      delete facts.person;
    }
    // "my cat did it again" should not replace a pet we already know by name.
    if (this.#facts.pet && facts.pet?.startsWith('your ') && !this.#facts.pet.startsWith('your ')) delete facts.pet;
    const changed = Object.keys(facts).filter((slot) => facts[slot] !== this.#facts[slot]);
    Object.assign(this.#facts, facts);
    this.#hasJustMetPet = Boolean(facts.pet?.startsWith('your ')) && text.match(/\bmy\b/gi)?.length === 1;
    return changed;
  }

  /** "His name is Tom" is no longer about the pet. */
  loseTrack() {
    this.#hasJustMetPet = false;
  }

  /** Remembers the answer to a question, unless it is about people or pets we no longer mention. */
  note(facts) {
    for (const [slot, value] of Object.entries(facts)) {
      if (!this.#avoidPeopleAndPets || !['pet', 'person'].includes(slot)) this.#facts[slot] = value;
    }
  }

  /** @returns {string | undefined} */
  recall(slot) {
    return this.#facts[slot];
  }

  /**
   * @param {object} [extra] more slots, for this line only
   * @returns {string | null} the finished reply, or null when a slot has nothing to go in it
   */
  fill(template, extra = {}) {
    let complete = true;
    const known = { ...this.#facts, ...extra };
    const filled = template.replace(/\{(\w+)\}/g, (_, slot) => {
      if (!known[slot]) complete = false;
      return known[slot] ?? '';
    });
    return complete ? capitaliseSentences(filled) : null;
  }
}

export const hasSlots = (template) => /\{\w+\}/.test(template);

function capitaliseSentences(text) {
  return text.replace(/(^|[.!?]["”]?\s+)(\p{Ll})/gu, (_, before, letter) => before + letter.toUpperCase());
}

/** @returns {Record<string, string>} only the slots found, each ready to print mid-sentence */
export function extract(message) {
  const text = message.replace(/’/g, "'").replace(/\s+/g, ' ').trim();
  // Capital letters mean nothing in a message that is all capitals.
  const shouting = text === text.toUpperCase();
  const found = {
    name: findName(text, shouting),
    pet: findPet(text, shouting),
    person: findListed(text, `\\bmy (?:\\w+ )?(${PEOPLE})\\b(?!')`, 'your '),
    event: /\b(went|was|were|yesterday|last (week|month|year|night)|cancelled|canceled|over)\b/i.test(text)
      ? undefined
      : findListed(text, `\\b(?:my|an?|the)(?: (?:job|big|final|work|dance|piano|half))? (${EVENTS})\\b`, 'your '),
    job: findJob(text),
    place: findPlace(text, shouting),
    thing: findThing(text, shouting),
  };
  return Object.fromEntries(Object.entries(found).filter(([, value]) => value));
}

function findListed(text, pattern, prefix) {
  const match = text.match(new RegExp(pattern, 'i'));
  return match ? prefix + match[1].toLowerCase() : undefined;
}

function toName(word) {
  if (!word || NOT_A_NAME.has(word.toLowerCase())) return undefined;
  return word === word.toLowerCase() || word === word.toUpperCase()
    ? word[0].toUpperCase() + word.slice(1).toLowerCase()
    : word;
}

const NAME = "(\\p{L}[\\p{L}-]{1,17})(?=$|[\\s,.!?;:])";

function findName(text, shouting) {
  const stated = text.match(new RegExp(`\\bmy name(?:'s| is|s) ${NAME}`, 'iu'))
    ?? text.match(new RegExp(`\\bcall me ${NAME}(?=[.!]?$|,)`, 'iu'));
  if (stated) return toName(stated[1]);
  const introduced = text.match(/^(?:hi|hey|hello|hiya|howdy)\b[\w ]{0,10}[,.! ]+i'?m (\p{Lu}\p{Ll}{1,17})[.!]?$/iu);
  // "It's Dana", and nothing else.
  const alone = text.match(/^(?:it's|it is|i'm|i am|this is|the name's) (\p{Lu}\p{Ll}{1,17})[.!]?$/iu);
  if (alone && /^\p{Lu}\p{Ll}+$/u.test(alone[1]) && !shouting) return toName(alone[1]);
  const isCapitalised = introduced && /^\p{Lu}\p{Ll}+$/u.test(introduced[1]);
  return isCapitalised && !shouting ? toName(introduced[1]) : undefined;
}

/** "His name is Biscuit", and nothing else. */
function nameOfThem(text) {
  const named = text.match(new RegExp(`^(?:(?:oh|and|well|yes|yeah)[, ]+)*(?:(?:his|her|its|their) name(?:'s| is)|(?:he|she|it|they)(?:'s| is|'re| are) (?:called|named)) ${NAME}[ .!]*$`, 'iu'));
  return toName(named?.[1]);
}

function findPet(text, shouting) {
  const owned = text.match(new RegExp(`\\b(?:my|our|i have an?|i got an?|i adopted an?|we have an?|we got an?|we adopted an?)(?: (?:new|old|little|cute|fat|black|white|orange|pet|big|rescue)){0,2} (${PETS})\\b(.*)`, 'iu'));
  if (!owned) return undefined;
  const [, kind, rest] = owned;
  const named = rest.match(new RegExp(`^(?:'s name is|'s called| is called| is named|,? named|,? called) ${NAME}`, 'iu'))
    ?? (shouting ? null : rest.match(/^,? (\p{Lu}\p{Ll}{1,17})(?=$|[\s,.!?;:])/u));
  return toName(named?.[1]) ?? `your ${kind.toLowerCase()}`;
}

function findJob(text) {
  const match = text.match(new RegExp(`\\b(?:i'?m|i am|i work as|i'm working as) an? (${JOBS})\\b`, 'i'));
  if (!match) return undefined;
  const job = match[1].toLowerCase();
  return `${/^[aeiou]/.test(job) ? 'an' : 'a'} ${job}`;
}

function findPlace(text, shouting) {
  const leadIn = "\\b(?:live in|living in|lives in|i'?m from|i am from|moving to|moved to|move to|flying to|fly to|going to|trip to|travelling to|traveling to|visiting|vacation in|holiday in|grew up in|born in)";
  const listed = text.match(new RegExp(`${leadIn} (${PLACES})\\b`, 'i'));
  if (listed) return listed[1].toLowerCase().replace(/(^|\s)\p{L}/gu, (letter) => letter.toUpperCase());
  if (shouting) return undefined;
  const capitalised = text.match(new RegExp(`${leadIn.replace("i'?m from|i am from", "[Ii]'?m from|[Ii] am from")} (\\p{Lu}\\p{Ll}+(?: \\p{Lu}\\p{Ll}+){0,2})(?=$|[\\s,.!?;:])`, 'u'));
  const place = capitalised?.[1];
  return place && !NOT_A_NAME.has(place.split(' ')[0].toLowerCase()) ? place : undefined;
}

function findThing(text, shouting) {
  const match = text.match(/\bi (?:really |absolutely |just |truly |also )?(?:love|adore) ([\p{L}\p{N}' -]{3,40})(?=$|[.,!?;:])/iu);
  if (!match) return undefined;
  const thing = match[1].trim().replace(/( so much| a lot| too| lol| very much| more than anything| haha)+$/i, '').trim();
  const words = thing.toLowerCase().split(' ');
  if (!thing || words.length > 3 || words.some((word) => NOT_A_THING.has(word))) return undefined;
  return shouting ? thing.toLowerCase() : thing;
}

const ANSWER_LEAD = {
  name: /^(?:(?:hi|hey|hello|well|oh|um+|uh+|just|yes|sure|ok|okay)[,!.]* )*(?:(?:my name(?:'s| is)|i'?m|i am|it'?s|it is|call me|you can call me|they call me|people call me|everyone calls me|the name'?s|name'?s|the name is) )?(?:just |called )?/i,
  pet: /^(?:(?:well|oh|um+|uh+|just|yes|yeah|ok)[,!.]* )*(?:(?:(?:his|her|its|their|the) name(?:'s| is)|(?:he|she|it|they|this one)(?:'s|'re| is| are)?(?: called| named)?|it'?s|we call (?:him|her|it|them)|i call (?:him|her|it|them)|called|named) )?(?:just |called |named )?/i,
  person: /^(?:(?:well|oh|um+|uh+|just|yes|probably|definitely|honestly|always|mostly)[,!.]* )*(?:(?:it'?s|it is|that would be|that'?s|(?:his|her|their) name(?:'s| is)|i'?m angry (?:at|with)|i'?m mad at|at|with) )?(?:definitely |probably |always |just )?/i,
  place: /^(?:(?:well|oh|um+|uh+|just|yes)[,!.]* )*(?:(?:i'?m|i am|i live|we'?re|we live|it'?s|it is|over|here|right) )*(?:(?:in|from|near|outside|around) )?/i,
  job: /^(?:(?:well|oh|um+|uh+|just|yes|honestly)[,!.]* )*(?:(?:i'?m|i am|i work as|i'?m working as|work as|i'?ve been|they have me being) )?/i,
  thing: /^(?:(?:well|oh|um+|uh+|just|yes|honestly|easy|probably|definitely)[,!.]* )*(?:(?:i (?:really |just )?(?:love|adore|like)|it'?s|that would be) )?/i,
};
const ANSWER_TAIL = /(?:[\s,]+(?:lol|haha\w*|i guess|please|tbh|though|obviously|of course|for sure|always|actually|honestly|btw|and you|you))+$/i;
// People she can be told about when she has asked, but would not pick out of a passing remark.
const MORE_PEOPLE = 'ex|ex-wife|ex-husband|ex-boyfriend|ex-girlfriend|wife|husband|girlfriend|boyfriend|partner|friend|best friend|son|daughter|kids|parents|family|team|client|clients|customers|neighbors|neighbours|coworkers|colleagues|in-laws|sister-in-law|brother-in-law|bank|computer|printer';
const NOT_AN_ANSWER = new Set('hello hi hey yo hiya howdy lol haha hehe yes yeah yep nope nah thanks thank bye goodbye whatever anything something everything someone anyone guess human person man woman dude girl boy myself yourself himself herself everyone everybody people them him her his hers its it our us none stuff things boredom cactus madame needle none idk dunno wait what which whose your yours mine their theirs could should shall may might must let lets go gone going one two three first some any many much more most other another same than then so well um uh hmm oh wow cool nice great good bad worse worst'.split(' '));
const NOT_A_PLACE = new Set('outside inside here there home house bed work school everywhere anywhere nowhere somewhere upstairs downstairs far away close near earth online space hell heaven town'.split(' '));

/** Reads a short message as the answer to "what is your name?" and the like. */
export function answerFor(slot, message) {
  const text = message.replace(/’/g, "'").replace(/\s+/g, ' ').trim();
  if (/[?<>{}]/.test(text)) return null;
  const stated = extract(text)[slot];
  if (stated && !(slot === 'pet' && stated.startsWith('your '))) return stated;
  const answer = text.replace(/[^\p{L}\p{N}'\s.,!-]/gu, '').trim()
    .split(/[.,!]+(?:\s+(?=\S)|$)/).filter(Boolean).slice(0, 2).join(', ')
    .replace(ANSWER_TAIL, '').replace(ANSWER_LEAD[slot], '').split(',')[0].trim();
  const words = answer.split(' ');
  if (!answer || words.length > 4) return null;
  return ANSWERS[slot]?.(answer, words) ?? null;
}

const isNameWord = (word) => /^\p{L}[\p{L}'-]{0,17}$/u.test(word)
  && !NOT_A_NAME.has(word.toLowerCase()) && !NOT_AN_ANSWER.has(word.toLowerCase());
const titleCase = (words) => words.map((word) => (word === word.toLowerCase() ? word.replace(/^\p{L}/u, (letter) => letter.toUpperCase()) : word)).join(' ');

function shortName(answer, words) {
  if (words.length <= 2 && words.every(isNameWord) && answer.length > 1) {
    // "John Smith" is on first-name terms here, and "biscuit" gets a capital.
    return words.length === 1 ? toName(words[0]) : titleCase(words);
  }
  const pair = answer.match(/^(\S+) (?:and|&) (\S+)$/i);
  return pair && isNameWord(pair[1]) && isNameWord(pair[2]) ? `${toName(pair[1])} and ${toName(pair[2])}` : null;
}

const ANSWERS = {
  name: (answer, words) => (/ and /i.test(answer) ? null : shortName(words[0], words.slice(0, 1)) && shortName(answer, words)),
  pet: shortName,
  person(answer, words) {
    const known = answer.match(new RegExp(`^(?:my |the )?(?:\\w+ )?(${PEOPLE}|${MORE_PEOPLE})$`, 'i'));
    if (known) return `your ${known[1].toLowerCase()}`;
    return words.length === 1 ? shortName(answer, words) : null;
  },
  place(answer, words) {
    const known = answer.match(new RegExp(`^(${PLACES})\\b`, 'i'));
    if (known) return titleCase(known[1].toLowerCase().split(' '));
    return words.length <= 3 && words.every((word) => isNameWord(word) && !NOT_A_PLACE.has(word.toLowerCase())) ? titleCase(words) : null;
  },
  job(answer, words) {
    const listed = answer.match(new RegExp(`^(?:an? )?(${JOBS})$`, 'i'));
    const worded = answer.match(/^an? ((?:[\p{L}-]+ ){0,2}[\p{L}-]+)$/iu) ?? (words.length === 1 ? answer.match(/^(\p{L}{3,}(?:er|or|ist|ian|eer|man|ant))$/iu) : null);
    const job = (listed ?? worded)?.[1].toLowerCase();
    if (!job || job.split(' ').some((word) => NOT_AN_ANSWER.has(word) || NOT_A_NAME.has(word))) return null;
    return `${/^[aeiou]/.test(job) ? 'an' : 'a'} ${job}`;
  },
  thing: (answer, words) => (words.length <= 3 && words.every((word) => /^[\p{L}\p{N}'-]+$/u.test(word) && !NOT_A_THING.has(word.toLowerCase()) && !NOT_AN_ANSWER.has(word.toLowerCase())) ? answer : null),
};
