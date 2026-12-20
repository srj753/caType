// Regular enemies. Each has 2 animation frames and its own palette.
// Shared keys: k outline, w white/shine, r red eye.
import { mirror, patch, validate } from "../gfx.js";

const K = "#1d1428";

// ---- Mouse (basic) : faces right ----
const MOUSE_BASE = [
  "...........kkk......",
  "..........kpppk.....",
  "......kk.kpptppk....",
  ".....kssk.kpptppk...",
  "....kkskkkkpppppkk..",
  "...khhhggggggggggk..",
  "..khhggggggggggwkgk.",
  "..kgggggggggggggggpk",
  ".kgggggggggggggggkk.",
  ".kssgggggggggggkk...",
  "tkksssggggggsssk....",
  "t..kkksssssssk......",
];
const MOUSE = [
  MOUSE_BASE.concat([".t..kpk..kpk.kpk....", "..tt................"]),
  MOUSE_BASE.concat([".t...kpk.kpk..kpk...", "..tt................"]),
];
const MOUSE_PAL = { k: K, g: "#a9a3b8", s: "#7d778f", h: "#d4cfe0", p: "#f39cb0", t: "#d06f8a", w: "#ffffff" };
const RAT_PAL = { k: K, g: "#7a6a5c", s: "#55483d", h: "#9c8b7a", p: "#e0909e", t: "#b06a78", w: "#ff5a5a" };
const SHADOW_PAL = { k: "#0b0712", g: "#3a2c52", s: "#271c3a", h: "#54427a", p: "#8a5cc8", t: "#6a40a0", w: "#e14cff" };

// ---- Bat (fast, zigzags) : symmetric ----
const BAT_UP = mirror([
  "k........",
  "kk.....k.",
  "kdk....kk",
  "kddk..kgg",
  "kdddkkgrg",
  "kddddkggg",
  "kdkddkggg",
  ".k.kdkkgg",
  "....k..kk",
]);
const BAT_DOWN = mirror([
  ".........",
  ".......k.",
  ".......kk",
  "......kgg",
  ".kkkkkgrg",
  "kddddkggg",
  "kddddkggg",
  "kdddkkkgg",
  "kdkdk..kk",
  ".k.k.....",
]);
// Pad the up frame to the same height.
const BAT = [BAT_UP.concat([".".repeat(18)]), BAT_DOWN];
const BAT_PAL = { k: K, d: "#5b3f86", g: "#7a5cad", r: "#ff5a7a" };

// ---- Ghost (phases in and out) : symmetric ----
const GHOST_TOP = mirror([
  "....kkk",
  "..kkhww",
  ".khwwww",
  ".khwwww",
  "khwkkww",
  "kwwkkww",
  "kwwwwww",
  "kwwwwwk",
  "kwwwwww",
  "kwwwwww",
  "kswwwww",
]);
const GHOST = [
  GHOST_TOP.concat(mirror(["kssswks", "kk.kk.k"])),
  GHOST_TOP.concat(mirror(["ksswwsw", ".kk.kkk"])),
];
const GHOST_PAL = { k: K, w: "#eae6ff", h: "#ffffff", s: "#b7aee0" };

// ---- Fire spirit (burns nearby enemies when killed) ----
const FIRE = [
  mirror([
    "......k",
    ".....ky",
    "..k..ky",
    ".kyk.ko",
    ".kyokoo",
    "kyooooo",
    "koookko",
    "koooowk",
    "kroookk",
    "krroooo",
    ".krrooo",
    "..krrrr",
    "...kkkk",
  ]),
  mirror([
    ".....k.",
    "..k..ky",
    ".kyk.ky",
    ".kyokyo",
    "kyookoo",
    "kyooooo",
    "koookko",
    "koooowk",
    "kroookk",
    "krroooo",
    ".krrooo",
    "..krrrr",
    "...kkkk",
  ]),
];
const FIRE_PAL = { k: K, y: "#ffe066", o: "#ff9a3d", r: "#e2452b", w: "#ffffff" };

// ---- Ice crystal (freezes everything when killed) ----
const ICE_A = mirror([
  "......k",
  ".....kh",
  "....khh",
  "...khhb",
  "..khhbb",
  ".khbbbb",
  "khbbkkb",
  "khbbkwb",
  ".kbbbbb",
  "..kbbbb",
  "...kbbd",
  "....kdd",
  ".....kd",
  "......k",
]);
const ICE = [ICE_A, patch(ICE_A, 2, 2, ["  h"])];
const ICE_PAL = { k: K, h: "#ffffff", b: "#9be7ff", d: "#4bb4e6", w: "#ffffff" };

// ---- Bomb (blows up nearby enemies when killed) ----
const BOMB_BODY = mirror([
  "....kkk",
  "..kkggg",
  ".kgghgg",
  ".kghggg",
  "kgggggg",
  "kggrkgg",
  "kgggkgg",
  "kgggggg",
  ".kggggg",
  ".kggggg",
  "..kkggg",
  "....kkk",
]);
const BOMB = [
  ["..........y.....", ".........yo.....", ".........f......", "........ff......"].concat(BOMB_BODY.map((r) => "." + r + ".")).map((r) => r.slice(0, 16)),
  ["........o.y.....", ".........y......", ".........f......", "........ff......"].concat(BOMB_BODY.map((r) => "." + r + ".")).map((r) => r.slice(0, 16)),
];
const BOMB_PAL = { k: K, f: "#b08a5a", g: "#3d3650", h: "#6e6687", r: "#ff5a5a", y: "#ffe066", o: "#ff9a3d" };

// ---- Heart sprite (heals you when killed) ----
const HEART_BODY = mirror([
  ".kkk...",
  "kpppk.k",
  "kpwppkp",
  "kpppppp",
  "kpppkpp",
  "kpppkpp",
  ".kppppp",
  "..kpppp",
  "...kppp",
  "....kpp",
  ".....kk",
]);
const HEART = [
  HEART_BODY,
  ["." + HEART_BODY[0].slice(1, 13) + "."].concat(HEART_BODY.slice(1)),
];
const HEART_PAL = { k: K, p: "#ff6f91", w: "#ffffff" };

// ---- Beetle (armored: first word cracks the shell, second kills) : top-down ----
const BEETLE = [
  mirror([
    ".k.....",
    "..k..kk",
    "...kkhh",
    "k..khhh",
    ".kkkkkk",
    "..ksssm",
    "kkswssm",
    "..kwssm",
    ".kksssm",
    "k.ksssm",
    "..ksssm",
    "...kssm",
    "....kkk",
  ]),
  mirror([
    ".k.....",
    "..k..kk",
    "k..kkhh",
    ".k.khhh",
    "..kkkkk",
    "k.ksssm",
    ".kswssm",
    "..kwssm",
    "kkksssm",
    "..ksssm",
    ".kksssm",
    "...kssm",
    "....kkk",
  ]),
];
const BEETLE_PAL = { k: K, h: "#24382c", s: "#3fa86b", w: "#9ef0b8", m: "#1f5c3a" };
const BEETLE_CRACKED_PAL = { k: K, h: "#24382c", s: "#b07a52", w: "#e0b088", m: "#6a4028" };

// ---- Dust bunny (Vacuum minion) ----
const DUST = [
  mirror([
    "...k.k.",
    "..kgkgk",
    ".kgggggg".slice(0, 7),
    "kgggggg",
    "kggggkg",
    "kggggkg",
    "kgggggg",
    ".kggggg",
    "..kkkkk",
  ]),
  mirror([
    "..k.k..",
    "..kgkgk",
    ".kggggg",
    "kgggggg",
    "kggggkg",
    "kggggkg",
    "kgggggg",
    ".kggggg",
    "..kkkkk",
  ]),
];
const DUST_PAL = { k: K, g: "#bdb6c9" };

export const ENEMY_SPRITES = {
  mouse: { frames: MOUSE, pal: MOUSE_PAL, faces: true },
  rat: { frames: MOUSE, pal: RAT_PAL, faces: true },
  shadow: { frames: MOUSE, pal: SHADOW_PAL, faces: true },
  bat: { frames: BAT, pal: BAT_PAL },
  ghost: { frames: GHOST, pal: GHOST_PAL },
  fire: { frames: FIRE, pal: FIRE_PAL },
  ice: { frames: ICE, pal: ICE_PAL },
  bomb: { frames: BOMB, pal: BOMB_PAL },
  heal: { frames: HEART, pal: HEART_PAL },
  dust: { frames: DUST, pal: DUST_PAL },
  beetle: { frames: BEETLE, pal: BEETLE_PAL, cracked: BEETLE_CRACKED_PAL },
};

for (const [name, s] of Object.entries(ENEMY_SPRITES)) s.frames.forEach((f, i) => validate(`${name}[${i}]`, f));
