// Persistent player data in localStorage. Migrates coins and unlocks from the old v1 save.
const KEY = "catype_save_v2";
const SCORES = "catype_scores_v2";

const DEFAULTS = {
  coins: 150,
  breed: "orange_tabby",
  keyboard: "default",
  cosmetic: "none",
  unlocked: { breeds: ["orange_tabby"], keyboards: ["default"], cosmetics: ["none"] },
  powerups: { shield: 1, apocalypse: 0, heal: 1, freeze: 1 },
  muted: false,
  endlessDifficulty: "normal",
  bestWave: 0,
  trophies: [], // sprite keys of bosses beaten at least once
};

function fromV1() {
  try {
    const raw = localStorage.getItem("typeacat_state_v1");
    if (!raw) return null;
    const o = JSON.parse(raw);
    const d = structuredClone(DEFAULTS);
    if (typeof o.coins === "number") d.coins = o.coins;
    if (Array.isArray(o.unlockedBreeds)) d.unlocked.breeds = [...new Set(["orange_tabby", ...o.unlockedBreeds])];
    if (Array.isArray(o.unlockedKeyboards)) d.unlocked.keyboards = [...new Set(["default", ...o.unlockedKeyboards])];
    if (Array.isArray(o.unlockedCosmetics)) d.unlocked.cosmetics = [...new Set(["none", ...o.unlockedCosmetics])];
    if (o.currentBreed) d.breed = o.currentBreed;
    if (o.currentKeyboard) d.keyboard = o.currentKeyboard;
    if (o.powerUpInventory && typeof o.powerUpInventory === "object") Object.assign(d.powerups, o.powerUpInventory);
    return d;
  } catch {
    return null;
  }
}

export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const o = JSON.parse(raw);
      return { ...structuredClone(DEFAULTS), ...o, unlocked: { ...DEFAULTS.unlocked, ...o.unlocked }, powerups: { ...DEFAULTS.powerups, ...o.powerups } };
    }
  } catch {}
  return fromV1() || structuredClone(DEFAULTS);
}

export function save(data) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {}
}

export function loadScores() {
  try {
    const raw = localStorage.getItem(SCORES);
    if (raw) return JSON.parse(raw);
    const old = JSON.parse(localStorage.getItem("typeacat_highscores") || "[]");
    return old.map((s) => ({ name: (s.name || "CAT").slice(0, 10), score: s.score | 0, wave: s.wave | 0, wpm: 0, mode: "arcade" }));
  } catch {
    return [];
  }
}

export function qualifies(score) {
  const s = loadScores();
  return score > 0 && (s.length < 10 || score > s[s.length - 1].score);
}

export function addScore(entry) {
  const s = loadScores();
  s.push(entry);
  s.sort((a, b) => b.score - a.score);
  const top = s.slice(0, 10);
  try {
    localStorage.setItem(SCORES, JSON.stringify(top));
  } catch {}
  return top;
}
