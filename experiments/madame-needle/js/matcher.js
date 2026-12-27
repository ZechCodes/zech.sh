// Turns Needle's embedding of a message into scores: for the ways an answer can go at a node of the
// tree, for the subject of a message, for the kind of fact it mentions, and for whether they are leaving.
//
// Nothing here looks at words. Every score is a linear function of the embedding, fitted to the
// example messages in data/ by scripts/train.mjs.

/** The form of a message that the model sees. */
export function normalise(text) {
  return text.toLowerCase().replace(/['’]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

export function scaleToUnit(vector) {
  const length = Math.hypot(...vector) || 1;
  return vector.map((value) => value / length);
}

export class Matcher {
  #mean;
  #axes;
  #nodes;
  #subjects;
  #mentions;
  #goodbyes;

  /** @param {object} model the parsed contents of data/matcher.json */
  constructor(model) {
    this.#mean = decodeFloats(model.mean);
    this.#axes = decodeRows(model.axes);
    this.#subjects = decodeScorer(model.subjects);
    this.#mentions = decodeScorer(model.mentions);
    this.#goodbyes = decodeScorer(model.goodbyes);
    this.#nodes = new Map(Object.entries(model.nodes).map(([id, scorer]) => [id, decodeScorer(scorer)]));
  }

  /**
   * Scores a message in every way she may need.
   * @param {Float32Array} embedding
   * @param {string | null} nodeId the question she is waiting on
   * @returns {{answer: object | null, subjects: object, mentions: object, leaving: number}} label to
   *   score, near 1 for a confident match and near 0 for none
   */
  score(embedding, nodeId = null) {
    const point = this.#place(embedding);
    return {
      answer: nodeId ? applyScorer(this.#nodes.get(nodeId), point) : null,
      subjects: applyScorer(this.#subjects, point),
      mentions: applyScorer(this.#mentions, point),
      leaving: applyScorer(this.#goodbyes, point).leaving,
    };
  }

  /** Raw embeddings are all nearly alike, so what counts is how one differs from the average. */
  #place(embedding) {
    const centred = scaleToUnit(Float64Array.from(embedding, (value, index) => value - this.#mean[index]));
    return scaleToUnit(Float64Array.from(this.#axes, (axis) => multiply(axis, centred)));
  }
}

function applyScorer({ labels, rows }, point) {
  const input = Float64Array.of(...point, 1);
  return Object.fromEntries(labels.map((label, index) => [label, multiply(rows[index], input)]));
}

function multiply({ scale, values }, vector) {
  let sum = 0;
  for (let i = 0; i < values.length; i += 1) sum += values[i] * vector[i];
  return sum * scale;
}

const toBytes = (base64) => Uint8Array.from(atob(base64), (character) => character.charCodeAt(0));
const decodeFloats = (base64) => new Float32Array(toBytes(base64).buffer);
const decodeRows = (rows) =>
  rows.map(({ scale, values }) => ({ scale, values: new Int8Array(toBytes(values).buffer) }));
const decodeScorer = ({ labels, rows }) => ({ labels, rows: decodeRows(rows) });
