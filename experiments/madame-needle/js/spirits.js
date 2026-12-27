// The page's side of the inference worker.
import { LoadError } from './weights.js';

const TIME_LIMITS = { embed: 30_000, fill: 45_000, whisper: 45_000 };

export class Spirits {
  #createWorker;
  #worker = null;
  #loading = null;
  #waiting = new Map();
  #nextId = 1;
  #onProgress = () => {};

  constructor(createWorker = () => new Worker(new URL('./worker.js', import.meta.url))) {
    this.#createWorker = createWorker;
  }

  /** Starts the engine. Safe to call again: it resumes a load in progress, or retries a failed one. */
  load(onProgress = this.#onProgress) {
    this.#onProgress = onProgress;
    this.#loading ??= this.#start();
    return this.#loading;
  }

  /** What the message means, as a vector. */
  async embed(text) {
    await this.load();
    return this.#ask('embed', text);
  }

  /** The arguments Needle would call a tool with, for this message, or null if it would not. */
  async fill(text, tool) {
    await this.load();
    return this.#ask('fill', { text, tool });
  }

  /** Needle's own reasoning about the message, or '' if it had none. */
  async whisper(text) {
    await this.load();
    return this.#ask('whisper', text);
  }

  #start() {
    if (typeof WebAssembly !== 'object') return Promise.reject(new LoadError('unsupported', 'no WebAssembly'));
    try {
      this.#worker = this.#createWorker();
    } catch (error) {
      return Promise.reject(new LoadError('unsupported', error));
    }
    this.#worker.onmessage = ({ data }) => this.#receive(data);
    this.#worker.onerror = (event) => {
      event.preventDefault?.();
      this.#fail(new LoadError('engine', event.message ?? 'the worker failed to start'));
    };
    return this.#ask('load');
  }

  #receive({ id, value, error, progress }) {
    if (progress) return this.#onProgress(...progress);
    if (error) return this.#fail(new LoadError(error.code, error.message));
    const job = this.#waiting.get(id);
    this.#waiting.delete(id);
    clearTimeout(job?.timer);
    return job?.resolve(value);
  }

  #ask(job, input) {
    return new Promise((resolve, reject) => {
      const id = this.#nextId;
      this.#nextId += 1;
      const limit = TIME_LIMITS[job];
      const timer = limit && setTimeout(() => this.#fail(new LoadError('engine', `${job} took too long`)), limit);
      this.#waiting.set(id, { resolve, reject, timer });
      this.#worker.postMessage({ id, job, input });
    });
  }

  /** An engine that has failed once cannot be trusted, so the next call starts a new one. */
  #fail(error) {
    this.#worker?.terminate();
    this.#worker = null;
    this.#loading = null;
    const jobs = [...this.#waiting.values()];
    this.#waiting.clear();
    for (const { reject, timer } of jobs) {
      clearTimeout(timer);
      reject(error);
    }
  }
}
