// Seeded chance for Golden Hour Cup: one tiny generator, mulberry32, so the
// crowd, the grass and the confetti land in the same place on every load and
// every screenshot of the same seed is the same picture.
export function createRandom(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Integer in [min, max] from `rnd`. */
export function pickInt(rnd, min, max) {
  return min + Math.floor(rnd() * (max - min + 1));
}

/** True with probability `p` (0..1), from `rnd`. */
export function chance(rnd, p) {
  return rnd() < p;
}

/** One element of `list`, by `rnd`. */
export function pickOne(rnd, list) {
  return list[Math.floor(rnd() * list.length)];
}

/** Deterministic shuffle copy of `list`, by `rnd`. */
export function shuffled(rnd, list) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rnd() * (i + 1));
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}
