// Drawing helpers shared by every screen: background, sprites with flash/alpha, word labels.
import { bake, flipH } from "./gfx.js";
import { text, textWidth } from "./font.js";
import { W, H, COLORS } from "./config.js";
import { clamp } from "./util.js";

// ---- Background: wooden floor + round rug, baked once ----
let floor = null;
let bareFloor = null;
// rug = false gives a plain floor for menu screens.
export function drawFloor(ctx, rug = true) {
  if (!floor) {
    bareFloor = document.createElement("canvas");
    bareFloor.width = W;
    bareFloor.height = H;
    floor = document.createElement("canvas");
    floor.width = W;
    floor.height = H;
    const g = floor.getContext("2d");
    const plankH = 27;
    for (let row = 0; row * plankH < H; row++) {
      const y = row * plankH;
      const off = (row * 53) % 150;
      for (let x = -off; x < W; x += 150) {
        const shade = (row * 7 + Math.floor((x + off) / 150) * 3) % 3;
        g.fillStyle = ["#2b2138", "#2e2440", "#291f35"][shade];
        g.fillRect(x, y, 150, plankH);
        g.fillStyle = "#211a2c";
        g.fillRect(x, y + plankH - 3, 150, 3);
        g.fillRect(x + 147, y, 3, plankH);
        // Wood grain flecks on a fixed pattern so it doesn't shimmer.
        g.fillStyle = "#34294a";
        for (let k = 0; k < 3; k++) g.fillRect(x + ((k * 47 + row * 31) % 130) + 6, y + 6 + ((k * 5 + row) % 3) * 6, 9, 3);
      }
    }
    bareFloor.getContext("2d").drawImage(floor, 0, 0);
    // Rug under the cat: a pixel ellipse with a border.
    const cx = W / 2, cy = 420, rx = 171, ry = 72;
    for (let y = -ry; y <= ry; y += 3) {
      for (let x = -rx; x <= rx; x += 3) {
        const d = (x * x) / (rx * rx) + (y * y) / (ry * ry);
        if (d > 1) continue;
        g.fillStyle = d > 0.82 ? "#5b2e5e" : d > 0.7 ? "#e0a3c8" : (Math.floor((x + y) / 18) % 2 ? "#7a3d7a" : "#743875");
        g.fillRect(cx + x, cy + y, 3, 3);
      }
    }
    // Soft vignette made of stepped dark bands (keeps the pixel look).
    for (let i = 0; i < 6; i++) {
      g.fillStyle = `rgba(10,6,16,${0.07})`;
      g.fillRect(0, 0, W, 9 + i * 9);
      g.fillRect(0, H - 9 - i * 9, W, 9 + i * 9);
      g.fillRect(0, 0, 9 + i * 9, H);
      g.fillRect(W - 9 - i * 9, 0, 9 + i * 9, H);
    }
  }
  ctx.drawImage(rug ? floor : bareFloor, 0, 0);
}

// ---- Sprites ----
const flashCache = new Map();
function whiteVersion(canvas) {
  if (flashCache.has(canvas)) return flashCache.get(canvas);
  const c = document.createElement("canvas");
  c.width = canvas.width;
  c.height = canvas.height;
  const g = c.getContext("2d");
  g.drawImage(canvas, 0, 0);
  g.globalCompositeOperation = "source-in";
  g.fillStyle = "#ffffff";
  g.fillRect(0, 0, c.width, c.height);
  flashCache.set(canvas, c);
  return c;
}

const spriteCache = new Map();
export function sprite(grid, pal, key, flip = false) {
  const k = key + (flip ? ":f" : "");
  if (spriteCache.has(k)) return spriteCache.get(k);
  const c = bake(flip ? flipH(grid) : grid, pal, null);
  spriteCache.set(k, c);
  return c;
}

// Draw a baked sprite centered on (cx, cy). flash: 0..1 white overlay. alpha: opacity.
export function blit(ctx, canvas, cx, cy, scale, { flash = 0, alpha = 1 } = {}) {
  const w = canvas.width * scale, h = canvas.height * scale;
  const x = Math.round(cx - w / 2), y = Math.round(cy - h / 2);
  ctx.imageSmoothingEnabled = false;
  if (alpha < 1) ctx.globalAlpha = alpha;
  ctx.drawImage(canvas, x, y, w, h);
  if (flash > 0) {
    ctx.globalAlpha = alpha * flash;
    ctx.drawImage(whiteVersion(canvas), x, y, w, h);
  }
  ctx.globalAlpha = 1;
}

// Flat oval shadow under things standing on the floor.
export function shadow(ctx, cx, cy, w) {
  ctx.fillStyle = "rgba(10,6,16,0.35)";
  const h = Math.max(3, Math.round(w / 5 / 3) * 3);
  ctx.fillRect(Math.round(cx - w / 2 + 6), Math.round(cy), w - 12, h);
  ctx.fillRect(Math.round(cx - w / 2), Math.round(cy + 3), w, h - 3);
}

// ---- Word labels ----
// typed = how many letters are done. Shows a highlight when locked.
export function wordLabel(ctx, word, cx, y, { typed = 0, locked = false, scale = 2, dim = false, color = COLORS.text } = {}) {
  const w = textWidth(word, scale);
  const x = clamp(cx, w / 2 + 6, W - w / 2 - 6);
  const yy = clamp(y, 34, H - 26);
  if (locked) {
    // Thin underline bar under the locked word.
    ctx.fillStyle = COLORS.typed;
    ctx.fillRect(Math.round(x - w / 2), Math.round(yy + 9 * scale + 2), Math.round(w * (typed / word.length)), scale);
  }
  text(ctx, word, x, yy, {
    scale,
    align: "center",
    color: (i) => (i < typed ? COLORS.typed : dim ? COLORS.dim : locked && i === typed ? COLORS.gold : color),
  });
  return { x, y: yy, w };
}

// Pixel-stepped circle outline (for shields, blast rings).
export function pixelRing(ctx, cx, cy, r, color, thick = 3, step = 3) {
  ctx.fillStyle = color;
  const n = Math.max(12, Math.floor((2 * Math.PI * r) / step));
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const x = Math.round((cx + Math.cos(a) * r) / step) * step;
    const y = Math.round((cy + Math.sin(a) * r) / step) * step;
    ctx.fillRect(x, y, thick, thick);
  }
}

// Plain filled bar with an outline, used for HP and boss bars.
export function bar(ctx, x, y, w, h, frac, fg, bg = "#2a2036") {
  ctx.fillStyle = COLORS.ink;
  ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = fg;
  ctx.fillRect(x, y, Math.round(w * clamp(frac, 0, 1)), h);
  ctx.fillStyle = "rgba(255,255,255,0.25)";
  ctx.fillRect(x, y, Math.round(w * clamp(frac, 0, 1)), 3);
}
