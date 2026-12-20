// Boss sprites. Mostly symmetric, built from left halves.
import { mirror, patch, validate } from "../gfx.js";
import { CAT_BODY } from "./cat.js";

const K = "#1d1428";

// ---- 1. RAT KING ----
const RAT_KING = mirror([
  "..........k....k",
  ".........kyk..ky",
  ".........kyyk.ky",
  ".kkkk....kyyyyyy",
  "kppppk...koooooo",
  "kppppk..kkkkkkkk",
  "kpppppkkgggggggg",
  "kppppkgggggggggg",
  ".kpppkgggggggggg",
  "..kkkgggggggggggg".slice(0, 16),
  "....kgggkkkggggg",
  "....kggkrrwkgggg",
  "....kggkrrrkgggg",
  "....kgggkkkggggg",
  "...ksggggggggggg",
  "...ksgggggggggkk",
  "...ksggggggggkpp",
  "...kssgggggggkkw",
  "....kssggggggggw",
  ".....kkssssssskk",
  "....kmmmmkssssss",
  "...kmmmmmmkggggg",
  "..kmmmmmmmkggggg",
  "..kmmmmmmkgggggg",
  ".kmmmmmmmkgggggg",
  ".kmmmmmmnkgggggg",
  "kmmmmmmnnkgggggg",
  "kmmmmmnnnkkggggg",
  "kkkkkkkkkkpppkkk",
]);
const RAT_KING_PAL = {
  k: K, g: "#7a6a5c", s: "#55483d", p: "#e0909e", r: "#ff4d4d", w: "#fff6e0",
  y: "#ffd23f", o: "#d19a1e", m: "#8a3fc8", n: "#5e2590",
};

// ---- 2. SHADOW TYPER : hooded shadow cat ----
const SHADOW_TYPER = mirror([
  "...k.........",
  "...kk........",
  "...kdk.......",
  "..kddk.......",
  "..kdddkkkkkkk",
  "..kdddddddddd",
  ".kddddddddddd",
  ".kddkkkkkkkkk",
  ".kdkbbbbbbbbb",
  "kddkbbbbbbbbb",
  "kddkbbbeebbbb",
  "kddkbbbeebbbb",
  "kddkbbbbbbbbb",
  "kdddkbbbbbbbb",
  "kddddkkkkkkkk",
  "kdddddddddddd",
  "kdmdddddddddd",
  "kdmdddddddddd",
  "kdmddddddkddd",
  "kdmdddddkhhdd",
  "kdddddddkhhdd",
  "kddddddddkddd",
  "kdddddddddddd",
  "kdmdddddddddd",
  "kdkddkdddkddd",
  ".k.kk.kkk.kkk",
]);
const SHADOW_TYPER_PAL = { k: "#0b0712", d: "#3a2c52", m: "#54427a", b: "#07040c", e: "#e14cff", h: "#c9b8e8" };

// ---- 3. THE VACUUM ----
const VACUUM = mirror([
  "........kkkkk",
  "........kgggg",
  "........kkkkk",
  "...........kg",
  "...........kg",
  "...........kg",
  "....kkkkkkkkk",
  "...kbbbbbbbbb",
  "..kbhbbbbbbbb",
  "..kbhbbbbbbbb",
  "..kbhbbbbbbbb",
  "..kbbbbbbbbbb",
  "..kbbbbbbbbbb",
  "..kbbbbbbbbbb",
  "...kbbbbbbbbb",
  "..kkkkkkkkkkk",
  ".kmmmmmmmmmmm",
  "kmmmmmmmmmmmm",
  "kmmkkkmmmmmmm",
  "kmmmmkkmmmmmm",
  "kmmmmwkmmmmmm",
  "kmmmmmmmmmmmm",
  "kmmkkkkkkkkkk",
  "kmkrrrrrrrrrr",
  "kmkrwrrwrrwrr",
  "kkkkkkkkkkkkk",
  ".kwwk........",
  "..kk.........",
]);
const VACUUM_PAL = { k: K, b: "#d24a5c", h: "#ff8a96", g: "#8f88a3", m: "#c9c3d6", w: "#ffffff", r: "#5a1424" };

// ---- 4. SPELL WEAVER : owl wizard ----
let WEAVER = mirror([
  "..............k",
  ".............kh",
  ".............kh",
  "............khh",
  "............khy",
  "...........khhh",
  "...........khhh",
  "..........khhhh",
  ".........khhyhh",
  "........khhhhhh",
  "....kkkkkkkkkkk",
  "...khhhhhhhhhhh",
  "....kkkkkkkkkkk",
  ".....kfffffffff",
  "....kffkkkkffff",
  "....kfkwwwwkfff",
  "....kfkwwkkkfff",
  "....kfkwwkkkffo",
  "....kffkkkkfffo",
  ".....kfffffffkk",
  ".....krrrrrrrrr",
  "....krrrrrrrrrr",
  "....krryrrrrrrr",
  "...krrrrrrrrrrr",
  "...krrrrrrryrrr",
  "..krrrrrrrrrrrr",
  "..krryrrrrrrrrr",
  "..kkkkkkkkkkkkk",
]);
// Staff on the right side.
WEAVER = patch(WEAVER, 25, 10, ["kk", "ka", "kk", "tk", "tk", "tk", "tk", "tk", "tk", "tk", "tk", "tk", "tk", "tk", "tk", "tk", "tk", "kk"]);
WEAVER = patch(WEAVER, 24, 9, ["kaak", "kaak"]);
const WEAVER_PAL = { k: K, h: "#6a3fc8", y: "#ffd23f", f: "#9a6b45", w: "#fff6e0", o: "#ff9a3d", r: "#2a5fd8", t: "#7a4a28", a: "#7be0ff" };

// ---- 5. THE DOG : bulldog ----
const DOG = mirror([
  ".kkk...........",
  "kdddk..........",
  "kddddkkkkkkkkkk",
  "kdddkgggggggggg",
  "kddkggggggggggg",
  ".kkgggggggggggg",
  "..kggkkkggggggg",
  "..kggggkkgggggg",
  "..kggggwkgggggg",
  "..kggggkkgggggg",
  "..kgggggggggwww",
  "..kgggggggwwwww",
  ".kggggggwwwwwkk",
  ".kggggggwwwwwkk",
  ".kggggwwwwwwwwk",
  ".kggggwwkkkkkkk",
  ".kgggggkwkrrrrr",
  "..kggggkkkrrrrr",
  "...kkgggkkkkkkk",
  "....kcccccccccc",
  "....kcsccscccsc",
  "...kggggggggggg",
  "..kgggggggggggg",
  "..kggggggggwwww",
  "..kgggkkkgggwww",
  "..kkkkk...kkkkk",
]);
const DOG_PAL = { k: K, g: "#c98a4b", d: "#7a4a28", w: "#f3ddb8", c: "#d6334b", s: "#e6e6f0", r: "#8a2335" };

// ---- 6. WORD DEMON ----
const DEMON = mirror([
  "..k.............",
  "..kk............",
  "..kyk...........",
  "...kyk..........",
  "...kyyk.........",
  "....kyykkkkkkkkk",
  "....kkrrrrrrrrrr",
  "....krrrrrrrrrrr",
  "mk.krrrrrrrrrrrr",
  "mmkkrrkkkrrrrrrr",
  "mmmkrrrkyykrrrrr",
  "mmmkrrrrkkrrrrrr",
  "mmmkrrrrrrrrrrrr",
  "mmnkrrrrrrrrrrrr",
  "mnnkrrrrkkkkkkkk",
  "mnk.krrkwwdddddd",
  "nk...krkwkdddddd",
  "k.....kkkkkkkkkk",
  "....kssssssssss s".replace(" s", "s").slice(0, 16),
  "...kssssssssssss",
  "..ksssrsssssssss",
  "..kssrrsssssssss",
  "..ksssssssssssss",
  "..kssssssssskkks",
  "...kkkkkkkkk..ks",
]);
const DEMON_PAL = { k: K, r: "#c8283c", y: "#ffd23f", w: "#ffffff", d: "#3a0a14", s: "#5a1a2a", m: "#7a2fa0", n: "#4e1a6a" };

const ORB = mirror([
  "...kk.",
  ".kkmmm",
  ".kmhmm",
  "kmhmmm",
  "kmmmmm",
  "kmmmmm",
  ".kmmmm",
  ".kkmmm",
  "...kk.",
]);
const ORB_PAL = { k: K, m: "#a35cff", h: "#e6ccff" };

// ---- 7. THE IMPOSTER : an evil copy of the player cat ----
const IMPOSTER_PAL = {
  k: "#0b0712", o: "#4a2d6b", d: "#2d1a45", h: "#6e4a99", c: "#8a6bb0", p: "#c04f8a", e: "#ff3b5c", w: "#ffd6e0", l: "#8a6bb0",
};

export const BOSS_SPRITES = {
  ratKing: { frames: [RAT_KING], pal: RAT_KING_PAL },
  shadowTyper: { frames: [SHADOW_TYPER], pal: SHADOW_TYPER_PAL },
  vacuum: { frames: [VACUUM], pal: VACUUM_PAL },
  weaver: { frames: [WEAVER], pal: WEAVER_PAL },
  dog: { frames: [DOG], pal: DOG_PAL },
  demon: { frames: [DEMON], pal: DEMON_PAL },
  imposter: { frames: [CAT_BODY], pal: IMPOSTER_PAL },
  orb: { frames: [ORB], pal: ORB_PAL },
};

for (const [n, s] of Object.entries(BOSS_SPRITES)) s.frames.forEach((f, i) => validate(`${n}[${i}]`, f));

export const SHEET = Object.fromEntries(Object.entries(BOSS_SPRITES).map(([n, s]) => [n, { ...s, scale: 4 }]));
