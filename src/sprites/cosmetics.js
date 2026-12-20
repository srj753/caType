// Cat cosmetics. dx/dy are offsets in cat pixels from the cat's top-left (cat grid is 30x23).
// layer "back" draws behind the cat (wings), "front" on top.
import { validate, flipH } from "../gfx.js";

const K = "#1d1428";

const CROWN = [
  "k...kk...k",
  "kk.kyyk.kk",
  "kykkyykkyk",
  "kyyyyyyyyk",
  "kyryyyyryk",
  "kooooooook",
  "kkkkkkkkkk",
];

const WIZARD = [
  "..........kk....",
  ".........khk....",
  "........khhk....",
  ".......khhhk....",
  "......khhyhk....",
  "......khhhhk....",
  ".....khhhhhhk...",
  ".....khhhhhhk...",
  "....khhhhyhhhk..",
  "....kbbbbbbbbk..",
  "..kkkkkkkkkkkkkk",
  ".khhhhhhhhhhhhhk",
  "..kkkkkkkkkkkkk.",
];

const GLASSES = [
  "kkkkkk......kkkkkk",
  "kwgggk......kwgggk",
  "kggggkkkkkkkkggggk",
  "kggggk......kggggk",
  "kkkkkk......kkkkkk",
];

const BOWTIE = [
  "kk....kk",
  "kbkkkkbk",
  "kbbnnbbk",
  "kbkkkkbk",
  "kk....kk",
];

const SCARF = [
  ".kkkkkkkkkkkkkkkkkk.",
  "kssssttssssttsssssk.".slice(0, 19) + "k",
  "kssssttssssttssssssk",
  ".kkkkkkkkkkkkkkksssk",
  "...............kstsk",
  "...............kssk.",
  "...............kkk..",
];

const WING_L = [
  "......kk",
  "....kkwk",
  "...kwwwk",
  "..kwwwwk",
  ".kwwwwwk",
  "kwwwwgwk",
  "kwwwgwwk",
  "kwwgwwk.",
  ".kwwwwk.",
  ".kwgwk..",
  "..kkk...",
];
const WINGS = WING_L.map((r) => r + ".".repeat(24) + flipH([r])[0]);

const HEADPHONES = [
  "........kkkkkkkkkkkkkk........",
  "......kkbbbbbbbbbbbbbbkk......",
  ".....kbbkkkkkkkkkkkkkkbbk.....",
  "....kbbk..............kbbk....",
  "...kbbk................kbbk...",
  "...kbk..................kbk...",
  "...kbk..................kbk...",
  "..kkbkk................kkbkk..",
  ".kpppppk..............kpppppk.",
  ".kpppppk..............kpppppk.",
  ".kpppppk..............kpppppk.",
  ".kpppppk..............kpppppk.",
  "..kkkkk................kkkkk..",
];

const PARTY = [
  ".....y....",
  "....kyk...",
  "...kppk...",
  "...kpdpk..",
  "..kdppdk..",
  "..kppdppk.",
  ".kpdppdpk.",
  ".kppdppppk",
  "kkkkkkkkkk",
];

const BANDANA = [
  "......kkkkkkkkkkkkkkkkkk......",
  ".....kbbwbbbbwbbbbwbbbbbk.....",
  "....kbbbbbbbbbbbbbbbbbbbbkk...",
  ".....kkkkkkkkkkkkkkkkkkkkbbk..",
  "........................kbwbk.",
  ".........................kbbk.",
  "..........................kk..",
];

export const COSMETICS = {
  none: { name: "None", cost: 0 },
  crown: { name: "Crown", cost: 120, grid: CROWN, pal: { k: K, y: "#ffd23f", o: "#d19a1e", r: "#ff4d6d" }, dx: 10, dy: -1, layer: "front" },
  wizard_hat: { name: "Wizard Hat", cost: 80, grid: WIZARD, pal: { k: K, h: "#6a3fc8", y: "#ffd23f", b: "#ffd23f" }, dx: 7, dy: -6, layer: "front" },
  glasses: { name: "Glasses", cost: 50, grid: GLASSES, pal: { k: K, g: "rgba(160,220,255,0.35)", w: "rgba(255,255,255,0.8)" }, dx: 6, dy: 10, layer: "front" },
  bow_tie: { name: "Bow Tie", cost: 50, grid: BOWTIE, pal: { k: K, b: "#e8364f", n: "#a8182f" }, dx: 11, dy: 19, layer: "front" },
  scarf: { name: "Scarf", cost: 60, grid: SCARF, pal: { k: K, s: "#3fa7ff", t: "#ffffff" }, dx: 5, dy: 18, layer: "front" },
  headphones: { name: "Headphones", cost: 100, grid: HEADPHONES, pal: { k: K, b: "#3a3546", p: "#ff7eb6" }, dx: 0, dy: 3, layer: "front" },
  party_hat: { name: "Party Hat", cost: 70, grid: PARTY, pal: { k: K, p: "#7be0ff", d: "#ff7eb6", y: "#ffd23f" }, dx: 10, dy: -5, layer: "front" },
  bandana: { name: "Bandana", cost: 90, grid: BANDANA, pal: { k: K, b: "#e8364f", w: "#ffffff" }, dx: 0, dy: 3, layer: "front" },
  angel_wings: { name: "Angel Wings", cost: 150, grid: WINGS, pal: { k: K, w: "#ffffff", g: "#d9e4ff" }, dx: -5, dy: 6, layer: "back" },
};

for (const [n, c] of Object.entries(COSMETICS)) if (c.grid) validate(`cosmetic ${n}`, c.grid);
