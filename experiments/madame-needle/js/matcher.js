// Scores a message against every topic.
//
// Two linear scores are added: one over the centred Needle embedding of the message, and one over
// its words and word pairs. Both were fitted to the examples in data/oracle.js by scripts/train.mjs.

/** The form of a message that the matcher and the model see. */
export function normalise(text) {
  return text.toLowerCase().replace(/['’]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

export function wordFeatures(normalised) {
  const words = normalised.split(' ').filter(Boolean);
  return new Set([...words, ...words.slice(1).map((word, index) => `${words[index]} ${word}`)]);
}

/** Subtracts the mean of the examples and scales to length 1. Raw vectors are all nearly alike. */
export function centre(vector, mean) {
  const centred = Float32Array.from(vector, (value, index) => value - mean[index]);
  return scaleToUnit(centred);
}

export function scaleToUnit(vector) {
  const length = Math.hypot(...vector) || 1;
  return vector.map((value) => value / length);
}

export class Matcher {
  #mean;
  #meaning;
  #vocabulary;
  #words;

  /** @param {object} model the parsed contents of data/matcher.json */
  constructor(model) {
    this.topics = model.topics;
    this.#mean = decodeFloats(model.mean);
    this.#meaning = decodeRows(model.meaning);
    this.#vocabulary = new Map(model.vocabulary.map(([feature, rarity], index) => [feature, { rarity, index }]));
    this.#words = decodeRows(model.words);
  }

  /** @returns {number[]} one score per topic, near 1 for a confident match and near 0 for none */
  score(normalised, embedding) {
    const meaning = centre(embedding, this.#mean);
    const known = [...wordFeatures(normalised)].map((feature) => this.#vocabulary.get(feature)).filter(Boolean);
    const length = Math.hypot(...known.map(({ rarity }) => rarity)) || 1;
    return this.topics.map((_, topic) => {
      const meaningRow = this.#meaning[topic];
      const wordRow = this.#words[topic];
      let score = 0;
      for (let i = 0; i < meaning.length; i += 1) score += meaning[i] * meaningRow.values[i] * meaningRow.scale;
      for (const { rarity, index } of known) score += (rarity / length) * wordRow.values[index] * wordRow.scale;
      return score;
    });
  }
}

const toBytes = (base64) => Uint8Array.from(atob(base64), (character) => character.charCodeAt(0));
const decodeFloats = (base64) => new Float32Array(toBytes(base64).buffer);
const decodeRows = (rows) =>
  rows.map(({ scale, values }) => ({ scale, values: new Int8Array(toBytes(values).buffer) }));
