// Small UI icons (power-ups, coins, hearts).
import { mirror, validate } from "../gfx.js";

const K = "#1d1428";

export const ICONS = {
  shield: {
    grid: mirror([
      "kkkkkk",
      "kbbbbb",
      "kbhbbb",
      "kbhbbb",
      "kbbbbb",
      "kbbbbb",
      ".kbbbb",
      "..kbbb",
      "...kbb",
      "....kk",
    ]),
    pal: { k: K, b: "#3fa7ff", h: "#b8e2ff" },
  },
  apocalypse: {
    grid: mirror([
      "....k.",
      "..k.ky",
      "..kkyy",
      "...kyo",
      "kkkyoo",
      "kyyoor",
      ".kkyor",
      "..kyoo",
      ".kyykk",
      ".kk.k.",
      "......",
    ]),
    pal: { k: K, y: "#ffe066", o: "#ff9a3d", r: "#e2452b" },
  },
  heal: {
    grid: mirror([
      ".kkk..",
      "kpppkk",
      "kpwppp",
      "kppppp",
      "kppppp",
      ".kpppp",
      "..kppp",
      "...kpp",
      "....kk",
    ]),
    pal: { k: K, p: "#ff6f91", w: "#ffffff" },
  },
  freeze: {
    grid: mirror([
      ".....k",
      "..k.kb",
      "...kbk",
      ".k.kbk",
      "..kkbb",
      "kbbbbb",
      "..kkbb",
      ".k.kbk",
      "...kbk",
      "..k.kb",
      ".....k",
    ]),
    pal: { k: K, b: "#9be7ff" },
  },
  coin: {
    grid: mirror(["..kk", ".kyy", "kyhy", "kyhy", "kyhy", ".kyy", "..kk"]),
    pal: { k: K, y: "#ffd23f", h: "#fff2a8" },
  },
  heart: {
    grid: mirror([".kk.", "kppk", "kpwp", "kppp", ".kpp", "..kp", "...k"]),
    pal: { k: K, p: "#ff4d6d", w: "#ffffff" },
  },
  heartEmpty: {
    grid: mirror([".kk.", "kddk", "kddd", "kddd", ".kdd", "..kd", "...k"]),
    pal: { k: K, d: "#4a3a5e" },
  },
};

for (const [n, i] of Object.entries(ICONS)) validate(`icon ${n}`, i.grid);
