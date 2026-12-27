// New Year's Eve in the arcade, with Christmas decorations nobody has taken down.
import { decorate } from './look.js';
import { AFTER, ALWAYS, BEFORE, BLANKS, GENTLY, GOODBYE, TOPICS } from './talk.js';

const JANUARY = 0;
const DECEMBER = 11;

/** The parts of the season put together. */
function combine(...parts) {
  const mixed = {};
  for (const [name, lines] of parts.flatMap((part) => Object.entries(part.mixed))) mixed[name] = [...(mixed[name] ?? []), ...lines];
  // Festive questions are not for somebody who has mentioned something hard.
  const TREE = parts.flatMap((part) => part.TREE).map((question) => ({ ...question, festive: true }));
  return { TOPICS, BLANKS, GENTLY, TREE, mixed };
}

export const newYear = {
  id: 'new-year',
  isOn: (now) => [DECEMBER, JANUARY].includes(now.getMonth()),
  matcher: new URL('./matcher.json', import.meta.url),
  talk: (now) => combine(ALWAYS, now.getMonth() === JANUARY ? AFTER : BEFORE),
  /** Both sides of midnight, for training. */
  everything: { ...combine(ALWAYS, BEFORE, AFTER), GOODBYE },
  decorate,
};
