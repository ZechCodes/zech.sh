// Turns Needle's scores into a decision: which branch, which subject, which kind of fact, and
// how far to trust it. The cutoffs were set on tests/tuning/, never on tests/heldout/.
//
// Every decision has a `certainty`, and it decides how specific her reply may be:
//   clear  far ahead of the rest (about 19 in 20 are right): she can speak to the point
//   weak   ahead, but not by much (about 3 in 4): she keeps to what is true either way
//   none   nothing stands out: the decision is a guess and she must not act on it

// Moves like "ok" and changes of subject have hundreds of examples and a branch has ten, so a
// branch gets a head start.
const HEAD_START = 0.12;
const BRANCH_MARGIN = 0.03;
const BRANCH_SCORE = 0.15;
const SUBJECT_SCORE = 0.25;
const CHANGED_SCORE = 0.19;
// Talk tends to stay on its subject.
const STAYING = 0.12;
const MENTION_SCORE = 0.2;
const MENTION_MARGIN = 0.02;
const RETURNED_SCORE = 0.3;
// "Noah" sounds like "no" too, so a refusal has to sound less like an answer than like a refusal.
const REFUSES = 0.12;
const DENIES = 0.4;
const HARDLY_TELLS = 0.05;
// Seeing off somebody who is not leaving is her worst mistake. So one scorer listens for that and
// nothing else, it has to be this sure, and without it no other score makes one that is clear.
const LEAVING_SCORE = 0.6;
// From here on it may be a goodbye, if it is not clearly something else.
const DOUBTFUL_SCORE = 0.45;
// Whatever she had asked, these are what they are when Needle hears them this clearly.
const FIRM_SCORE = 0.3;
// How far ahead of the next best a decision must be before it is clear.
const CLEAR_BRANCH = 0.2;
const CLEAR_SUBJECT = 0.1;
const FIRM_MOVES = new Set(['bye', 'fortune', 'another', 'recall']);
// As a reply to her question, these are something else to talk about.
const NEWS_MOVES = new Set(['trivia', 'good_news']);
/** These answer whatever was asked, so they never lead away from it. */
const ABOUT_HERE = new Set(['why', 'you', 'refuse', 'unsure']);
const POLAR = new Set(['yes', 'no']);
/** They may be leaving, or not. */
export const isHalfGoodbye = ({ move, certainty }) => move === 'bye' && certainty === 'weak';
/** A subject of its own as well as a move: asking for the future is asking for a card. */
const SAME_AS = { future: 'fortune', goodbye: 'bye' };

const certaintyOf = (isSure, lead, needed) => (!isSure ? 'none' : lead >= needed ? 'clear' : 'weak');

const rank = (scores, headStart = () => 0) => Object.entries(scores)
  .map(([label, score]) => ({ label, score: score + headStart(label) }))
  .sort((a, b) => b.score - a.score);

/**
 * Where an answer goes at a node.
 * @param {object} scores for this node
 * @param {object} subject what the message would mean by itself, from `readSubject`
 * @param {object} node of the tree
 * @returns {{branch: string | null, move: string | null, certainty: 'clear' | 'weak' | 'none', isReturned: boolean}}
 *   `branch` is one of the node's own, `move` one that is possible anywhere. `isReturned` says the
 *   visitor also asked her the same: "good, and you?"
 */
export function readAnswer(scores, subject, node) {
  const heard = readBranch(scores);
  // A goodbye has to be clear by itself, not only next to her question.
  const answer = heard.move === 'bye' ? { ...heard, certainty: 'none' } : heard;
  const to = (choice) => ({ branch: null, move: null, certainty: subject.certainty, isReturned: false, ...choice });
  const hasSubject = subject.certainty !== 'none';
  const isFirm = FIRM_MOVES.has(subject.move) && subject.strength >= FIRM_SCORE && !isHalfGoodbye(subject);
  if (hasSubject && isFirm) return to({ move: subject.move });
  if (asksWhatSheIs(subject) && answer.certainty !== 'clear' && (answer.certainty === 'none' || node.topic !== 'identity')) return to({ move: 'away' });
  // "Why do you ask?" is about the question, not a change of subject.
  const isAboutHere = answer.move === 'away' && ABOUT_HERE.has(subject.move);
  if ((answer.certainty !== 'none' && !isAboutHere) || !hasSubject || subject.move === 'scrap') return answer;
  // Not clear as an answer, but clear enough by itself.
  if (node.branches.some(({ id }) => id === subject.move)) return to({ branch: subject.move });
  if (subject.move) return to({ move: NEWS_MOVES.has(subject.move) ? 'away' : subject.move });
  const isElsewhere = subject.topic !== node.topic && !node.near?.includes(subject.topic);
  return isElsewhere ? to({ move: 'away' }) : answer;
}

/**
 * "Are you an AI?" deserves an answer, however faintly she hears it. That she was on the subject
 * already is not enough.
 */
const asksWhatSheIs = ({ topic, certainty, about, score }) => topic === 'identity' && certainty !== 'none' && about === topic && score >= SUBJECT_SCORE;

/**
 * Whether a short reply to a question about their name keeps it from her.
 * @param {object} answers the scores for this node
 * @param {object} subjects the scores of the message by itself
 * @param {boolean} isNo whether it reads as a "no" already, so that less will do
 * @returns {'refuse' | 'no' | null}
 */
export function readRefusal(answers, subjects, isNo = false) {
  if (subjects['~refuse'] >= REFUSES && (isNo || subjects['~refuse'] > answers.tells)) return 'refuse';
  return answers.no >= DENIES && answers.tells < HARDLY_TELLS ? 'no' : null;
}

function readBranch(scores) {
  const isMove = (label) => label.startsWith('~');
  const [best, second] = rank(scores, (label) => (isMove(label) && !POLAR.has(label.slice(1)) ? 0 : HEAD_START));
  let chosen = best;
  const lead = best.score - second.score;
  let isSure = best.score >= BRANCH_SCORE + HEAD_START && lead >= BRANCH_MARGIN;
  // Between "a dog" and "tells me something about a pet" there is no need to be sure: the second
  // is true either way. Between yes and no there is.
  if (!isSure && best.score >= BRANCH_SCORE + HEAD_START && [best, second].every(({ label }) => !isMove(label) && !POLAR.has(label))) {
    chosen = [best, second].find(({ label }) => label === 'tells') ?? best;
    isSure = chosen.label === 'tells';
  }
  return {
    branch: isMove(chosen.label) ? null : chosen.label,
    move: isMove(chosen.label) ? chosen.label.slice(1) : null,
    certainty: certaintyOf(isSure, lead, CLEAR_BRANCH),
    isReturned: !isMove(chosen.label) && scores['~you'] >= RETURNED_SCORE,
  };
}

/**
 * What a message is about, taken by itself.
 * @param {string | null} current the subject they are on
 * @param {number} leaving how much it sounds as if they are going
 * @returns {{topic: string | null, move: string | null, certainty: 'clear' | 'weak' | 'none', strength: number, about: string, score: number}}
 *   either a topic or a move, and how clear that is. `about` is the nearest topic, however far off,
 *   with its score.
 */
export function readSubject(scores, current, leaving = 0) {
  const ranked = rank(scores);
  const [best] = ranked;
  // Asking for the card of one subject is about that subject: "~fortune:newyear".
  const [, asked] = best.label.split(':');
  const about = asked ? { label: asked, score: best.score } : ranked.find(({ label }) => !label.startsWith('~'));
  if (leaving >= LEAVING_SCORE) return { move: 'bye', topic: null, certainty: 'clear', strength: leaving, about: about.label, score: about.score };
  const moveOf = (label) => (label.startsWith('~') ? label.slice(1).split(':')[0] : SAME_AS[label] ?? null);
  const move = moveOf(best.label);
  const rival = ranked.find(({ label }) => label !== best.label && label !== asked && (!move || moveOf(label) !== move));
  const result = { move, topic: move ? null : best.label, certainty: certaintyOf(move !== 'bye' && best.score >= SUBJECT_SCORE, best.score - rival.score, CLEAR_SUBJECT), strength: best.score, about: about.label, score: about.score };
  if (current && (result.certainty === 'none' || move === 'scrap') && scores[current] + STAYING >= Math.max(SUBJECT_SCORE, move === 'scrap' ? best.score + STAYING : best.score)) {
    return { ...result, move: null, topic: current, certainty: 'weak' };
  }
  if (leaving >= DOUBTFUL_SCORE && result.certainty === 'none') return { ...result, move: 'bye', topic: null, certainty: 'weak' };
  return result;
}

/** A change of subject is more likely to have one, so less will do. Not for a goodbye. */
export const readChange = (subject) => (subject.certainty === 'none' && subject.move !== 'bye' && subject.strength >= CHANGED_SCORE ? { ...subject, certainty: 'weak' } : subject);

/** @returns {string | null} the kind of fact a message mentions: a key of MENTIONS */
export function readMention(scores) {
  const [best, second] = rank(scores);
  const isSure = best.score >= MENTION_SCORE && best.score - second.score >= MENTION_MARGIN;
  return isSure && best.label !== 'none' ? best.label : null;
}
