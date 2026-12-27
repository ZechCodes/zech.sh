// What time of year it is for her. A season is one folder under seasons/, with its look, its lines,
// its questions and its cards. Everything else is only given the season, and never asks the date.
//
//   id         also its name in the address: `?season=new-year`
//   isOn       whether it is on at a time, by the visitor's own clock
//   matcher    the file of trained scores that knows its questions too
//   talk       what it adds to what she says at a time (see `dress`)
//   everything all it could ever add, which is what its matcher is trained on
//   decorate   puts up its decorations, and returns `{ celebrate }`, to be called when a card prints
import * as everyday from '../data/index.js';
import { newYear } from '../seasons/new-year/index.js';

export const SEASONS = [newYear];

const NO_SEASON = {
  id: 'none',
  matcher: new URL('../data/matcher.json', import.meta.url),
  talk: () => ({}),
  decorate: () => ({ celebrate() {} }),
};

/**
 * @param {Date} now
 * @param {string} [search] the query of the page's address, which can ask for a season, or for `none`
 * @returns {object} the season it is, with what she can say in it as `talk`
 */
export function seasonAt(now, search = '') {
  const asked = new URLSearchParams(search).get('season');
  const season = [NO_SEASON, ...SEASONS].find(({ id }) => id === asked) ?? SEASONS.find(({ isOn }) => isOn(now)) ?? NO_SEASON;
  return { ...season, talk: (time) => dress(season.talk(time)) };
}

/**
 * Adds a season to what she says every day.
 * @param {object} added TOPICS, TREE, BLANKS and GENTLY have the shape they have in data/.
 *   `mixed` holds lines to go among her usual ones: OPENINGS, ASIDES, `goodbyes` and `fortunes`.
 * @returns {{data: object, plainData: object}} everything, and the same without the mixed-in lines,
 *   for once something hard has been said
 */
export function dress({ TOPICS = [], TREE = [], BLANKS = {}, GENTLY = {}, mixed = {} }) {
  const plainData = {
    ...everyday,
    TOPICS: [...everyday.TOPICS, ...TOPICS],
    TREE: [...everyday.TREE, ...TREE],
    BLANKS: { ...everyday.BLANKS, ...BLANKS },
    GENTLY: { ...everyday.GENTLY, ...GENTLY },
  };
  const { OPENINGS = [], ASIDES = [], goodbyes = [], fortunes = [] } = mixed;
  const withMore = (topic) => {
    if (topic.id === 'goodbye') return { ...topic, replies: [...topic.replies, ...goodbyes] };
    if (topic.id === 'future') return { ...topic, fortunes: [...topic.fortunes, ...fortunes] };
    return topic;
  };
  return {
    plainData,
    data: {
      ...plainData,
      OPENINGS: [...everyday.OPENINGS, ...OPENINGS],
      ASIDES: [...everyday.ASIDES, ...ASIDES],
      TOPICS: plainData.TOPICS.map(withMore),
    },
  };
}
