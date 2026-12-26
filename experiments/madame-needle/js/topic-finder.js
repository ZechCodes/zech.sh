// Finds which topic a message is about, leaning a little towards what was being talked about.

// Below this best score a message matches nothing well enough. Chosen on tests/dev.json.
const UNCLEAR_BELOW = 0.25;

/** Things people say to her, rather than subjects. What was said before is no reason to hear one. */
export const SOCIAL_TOPICS = new Set(['greeting', 'goodbye', 'thanks', 'joke', 'insult', 'compliment', 'identity', 'howareyou']);

export class TopicFinder {
  #matcher;
  #context = null;

  constructor(matcher) {
    this.#matcher = matcher;
  }

  get hasContext() {
    return this.#context !== null;
  }

  forget() {
    this.#context = null;
  }

  /**
   * What a message is about on its own, whatever was being talked about.
   * @param {Set<string>} [ruledOut] topics it cannot be
   */
  onItsOwn(normalised, embedding, ruledOut = new Set()) {
    const scores = this.#matcher.score(normalised, embedding).map((score, index) => (ruledOut.has(this.#matcher.topics[index]) ? 0 : score));
    const score = Math.max(...scores);
    return { topic: this.#matcher.topics[scores.indexOf(score)], score };
  }

  /** Moves to a topic without a message about it, as when she raises one. */
  settleOn(topic) {
    this.#context = this.#matcher.topics.map((id) => (id === topic ? 1 : 0));
  }

  /**
   * @param {object} options
   * @param {number} options.carry how much the previous message's scores count
   * @param {number} [options.socialFrom] the least a social topic must score to count
   * @param {boolean} [options.isFollowUp] the message has no subject of its own, only the previous one
   * @param {Set<string>} [options.ruledOut] topics it cannot be
   * @returns {string | null} a topic id, or null when nothing fits
   */
  find(normalised, embedding, { carry, socialFrom = 0, isFollowUp = false, ruledOut = new Set() }) {
    const scores = this.#matcher.score(normalised, embedding).map((score, index) => {
      const topic = this.#matcher.topics[index];
      if (!isFollowUp && ruledOut.has(topic)) return 0;
      if (!isFollowUp && SOCIAL_TOPICS.has(topic)) return score < socialFrom ? 0 : score;
      return score + carry * (this.#context?.[index] ?? 0);
    });
    const best = Math.max(...scores);
    if (best < UNCLEAR_BELOW) return null;
    // Capped at 1 so that a run of follow-ups does not pin the conversation to one topic.
    this.#context = scores.map((score) => score / Math.max(1, best));
    return this.#matcher.topics[scores.indexOf(best)];
  }
}
