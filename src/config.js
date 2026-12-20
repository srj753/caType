// Global tuning knobs. Everything gameplay-related that you might want to tweak lives here.
export const W = 900;
export const H = 700;
export const SCALE = 3; // pixel size for most sprites

// Where the cat sits.
export const CAT_X = W / 2;
export const CAT_Y = 405;
export const CAT_RADIUS = 70; // enemies that get this close hit you

export const PLAYER = {
  maxHp: 100,
  missDamage: 2, // wrong key
};

export const WAVES = {
  bossEvery: 4,
  baseCount: 8,
  countPerWave: 2,
  maxCount: 32,
  baseInterval: 1750, // ms between spawns on wave 1
  intervalPerWave: 75,
  minInterval: 520,
  baseSpeed: 38, // px per second on wave 1
  speedPerWave: 0.045, // +4.5% per wave
  maxSpeedMult: 2.4,
  groupChance: 0.12, // chance a spawn is a same-word group (2-4 enemies, one word kills all)
  pairChance: 0.15, // from wave 4: chance two enemies spawn at once
  dropChance: 0.04, // chance a killed enemy drops a power-up
};

export const POWERUPS = {
  shield: { name: "Shield", key: "1", cost: 50, desc: "Blocks 40 damage for 15s" },
  apocalypse: { name: "Apocalypse", key: "2", cost: 100, desc: "Wipes every enemy on screen" },
  heal: { name: "Heal", key: "3", cost: 30, desc: "Restores 30 HP" },
  freeze: { name: "Freeze", key: "4", cost: 40, desc: "Freezes enemies 6s. Type them, they all shatter at once" },
};
export const POWERUP_ORDER = ["shield", "apocalypse", "heal", "freeze"];

export const COLORS = {
  ink: "#1a1226",
  text: "#ffffff",
  typed: "#7cf29a",
  gold: "#ffd23f",
  cyan: "#7be0ff",
  red: "#ff4d6d",
  pink: "#ff7eb6",
  purple: "#b48cff",
  dim: "#8f84a8",
};
