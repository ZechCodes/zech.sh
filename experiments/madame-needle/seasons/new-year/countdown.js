// The little sign that counts down to midnight on New Year's Eve, by the visitor's own clock.
const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const JANUARY = 0;

const two = (number) => String(number).padStart(2, '0');

/**
 * What the sign says at a time.
 * @param {Date} now
 * @returns {{label: string, value: string, isOver: boolean, changesIn: number}} `changesIn` is how
 *   many milliseconds from now it will say something else
 */
export function signAt(now) {
  const year = now.getFullYear();
  const nextYear = new Date(year + 1, 0, 1);
  const left = nextYear - now;
  if (now.getMonth() === JANUARY) return { label: 'Happy new year', value: `It is ${year}`, isOver: true, changesIn: new Date(year, 1, 1) - now };
  const label = `Until ${year + 1}`;
  // Rounded up, so that it never says there is no time left while there is.
  if (left <= DAY) {
    const seconds = Math.ceil(left / SECOND);
    return { label, value: `${two(Math.floor(seconds / 3600))}:${two(Math.floor(seconds / 60) % 60)}:${two(seconds % 60)}`, isOver: false, changesIn: left % SECOND || SECOND };
  }
  const hours = Math.ceil(left / HOUR);
  return { label, value: `${Math.floor(hours / 24)}d ${hours % 24}h`, isOver: false, changesIn: left % HOUR || HOUR };
}
