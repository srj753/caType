// Tiny pixel-art toolkit: sprites are hand-placed character grids.
// Each character maps to a palette color, "." is transparent.

export function mirror(halfRows) {
  // Build a symmetric sprite from its left half.
  return halfRows.map((r) => r + [...r].reverse().join(""));
}

export function validate(name, rows) {
  const w = rows[0].length;
  rows.forEach((r, i) => {
    if (r.length !== w) throw new Error(`${name}: row ${i} is ${r.length} wide, expected ${w}`);
  });
}

export function patch(rows, x, y, patchRows) {
  // Overwrite part of a grid (used for asymmetric details after mirroring).
  const out = rows.map((r) => [...r]);
  patchRows.forEach((pr, dy) => {
    [...pr].forEach((ch, dx) => {
      if (ch === " ") return; // space = leave as is
      const yy = y + dy, xx = x + dx;
      if (out[yy] && xx >= 0 && xx < out[yy].length) out[yy][xx] = ch;
    });
  });
  return out.map((r) => r.join(""));
}

export function flipH(rows) {
  return rows.map((r) => [...r].reverse().join(""));
}

const cache = new Map();

export function bake(rows, palette, key) {
  // Render a grid into an offscreen canvas at 1px per cell.
  if (key && cache.has(key)) return cache.get(key);
  const h = rows.length, w = rows[0].length;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const col = palette[rows[y][x]];
      if (col) {
        g.fillStyle = col;
        g.fillRect(x, y, 1, 1);
      }
    }
  }
  if (key) cache.set(key, c);
  return c;
}

export function draw(ctx, canvas, x, y, scale = 3) {
  // Draw a baked sprite with its top-left at (x, y), snapped to whole pixels.
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(canvas, Math.round(x), Math.round(y), canvas.width * scale, canvas.height * scale);
}

export function drawCentered(ctx, canvas, cx, cy, scale = 3) {
  draw(ctx, canvas, cx - (canvas.width * scale) / 2, cy - (canvas.height * scale) / 2, scale);
}
