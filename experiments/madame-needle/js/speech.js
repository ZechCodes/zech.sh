// Says a turn one message at a time, with a pause before each, as somebody typing would.

const SHORTEST_PAUSE = 600;
const LONGEST_PAUSE = 1700;
const PER_LETTER = 11;

const pauseBefore = ({ text, card }) => Math.min(LONGEST_PAUSE, SHORTEST_PAUSE + PER_LETTER * (text ?? card.title).length);

export class Speech {
  #transcript;
  #onMessage;
  #waiting = [];
  #timer;
  #resolve = null;

  /** @param {(message: object) => void} onMessage called with each message as it appears */
  constructor(transcript, onMessage) {
    this.#transcript = transcript;
    this.#onMessage = onMessage;
  }

  /** @returns {Promise<void>} settles when everything has been said, or dropped */
  say(messages, { isImmediate = false } = {}) {
    this.finish();
    this.#waiting = [...messages];
    return new Promise((resolve) => {
      this.#resolve = resolve;
      if (isImmediate) this.finish();
      else this.#next();
    });
  }

  /** Says whatever is left at once, because the visitor is already answering. */
  finish() {
    while (this.#waiting.length > 0) this.#deliver();
    this.stop();
  }

  /** Swallows whatever is left. */
  stop() {
    clearTimeout(this.#timer);
    this.#waiting = [];
    this.#transcript.isTyping = false;
    this.#resolve?.();
    this.#resolve = null;
  }

  #next() {
    if (this.#waiting.length === 0) {
      this.stop();
      return;
    }
    this.#transcript.isTyping = true;
    this.#timer = setTimeout(() => {
      this.#deliver();
      this.#next();
    }, pauseBefore(this.#waiting[0]));
  }

  #deliver() {
    const message = this.#waiting.shift();
    this.#transcript.isTyping = false;
    this.#transcript.addHers(message);
    this.#onMessage(message);
  }
}
