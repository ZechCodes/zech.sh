// What Madame Needle remembers about a visitor, and how it is printed into a reply.

export class Memory {
  #facts = {};
  #avoidPeopleAndPets = false;

  /** After a loss, an illness or abuse, she neither mentions nor learns about people and pets. */
  forgetPeopleAndPets() {
    this.#avoidPeopleAndPets = true;
    delete this.#facts.pet;
    delete this.#facts.person;
  }

  /**
   * Newer facts replace older ones, except that "my cat did it again" does not replace a cat she
   * knows by name.
   * @returns {boolean} whether this was news
   */
  note(fact, value) {
    const known = this.#facts[fact];
    if (known === value || (this.#avoidPeopleAndPets && ['pet', 'person'].includes(fact))) return false;
    if (fact === 'pet' && known && !known.startsWith('your ') && value.startsWith('your ')) return false;
    this.#facts[fact] = value;
    return true;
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
