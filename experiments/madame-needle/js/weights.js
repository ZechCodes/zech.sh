// Downloads the model weights, checks them, and keeps them in this browser for next time.
import { WEIGHTS } from './model-files.js';

const CACHE_PREFIX = 'madame-needle-';
const CACHE_NAME = CACHE_PREFIX + WEIGHTS.sha256.slice(0, 16);
const STALL_MS = 30_000;

/** An error whose `code` tells the page which message to show. */
export class LoadError extends Error {
  constructor(code, cause) {
    super(`${code}: ${cause?.message ?? cause ?? ''}`);
    this.code = code;
  }
}

/** The browser refuses storage in some private windows and on plain http. Then there is no cache. */
async function openCache() {
  try {
    return await globalThis.caches?.open(CACHE_NAME);
  } catch {
    return undefined;
  }
}

export async function areWeightsCached() {
  const cache = await openCache();
  return Boolean(await cache?.match(WEIGHTS.url));
}

/**
 * @param {(loaded: number, total: number) => void} onProgress called with real byte counts
 * @returns {Promise<Uint8Array>}
 */
export async function loadWeights(onProgress, { file = WEIGHTS, stallMs = STALL_MS } = {}) {
  const cache = await openCache();
  const kept = await cache?.match(file.url);
  if (kept) {
    const bytes = new Uint8Array(await kept.arrayBuffer());
    if (await isIntact(bytes, file)) {
      onProgress(file.bytes, file.bytes);
      return bytes;
    }
    await cache.delete(file.url);
  }

  const bytes = await download(file, onProgress, stallMs);
  if (!(await isIntact(bytes, file))) throw new LoadError('damaged', 'checksum mismatch');
  await keep(cache, file, bytes);
  return bytes;
}

async function download(file, onProgress, stallMs) {
  const controller = new AbortController();
  let timer;
  const expectBytesSoon = () => {
    clearTimeout(timer);
    timer = setTimeout(() => controller.abort(new Error('the download stalled')), stallMs);
  };
  try {
    expectBytesSoon();
    const response = await fetch(file.url, {
      signal: controller.signal, credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store',
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const bytes = new Uint8Array(file.bytes);
    let loaded = 0;
    onProgress(0, file.bytes);
    const reader = response.body.getReader();
    for (let part = await reader.read(); !part.done; part = await reader.read()) {
      if (loaded + part.value.length > file.bytes) throw new LoadError('damaged', 'too many bytes');
      bytes.set(part.value, loaded);
      loaded += part.value.length;
      onProgress(loaded, file.bytes);
      expectBytesSoon();
    }
    if (loaded !== file.bytes) throw new Error(`only ${loaded} of ${file.bytes} bytes arrived`);
    return bytes;
  } catch (error) {
    controller.abort();
    throw error instanceof LoadError ? error : new LoadError('download', error);
  } finally {
    clearTimeout(timer);
  }
}

async function isIntact(bytes, file) {
  if (bytes.length !== file.bytes) return false;
  // Browsers only offer this on https and localhost. Elsewhere the size check has to do.
  if (!globalThis.crypto?.subtle) return true;
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  return Array.from(digest, (byte) => byte.toString(16).padStart(2, '0')).join('') === file.sha256;
}

/** Keeping a copy is a convenience, so a full disk must not stop the show. */
async function keep(cache, file, bytes) {
  if (!cache) return;
  try {
    await cache.put(file.url, new Response(bytes));
    const stale = (await caches.keys()).filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME);
    await Promise.all(stale.map((name) => caches.delete(name)));
  } catch (error) {
    console.warn('The model could not be kept for next time.', error);
  }
}
