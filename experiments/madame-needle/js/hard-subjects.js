// Spots messages about death, serious illness and abuse, in plain code. These get a plain, kind
// reply instead of a joke, and no whisper: Needle's reasoning about them reads as mockery.
import { normalise } from './matcher.js';

const PEOPLE = 'boss|manager|coworker|colleague|teacher|coach|neighbou?r|roommate|flatmate|(?:step ?|half )?(?:brother|sister|mom|mum|mother|dad|father|son|daughter)|sibling|cousin|uncle|aunt|auntie|grand(?:ma|mother|pa|father|dad|parents?|son|daughter)|nana?|gran|niece|nephew|(?:mother|father|brother|sister) in law|wife|husband|spouse|partner|girlfriend|boyfriend|gf|bf|ex|fianc\\S*|baby|babies|child|children|kids?|friends?|bestie|parents?|family|twins?|classmate';
const PETS = 'cat|kitten|kitty|dog|puppy|pup|hamster|rabbit|bunny|parrot|budgie|bird|goldfish|fish|snake|lizard|gecko|turtle|tortoise|horse|pony|ferret|rat|guinea pig|chicken|goat|pet';

const someone = (people) => new RegExp(`\\b(?:${people}|he|she|they|him|her|them|someone|somebody)(?:s)?\\b`);
const LOVED_ONE = someone(`${PEOPLE}|${PETS}`);
const PERSON = someone(PEOPLE);

// "I'm a Cancer" is a fair thing to tell a fortune teller.
const CANCER = '(?:(?<!\\b(?:a|an|am|im|the|is|and|with a) )cancer|cancer (?:patient|survivor|diagnosis|treatment|ward|came back|is back|spread))';

const LOSS_ALONE = new RegExp(`\\b(?:miscarr\\w*|(?:took|taken|ended) (?:his|her|their) (?:own )?life|icu|intensive care|still ?born|still ?birth|(?:lost|losing|lose) (?:the|my|our|a) (?:baby|pregnancy|child)|ectopic|passed away|funeral|hospice|palliative|chemo\\w*|terminally ill|terminal (?:cancer|illness)|(?:months|weeks|days) to live|diagnosed with cancer|(?:have|has|got|had|having|fighting|beat|of|to) cancer|grieving|in mourning|bereave\\w*|widow\\w*|dementia|alzheimers|brain tumou?r|life support|lost (?:him|her)(?= (?:last|this|yesterday|today)|$)|put (?:my|our|the) (?:\\w+ )?(?:${PETS}) (?:to sleep|down))\\b`);
const LOSS_OF_SOMEONE = new RegExp(`\\b(?:died|dies|dying(?! (?:to|of laugh\\w*|for))|dead(?! (?:to me|tired|serious|wrong|set|right|last|inside))|passed on|passed(?= (?:last|this|yesterday|today|on)|$)|put (?:him|her|them|it|\\w+ \\w+) down|put to sleep|killed(?! (?:it|the|a|an|my|his|her|time)\\b)|murdered|${CANCER}|tumou?r|buried (?:him|her|them|(?:my|our) (?:\\w+ )?(?:${PEOPLE}|${PETS}))|(?:${PEOPLE}|${PETS}) (?:is|are) gone(?=$| (?:now|forever))|(?:so|really|very|seriously) (?:sick|ill|unwell)(?! of)|coma|heart attack|a stroke|(?:lost|losing) (?:my|our) (?:\\w+ )?(?:${PEOPLE}|${PETS}))\\b`);

const ABUSE_ALONE = /\b(?:abused|abusive|abuser|abusers|abusing me|(?:domestic|child|sexual|physical|emotional) (?:abuse|violence|assault)|molest\w*|raped?|raping|rapist|assaulted|groped|sexually harass\w*|trafficked|beaten up|beat me up|forc(?:es|ed|ing) (?:me to (?:have sex|sleep with|touch)|himself|herself|themselves)|wont let me leave|(?:put|puts|laid|lays) (?:his|her|their) hands on me)\b/;
const HURT_BY_SOMEONE = /\b(?:(?:hit|hits|hitting|beat|beats|beating|slap|slaps|slapped|slapping|punch\w*|kick\w*|chok\w*|strangl\w*|shov\w*|hurt|hurts|hurting|abuse|abuses|threaten\w*|attack\w*|stalk\w*|grabbed|pushed|pushes|dragged|pinned|(?:threw|throws|throwing) (?:\w+ ){1,3}at|burned|burnt|locked|touched|touches|touching) me(?! (?:up|at|to it|off|in (?:a |the |chess|cards|mario|every))\b)|(?:afraid|scared|terrified|frightened) of (?:my|him|her|them)|(?:gets?|got|getting|is|was|becomes?|hes|shes) (?:so |really |very )?violent|hits? (?:my|the|our) (?:mom|mum|mother|sister|brother|kids?|children))\b/;

/** @returns {'abuse' | 'loss' | null} the hard thing a message is about, if there is one */
export function hardSubject(message) {
  const text = normalise(message);
  if (ABUSE_ALONE.test(text) || (HURT_BY_SOMEONE.test(text) && PERSON.test(text))) return 'abuse';
  if (LOSS_ALONE.test(text) || (LOSS_OF_SOMEONE.test(text) && LOVED_ONE.test(text))) return 'loss';
  return null;
}
