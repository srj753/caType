// The player cat: picks the face for its mood, sways its tail, taps paws when you type.
import { CAT_BODY, CAT_BLINK, CAT_HURT, CAT_HAPPY, CAT_TAIL, CAT_PAW, KEYBOARD, CAT_COMMON, BREEDS, KEYBOARDS } from "../sprites/cat.js";
import { COSMETICS } from "../sprites/cosmetics.js";
import { sprite } from "../render.js";
import { draw } from "../gfx.js";

export function drawCatRig(ctx, cx, cy, s, { breed = "orange_tabby", keyboard = "default", cosmetic = "none", face = "idle", tail = 0, paw = 0, flash = 0 } = {}) {
  const b = BREEDS[breed] || BREEDS.orange_tabby;
  const pal = { ...CAT_COMMON, ...b };
  const kbPal = { ...CAT_COMMON, ...(KEYBOARDS[keyboard] || KEYBOARDS.default) };
  const x = Math.round(cx - 15 * s);
  const y = Math.round(cy - 14 * s);
  const cos = COSMETICS[cosmetic];

  if (cos && cos.grid && cos.layer === "back") draw(ctx, sprite(cos.grid, cos.pal, "cos:" + cosmetic), x + cos.dx * s, y + cos.dy * s, s);
  draw(ctx, sprite(CAT_TAIL[Math.abs(tail) % 2], pal, `tail${Math.abs(tail) % 2}:${breed}`), x + 24 * s, y + 12 * s, s);
  const faces = { idle: CAT_BODY, blink: CAT_BLINK, hurt: CAT_HURT, happy: CAT_HAPPY };
  const body = sprite(faces[face] || CAT_BODY, pal, `cat:${face}:${breed}`);
  draw(ctx, body, x, y, s);
  if (cos && cos.grid && cos.layer === "front") draw(ctx, sprite(cos.grid, cos.pal, "cos:" + cosmetic), x + cos.dx * s, y + cos.dy * s, s);
  draw(ctx, sprite(KEYBOARD, kbPal, "kb:" + keyboard), x - 2 * s, y + 21 * s, s);
  const pawC = sprite(CAT_PAW, pal, "paw:" + breed);
  draw(ctx, pawC, x + 7 * s, y + (21 - (paw === 1 ? 2 : 0)) * s, s);
  draw(ctx, pawC, x + 18 * s, y + (21 - (paw === 2 ? 2 : 0)) * s, s);
}

export class Cat {
  constructor(x, y, look) {
    this.x = x;
    this.y = y;
    this.look = look; // { breed, keyboard, cosmetic }
    this.t = 0;
    this.blinkT = 2.5;
    this.hurtT = 0;
    this.happyT = 0;
    this.paw = 0;
    this.pawT = 0;
  }
  tap() {
    this.paw = this.paw === 1 ? 2 : 1;
    this.pawT = 0.09;
  }
  hurt() {
    this.hurtT = 0.45;
  }
  cheer() {
    this.happyT = 0.8;
  }
  update(dt) {
    this.t += dt;
    this.blinkT -= dt;
    if (this.blinkT < -0.12) this.blinkT = 2 + Math.random() * 3;
    this.hurtT = Math.max(0, this.hurtT - dt);
    this.happyT = Math.max(0, this.happyT - dt);
    this.pawT -= dt;
    if (this.pawT <= 0) this.paw = 0;
  }
  draw(ctx, s = 3) {
    const face = this.hurtT > 0 ? "hurt" : this.happyT > 0 ? "happy" : this.blinkT < 0 ? "blink" : "idle";
    const bob = this.hurtT > 0 ? Math.round(Math.sin(this.t * 60) * 1) * 3 : 0;
    drawCatRig(ctx, this.x + bob, this.y, s, { ...this.look, face, tail: Math.floor(this.t * 1.6) % 2, paw: this.paw });
  }
}
