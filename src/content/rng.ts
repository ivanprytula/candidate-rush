/** Small seeded PRNG helpers so runs are varied and testable. */

/** mulberry32: fast, decent-quality 32-bit seeded PRNG returning [0, 1). */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomSeed(): number {
  return (Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0;
}

export function pickOne<T>(rng: () => number, items: readonly T[]): T {
  if (items.length === 0) throw new Error('pickOne called with an empty array');
  return items[Math.floor(rng() * items.length)];
}

/** Weighted pick. Weights must be non-negative and sum to more than zero. */
export function pickWeighted<T>(
  rng: () => number,
  items: readonly T[],
  weightOf: (item: T) => number,
): T {
  if (items.length === 0) throw new Error('pickWeighted called with an empty array');
  let total = 0;
  for (const item of items) total += weightOf(item);
  if (total <= 0) return items[0];
  let roll = rng() * total;
  for (const item of items) {
    roll -= weightOf(item);
    if (roll < 0) return item;
  }
  return items[items.length - 1];
}
