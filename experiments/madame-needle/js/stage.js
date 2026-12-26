// Lights, eyes and nerves. Moods are a data attribute, and the CSS decides how each one looks.

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const between = (low, high) => low + Math.random() * (high - low);

export class Stage {
  #cabinet;
  #whisper;
  #bulbs;
  #pupils;
  #moodTimer;

  constructor(cabinet) {
    this.#cabinet = cabinet;
    this.#whisper = cabinet.querySelector('#whisper');
    this.#pupils = cabinet.querySelectorAll('.pupil');
    this.#bulbs = [...cabinet.querySelectorAll('.bulbs')].map((row) => {
      const bulbs = Array.from({ length: Number(row.dataset.bulbs) }, () => document.createElement('i'));
      row.append(...bulbs);
      return bulbs;
    });
    // Two tired bulbs never quite hold.
    this.#bulbs[0].at(4).classList.add('faulty');
    this.#bulbs[1].at(-7).classList.add('faulty');
    addEventListener('pointermove', (event) => this.#lookAt(event.clientX, event.clientY), { passive: true });
    this.#fidget();
  }

  get mood() {
    return this.#cabinet.dataset.mood;
  }

  /** Changes the mood, optionally settling into another one after a while. */
  setMood(mood, { then, after } = {}) {
    clearTimeout(this.#moodTimer);
    this.#cabinet.dataset.mood = mood;
    if (then) this.#moodTimer = setTimeout(() => this.setMood(then), after);
  }

  /** Lights the bulbs and the window in step with the download. */
  warm(fraction) {
    this.#cabinet.style.setProperty('--warmth', fraction.toFixed(3));
    for (const row of this.#bulbs) {
      row.forEach((bulb, index) => bulb.classList.toggle('lit', (index + 1) / row.length <= fraction));
    }
  }

  dropCoin() {
    this.#play(this.#cabinet.querySelector('#insert'), 'taking', 450);
  }

  twitch() {
    this.#play(this.#cabinet.querySelector('#madame'), 'twitch', 500);
  }

  whisper(text) {
    this.hush();
    if (!text) return;
    this.#whisper.textContent = text;
    void this.#whisper.offsetWidth; // restarts the drifting animation
    this.#whisper.classList.add('drifting');
  }

  hush() {
    this.#whisper.classList.remove('drifting');
    this.#whisper.textContent = '';
  }

  #play(node, className, duration) {
    if (reducedMotion.matches) return;
    node.classList.remove(className);
    void node.getBoundingClientRect();
    node.classList.add(className);
    setTimeout(() => node.classList.remove(className), duration);
  }

  #fidget() {
    setTimeout(() => {
      if (this.mood === 'awake') this.twitch();
      this.#fidget();
    }, between(5000, 12000));
  }

  #lookAt(x, y) {
    if (reducedMotion.matches || !['awake', 'speaking'].includes(this.mood)) return;
    const face = this.#cabinet.querySelector('.face').getBoundingClientRect();
    const dx = x - (face.left + face.width / 2);
    const dy = y - (face.top + face.height / 2);
    const distance = Math.hypot(dx, dy) || 1;
    const reach = Math.min(1, distance / 200);
    for (const pupil of this.#pupils) {
      pupil.style.transform = `translate(${(dx / distance) * reach * 11}px, ${(dy / distance) * reach * 6}px)`;
    }
  }
}
