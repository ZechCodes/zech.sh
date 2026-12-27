// Runs Needle off the main thread, so the cabinet keeps moving while she thinks.
//
// This is a classic worker because the vendored engine only defines a global. In: {id, job, input}.
// Out: {id, value} or {id, error}, plus {progress: [loaded, total]} during the `load` job.
/* global createCactus */
importScripts('../vendor/cactus/cactus.js');

let engine;

const jobs = {
  async load() {
    const { loadWeights, LoadError } = await import('./weights.js');
    const { Engine } = await import('./engine.js');
    // Start the engine first. If this browser cannot run it, there is no point downloading weights.
    let cactus;
    try {
      const response = await fetch('../vendor/cactus/cactus.wasm');
      if (!response.ok) throw new LoadError('download', `HTTP ${response.status}`);
      const wasmBinary = await response.arrayBuffer().catch((error) => { throw new LoadError('download', error); });
      cactus = await createCactus({ wasmBinary });
    } catch (error) {
      if (error instanceof LoadError) throw error;
      throw new LoadError(error instanceof TypeError ? 'download' : 'unsupported', error);
    }
    const weights = await loadWeights((...progress) => postMessage({ progress }));
    engine = new Engine(cactus, weights);
  },
  embed: (text) => engine.embed(text),
  fill: ({ text, tool }) => engine.fill(text, tool),
  whisper: (text) => engine.reason(text),
};

// One job at a time, in order.
let queue = Promise.resolve();
onmessage = ({ data: { id, job, input } }) => {
  queue = queue.then(async () => {
    try {
      postMessage({ id, value: await jobs[job](input) });
    } catch (error) {
      postMessage({ id, error: { code: error.code ?? 'engine', message: String(error.message ?? error) } });
    }
  });
};
