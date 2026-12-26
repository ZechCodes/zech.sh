// Chooses between written lines, so that none comes back before it has to.
import { hasSlots } from './memory.js';

const PREFER_SLOTS = 0.6;

export class LinePicker {
  #fill;
  #random;
  #uses = 0;
  #lastUsed = new Map();

  /** @param {(template: string, extra: object) => string | null} fill completes a line, or refuses it */
  constructor(fill, random) {
    this.#fill = fill;
    this.#random = random;
  }

  /**
   * Takes an unused line from the first pool that has one, or else the line used longest ago.
   * @param {object} extra slots for this line only
   */
  pick(extra, ...pools) {
    const usable = pools.map((pool) => pool
      .map((template) => ({ template, text: this.#fill(template, extra) }))
      .filter(({ text }) => text !== null));
    const fresh = usable.map((pool) => pool.filter(({ template }) => !this.#lastUsed.has(template)))
      .find((pool) => pool.length > 0);
    const chosen = fresh ? this.#pickFresh(fresh) : this.#oldest(usable.flat());
    this.#uses += 1;
    this.#lastUsed.set(chosen.template, this.#uses);
    return chosen.text;
  }

  #pickFresh(lines) {
    const personal = lines.filter(({ template }) => hasSlots(template));
    const general = lines.filter(({ template }) => !hasSlots(template));
    const usePersonal = personal.length > 0 && (general.length === 0 || this.#random() < PREFER_SLOTS);
    const pool = usePersonal ? personal : general;
    return pool[Math.floor(this.#random() * pool.length)];
  }

  #oldest(lines) {
    return lines.reduce((oldest, line) =>
      (this.#lastUsed.get(line.template) < this.#lastUsed.get(oldest.template) ? line : oldest));
  }
}
