// The player cat, sitting behind its keyboard. Every pixel placed by hand.
// Palette keys:
//  k outline   o fur   d fur shade / stripes   h fur highlight
//  c cream (muzzle)   p pink (ears, nose, blush)   w white shine
//  e eye color   l whisker
import { mirror, patch, validate } from "../gfx.js";

// Left half of the head + shoulders (15 cols). Mirrored to 30 wide.
const HALF = [
  "...............", // 0
  ".....kk........", // 1
  ".....kok.......", // 2
  ".....kpok......", // 3
  "....kppok......", // 4
  "....kpppokkkkkk", // 5
  "....kpppoooodod", // 6
  "...kohppooooodo", // 7
  "...kohooooooood", // 8
  "..kohoooooooooo", // 9
  "..kodoooooooooo", // 10
  "..kdoooookkoooo", // 11
  "..kooookwkkoooo", // 12
  "..kooookkkkoooo", // 13
  "..kooookeekoooo", // 14
  "lllppoookkooccp", // 15
  "..kppooooooccck", // 16
  "llloooooooccckc", // 17
  "...kooooocccccc", // 18
  "....kkooooccccc", // 19
  "......kkkkkkkkk", // 20
  ".....kooooooooo", // 21
  "....koooooooooo", // 22
];

let body = mirror(HALF);
// Both eye shines on the same side so the face doesn't look cross-eyed.
body = patch(body, 19, 12, ["kwkk"]);
validate("cat.body", body);

export const CAT_W = 30;
export const CAT_H = 23;
export const CAT_BODY = body;

// Blink: eyes closed into a line.
export const CAT_BLINK = patch(body, 7, 11, [
  "oooo        oooo",
  "oooo        oooo",
  "kkkk        kkkk",
  "oooo        oooo",
]);

// Hurt: squeezed > < eyes.
export const CAT_HURT = patch(body, 7, 11, [
  "kkoo        ookk",
  "ookk        kkoo",
  "kkoo        ookk",
  "oooo        oooo",
]);

// Happy: ^ ^ eyes (combo streaks).
export const CAT_HAPPY = patch(body, 7, 11, [
  "oooo        oooo",
  "okko        okko",
  "kook        kook",
  "oooo        oooo",
]);

// Tail, drawn behind the body to the right. Two frames for a slow sway.
export const CAT_TAIL = [
  [
    "......kk",
    ".....kok",
    ".....kok",
    "....kodk",
    "....kok.",
    "...kodk.",
    "..kook..",
    ".kodk...",
    "kook....",
    "kok.....",
  ],
  [
    ".kk.....",
    "kokk....",
    "kodok...",
    ".kook...",
    "..kodk..",
    "...kok..",
    "...kodk.",
    "..kook..",
    ".kodk...",
    "kook....",
  ],
];

export const CAT_PAW = [".kkk.", "kchck", "kccck", ".kkk."];

// Keyboard in front of the cat. a base, b base shade, q key, r key shade, z accent key.
export const KEYBOARD = [
  "..kkkkkkkkkkkkkkkkkkkkkkkkkkkkkk..",
  ".kaaaaaaaaaaaaaaaaaaaaaaaaaaaaaak.",
  "kaqqaqqaqqaqqaqqaqqaqqaqqaqqaqqqak",
  "karrarrarrarrarrarrarrarrarrarrrak",
  "kaaqqaqqaqqaqqaqqaqqaqqaqqaqqazzak",
  "kaarrarrarrarrarrarrarrarrarrarzak",
  "kaqqqaqqqqqqqqqqqqqqqqqqaqqaqqqaak",
  "karrrarrrrrrrrrrrrrrrrrrarrarrraak",
  "kbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbk",
  ".kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk.",
];

export const CAT_COMMON = { k: "#1d1428", w: "#ffffff", l: "#d9d2e6" };

export const BREEDS = {
  orange_tabby: { name: "Orange Tabby", cost: 0, o: "#f0913a", d: "#c25f2a", h: "#ffc27a", c: "#fde7c5", p: "#f1899b", e: "#3d7a4f" },
  siamese: { name: "Siamese", cost: 150, o: "#f2e2c4", d: "#6b4a3a", h: "#fff4de", c: "#fffaf0", p: "#e7909d", e: "#4f8fd6" },
  tuxedo: { name: "Tuxedo", cost: 150, o: "#2d2a36", d: "#1c1a24", h: "#4a4658", c: "#f4f1ea", p: "#e9849a", e: "#d9b13b" },
  calico: { name: "Calico", cost: 200, o: "#f7f1e6", d: "#e08a3c", h: "#ffffff", c: "#ffffff", p: "#f1899b", e: "#3d7a4f" },
  russian_blue: { name: "Russian Blue", cost: 250, o: "#7d8fae", d: "#5d6d8a", h: "#a5b5d0", c: "#c7d2e6", p: "#d99aa8", e: "#5ec07a" },
  black: { name: "Midnight", cost: 250, o: "#24212d", d: "#17151d", h: "#3b3747", c: "#3b3747", p: "#c96a83", e: "#e0c53f" },
  creamsicle: { name: "Creamsicle", cost: 200, o: "#ffb877", d: "#f08a3c", h: "#ffe0b8", c: "#fff8ee", p: "#f59cae", e: "#4a8fd6" },
  lilac: { name: "Lilac", cost: 350, o: "#b9a6c9", d: "#8e7aa3", h: "#d9cbe6", c: "#efe6f6", p: "#e7a3c0", e: "#e0a23f" },
  maine_coon: { name: "Maine Coon", cost: 300, o: "#8a5a35", d: "#5e3a20", h: "#b98654", c: "#efd9b8", p: "#e08f95", e: "#b5772f" },
};

export const KEYBOARDS = {
  default: { name: "Bubblegum", cost: 0, a: "#ff7eb6", b: "#c94f8a", q: "#fff0f7", r: "#e2b8cd", z: "#7be0ff" },
  cyber: { name: "Cyber Blue", cost: 100, a: "#2a5fd8", b: "#1a3c8f", q: "#cfe6ff", r: "#86a9e0", z: "#ffe066" },
  neon: { name: "Neon Green", cost: 100, a: "#2ecf6e", b: "#1b8a48", q: "#eaffef", r: "#a6dcb7", z: "#ff5fa2" },
  galaxy: { name: "Galaxy", cost: 150, a: "#6a3fc8", b: "#43237f", q: "#e6dcff", r: "#ab95dd", z: "#ffd23f" },
  fire: { name: "Fire Red", cost: 150, a: "#e0412b", b: "#962413", q: "#fff0d6", r: "#e8b48f", z: "#ffd23f" },
  mono: { name: "Mono", cost: 120, a: "#3a3546", b: "#24202d", q: "#e8e4ef", r: "#a9a3b8", z: "#ff7eb6" },
};
