// Word picking. Rule that keeps targeting unambiguous: no two different words on screen
// may start with the same letter. (Identical words are allowed: that's a same-word group.)
import { TIERS, SHORT } from "./data/words.js";
import { BOSS_WORDS } from "./data/bosswords.js";
import { PHRASES } from "./data/phrases.js";
import { pick } from "./util.js";

const recent = [];
function remember(w) {
  recent.push(w);
  if (recent.length > 60) recent.shift();
}

export function pickFrom(pool, usedLetters, { maxLen = 99 } = {}) {
  for (let i = 0; i < 60; i++) {
    const w = pick(pool);
    if (w.length <= maxLen && !usedLetters.has(w[0]) && !recent.includes(w)) {
      remember(w);
      return w;
    }
  }
  // Fall back to a scan so we never return a clashing first letter if any word is free.
  const free = pool.filter((w) => !usedLetters.has(w[0]) && w.length <= maxLen);
  if (free.length) {
    const w = pick(free);
    remember(w);
    return w;
  }
  return null; // every letter is taken; caller should wait
}

// Tier index for a wave: waves 1-2 easiest, grows every couple of waves.
export function tierForWave(wave) {
  const steps = [2, 4, 7, 10, 14, 18, 23];
  let t = 0;
  while (t < steps.length && wave > steps[t]) t++;
  return t;
}

export function enemyWord(wave, usedLetters, { short = false } = {}) {
  if (short) return pickFrom(SHORT, usedLetters);
  let t = tierForWave(wave);
  // A quarter of words come from one tier easier, so the mix stays readable.
  if (t > 0 && Math.random() < 0.25) t--;
  return pickFrom(TIERS[t], usedLetters);
}

export function bossWord(theme, usedLetters) {
  return pickFrom(BOSS_WORDS[theme], usedLetters) || pickFrom(TIERS[3], usedLetters);
}

export function phrase(usedLetters) {
  return pickFrom(PHRASES, usedLetters);
}

export function shortWord(usedLetters) {
  return pickFrom(SHORT, usedLetters);
}
