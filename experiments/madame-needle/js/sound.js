// Small synthesised noises. Silent until the visitor turns them on.

export class Sound {
  #context = null;
  #on = false;

  get isOn() {
    return this.#on;
  }

  toggle() {
    this.#on = !this.#on;
    if (this.#on) {
      this.#context ??= new AudioContext();
      this.#context.resume();
      this.coin();
    } else {
      this.#context.suspend();
    }
    return this.#on;
  }

  coin() {
    this.#tone(1850, 0, 0.09, 'triangle', 0.12);
    this.#tone(2480, 0.07, 0.3, 'triangle', 0.1);
    this.#tone(190, 0.26, 0.09, 'square', 0.05);
  }

  print() {
    for (let line = 0; line < 9; line += 1) this.#noise(line * 0.075, 0.045, 2600, 0.12);
  }

  mutter() {
    [170, 205, 150].forEach((frequency, i) => this.#tone(frequency, i * 0.09, 0.08, 'triangle', 0.07, frequency * 0.85));
  }

  whisper() {
    this.#noise(0, 1.6, 900, 0.05);
    this.#noise(0.4, 1.4, 1700, 0.035);
  }

  poke() {
    this.#tone(520, 0, 0.16, 'sawtooth', 0.05, 180);
  }

  #tone(frequency, delay, duration, type, volume, slideTo = frequency) {
    if (!this.#on) return;
    const start = this.#context.currentTime + delay;
    const oscillator = this.#context.createOscillator();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    oscillator.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
    this.#playThrough(oscillator, start, duration, volume);
  }

  #noise(delay, duration, frequency, volume) {
    if (!this.#on) return;
    const start = this.#context.currentTime + delay;
    const buffer = this.#context.createBuffer(1, Math.ceil(this.#context.sampleRate * duration), this.#context.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i += 1) samples[i] = Math.random() * 2 - 1;
    const source = this.#context.createBufferSource();
    source.buffer = buffer;
    const filter = this.#context.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = frequency;
    source.connect(filter);
    this.#playThrough(source, start, duration, volume, filter);
  }

  #playThrough(source, start, duration, volume, last = source) {
    const gain = this.#context.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + Math.min(0.01, duration / 4));
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    last.connect(gain).connect(this.#context.destination);
    source.start(start);
    source.stop(start + duration);
  }
}
