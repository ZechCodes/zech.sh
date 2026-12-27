// A small wrapper around the Cactus WASM module. Used by the browser worker and by the Node scripts.

const EMBEDDING_SIZE = 3072;
const REPLY_CAPACITY = 65536;
const MAX_REASONING_TOKENS = 64;
const MAX_CALL_TOKENS = 96;

// Needle only produces `reasoning` while deciding which tool to call, so it needs some tools to
// consider. Nothing acts on these calls.
const SPIRIT_PROMPT = 'You are Madame Needle, a haunted cactus fortune teller.';
const SPIRIT_TOOLS = [
  ['read_crystal_ball', 'Look into the future for the visitor', 'question'],
  ['summon_spirit', 'Summon a spirit to comfort a sad visitor', 'mood'],
  ['curse_visitor', 'Curse a rude visitor', 'reason'],
  ['draw_card', 'Draw a tarot card about a person, animal or thing', 'subject'],
].map(([name, description, field]) => ({
  name,
  description,
  parameters: { type: 'object', properties: { [field]: { type: 'string' } }, required: [field] },
}));

export class Engine {
  #module;
  #out;
  #floats;
  /** What the model has been told it is for. Changing that takes a few milliseconds. */
  #role = null;

  /** @param {object} module an initialised Cactus module  @param {Uint8Array} weights */
  constructor(module, weights) {
    this.#module = module;
    // The engine reads the weights in place, so this allocation is never freed.
    const pointer = this.#allocate(weights.length);
    module.HEAPU8.set(weights, pointer);
    this.#check(module._cactus_load(pointer, BigInt(weights.length)), 'load');
    this.#out = this.#allocate(REPLY_CAPACITY);
    this.#floats = this.#allocate(EMBEDDING_SIZE * 4);
    this.#play(SPIRIT_PROMPT, JSON.stringify(SPIRIT_TOOLS));
  }

  /** The meaning of a message as a vector. */
  embed(text) {
    // Reading the message twice lets the second pass see all of it. On our own development
    // messages this matched noticeably better than a single pass.
    const count = this.#withStrings([`${text} ${text}`], (input) =>
      this.#module._cactus_embed(input, 0, 0, this.#floats, EMBEDDING_SIZE));
    this.#check(count, 'embed');
    if (count !== EMBEDDING_SIZE) throw new Error(`embed: expected ${EMBEDDING_SIZE} values, got ${count}`);
    return new Float32Array(this.#module.HEAPU8.slice(this.#floats, this.#floats + count * 4).buffer);
  }

  /**
   * Offers Needle one tool, and gives back the arguments it would call it with.
   * @param {string} text exactly what the visitor typed
   * @param {object} tool its name, description and parameters
   * @returns {object | null} null when it would not call it
   */
  fill(text, tool) {
    this.#play('', JSON.stringify([tool]));
    const { function_calls: calls, suppressed_calls: doubtful } = this.#complete(text, MAX_CALL_TOKENS);
    // Calls it was unsure of are often right, and blanks.js checks them all the same.
    return (calls?.[0] ?? doubtful?.[0])?.arguments ?? null;
  }

  /** Needle's own reasoning about a message, exactly as it wrote it, or '' if it gave none. */
  reason(text) {
    this.#play(SPIRIT_PROMPT, JSON.stringify(SPIRIT_TOOLS));
    const { reasoning } = this.#complete(text, MAX_REASONING_TOKENS);
    return typeof reasoning === 'string' ? reasoning.trim() : '';
  }

  #play(prompt, tools) {
    const role = prompt + tools;
    if (role === this.#role) return;
    this.#check(this.#withStrings([prompt, tools], (...pointers) => this.#module._cactus_init(...pointers, 0)), 'init');
    this.#role = role;
  }

  #complete(text, maxTokens) {
    this.#module._cactus_reset();
    const count = this.#withStrings([text], (input) =>
      this.#module._cactus_complete(input, 0, 0, maxTokens, this.#out, REPLY_CAPACITY));
    this.#check(count, 'complete');
    return JSON.parse(this.#readString(this.#out));
  }

  #check(result, step) {
    if (result >= 0) return;
    throw new Error(`${step} failed (${result}): ${this.#readString(this.#module._cactus_last_error())}`);
  }

  #allocate(bytes) {
    const pointer = this.#module._malloc(bytes);
    if (!pointer) throw new Error('out of memory');
    return pointer;
  }

  #withStrings(strings, call) {
    const pointers = strings.map((value) => {
      const bytes = new TextEncoder().encode(`${value}\0`);
      const pointer = this.#allocate(bytes.length);
      this.#module.HEAPU8.set(bytes, pointer);
      return pointer;
    });
    try {
      return call(...pointers);
    } finally {
      pointers.forEach((pointer) => this.#module._free(pointer));
    }
  }

  #readString(pointer) {
    const heap = this.#module.HEAPU8;
    let end = pointer;
    while (heap[end]) end += 1;
    return new TextDecoder().decode(heap.slice(pointer, end));
  }
}
