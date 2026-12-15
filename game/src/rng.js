// Seeded pseudo-random numbers: the same seed always builds the same round,
// so a hunt is reproducible and the screenshot scenes are stable.
export function makeRng(seed) {
  let state = (seed >>> 0) || 1;
  // xorshift32
  const next = () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 4294967296;
  };
  return {
    next,
    /** Float in [min, max). */
    range(min, max) {
      return min + next() * (max - min);
    },
    /** Integer in [min, max], both ends included. */
    int(min, max) {
      return min + Math.floor(next() * (max - min + 1));
    },
    /** One element of `list`. */
    pick(list) {
      return list[Math.floor(next() * list.length)];
    },
    /** A shuffled copy of `list` (the original is left alone). */
    shuffled(list) {
      const copy = list.slice();
      for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = Math.floor(next() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    },
    /** True with probability `p`. */
    chance(p) {
      return next() < p;
    },
  };
}

/** A stable 32-bit hash of a string, for turning level names into seeds. */
export function hashSeed(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
