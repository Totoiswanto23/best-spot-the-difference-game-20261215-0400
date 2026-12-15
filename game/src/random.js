// mulberry32: tiny deterministic PRNG. Same seed, same stream, every run —
// decor, hint picks and screenshot staging all replay identically.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A decor stream for one scene: re-seeded on every paint so the original and
// the twin get byte-identical decoration; only the named mutations differ.
export function decorRng(sceneIndex) {
  return mulberry32(0x9e3779b9 ^ (sceneIndex * 2654435761));
}
