// The conversation on the page, oldest line first. Everything a visitor or the model wrote goes in
// as text, never as HTML.

// Closer to the end than this counts as reading along.
const NEAR_END = 60;

function element(tag, className, ...content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.append(...content);
  return node;
}

/** Tells people who cannot see which side a bubble is on. */
const speaker = (name) => element('span', 'unseen', `${name}: `);

/** The crisis lines, for the serious message and the help dialog. */
export function createLinks(links) {
  const list = element('ul', 'help-lines');
  for (const { label, href } of links) {
    const link = element('a', '', label);
    link.href = href;
    if (href.startsWith('http')) {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    }
    list.append(element('li', '', link));
  }
  return list;
}

function createHers({ text, card, links }) {
  if (card) return element('article', 'line card', element('h2', 'card-title', card.title), element('p', 'card-text', card.text));
  if (links) return element('div', 'line hers plain', element('p', '', speaker('Madame Needle'), text), createLinks(links));
  return element('p', 'line hers', speaker('Madame Needle'), text);
}

export class Transcript {
  #scroller;
  #log;
  #typing;
  #jump;
  #isAtEnd = true;
  // How things stood when we last looked: the size of the view and its text, and where it was.
  #last = { size: '', top: 0, furthest: 0 };

  /**
   * @param {HTMLElement} scroller holds the log and the typing dots
   * @param {HTMLElement} log a live region, so lines are read out in the order they are added
   * @param {HTMLElement} jump the button that leads back to the newest line
   */
  constructor({ scroller, log, typing, jump }) {
    this.#scroller = scroller;
    this.#log = log;
    this.#typing = typing;
    this.#jump = jump;
    scroller.addEventListener('scroll', () => this.#lookWhereWeAre(), { passive: true });
    jump.addEventListener('click', () => {
      this.#goToEnd();
      scroller.focus({ preventScroll: true });
    });
    // A keyboard opens, a card is still feeding out: whoever was reading along stays at the end.
    const observer = new ResizeObserver(() => {
      this.#lookWhereWeAre();
      if (this.#isAtEnd) this.#goToEnd();
      this.#last = this.#measure();
    });
    observer.observe(scroller);
    observer.observe(log);
    observer.observe(typing);
  }

  addVisitor(text) {
    this.#add(element('p', 'line yours', speaker('You'), text), { follow: true });
  }

  addHers(message) {
    // Phone numbers are worth moving the page for.
    this.#add(createHers(message), { follow: Boolean(message.links) });
  }

  addWhisper(text) {
    this.#add(element('p', 'line ghostly', element('span', 'ghostly-label', 'The spirits whisper'), ' ', element('q', '', text)));
  }

  set isTyping(isTyping) {
    this.#lookWhereWeAre();
    this.#typing.hidden = !isTyping;
    this.#typing.querySelector('span').textContent = '';
    if (this.#isAtEnd) this.#goToEnd();
    this.#last = this.#measure();
  }

  /** What she is up to, beside the typing dots, when that takes a while. */
  explainWait(text) {
    this.#typing.querySelector('span').textContent = text;
  }

  clear() {
    this.#log.replaceChildren();
    this.#goToEnd();
  }

  #add(line, { follow = false } = {}) {
    this.#lookWhereWeAre();
    const isReadingAlong = this.#isAtEnd || follow;
    this.#log.append(line);
    if (isReadingAlong) this.#goToEnd();
    else this.#jump.hidden = false;
    this.#last = this.#measure();
  }

  #goToEnd() {
    this.#scroller.scrollTop = this.#scroller.scrollHeight;
    this.#isAtEnd = true;
    this.#jump.hidden = true;
  }

  #measure() {
    const { scrollHeight, scrollTop, clientHeight } = this.#scroller;
    return { size: `${clientHeight} ${scrollHeight}`, top: scrollTop, furthest: scrollHeight - clientHeight };
  }

  #lookWhereWeAre() {
    const now = this.#measure();
    // A new size can move the view by itself, and that is not somebody reading back. But going up
    // when there is no less to scroll through is always somebody's doing.
    const wentUp = now.top < this.#last.top - 1 && now.furthest >= this.#last.furthest;
    if (now.size !== this.#last.size && !wentUp) return;
    this.#last = now;
    this.#isAtEnd = now.furthest - now.top < NEAR_END;
    if (this.#isAtEnd) this.#jump.hidden = true;
  }
}
