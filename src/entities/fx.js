// Visual effects: pixel particles, floating text, expanding rings, death puffs, screen shake.
import { text } from "../font.js";
import { pixelRing } from "../render.js";
import { rand } from "../util.js";

export class FX {
  constructor() {
    this.parts = [];
    this.pops = [];
    this.rings = [];
    this.shots = [];
    this.shakeT = 0;
    this.shakeMag = 0;
  }

  burst(x, y, colors, n = 12, speed = 160) {
    for (let i = 0; i < n; i++) {
      const a = rand(0, Math.PI * 2);
      const v = rand(speed * 0.3, speed);
      this.parts.push({
        x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60,
        life: rand(0.35, 0.8), max: 0.8, size: Math.random() < 0.3 ? 6 : 3,
        color: colors[Math.floor(Math.random() * colors.length)], grav: 380,
      });
    }
  }

  sparkle(x, y, color, n = 3) {
    for (let i = 0; i < n; i++)
      this.parts.push({ x: x + rand(-8, 8), y: y + rand(-6, 6), vx: rand(-30, 30), vy: rand(-90, -30), life: 0.35, max: 0.35, size: 3, color, grav: 0 });
  }

  pop(x, y, str, color = "#ffd23f", scale = 2) {
    this.pops.push({ x, y, str, color, scale, life: 0.9, max: 0.9 });
  }

  // A spark flying from the keyboard to what you're typing at.
  shot(x0, y0, x1, y1, color = "#7cf29a") {
    this.shots.push({ x0, y0, x1, y1, t: 0, dur: 0.12, color });
  }

  ring(x, y, r0, r1, color, dur = 0.4) {
    this.rings.push({ x, y, r0, r1, color, t: 0, dur });
  }

  shake(mag = 6, t = 0.25) {
    this.shakeMag = Math.max(this.shakeMag, mag);
    this.shakeT = Math.max(this.shakeT, t);
  }

  offset() {
    if (this.shakeT <= 0) return [0, 0];
    const m = this.shakeMag * Math.min(1, this.shakeT * 4);
    return [Math.round(rand(-m, m) / 3) * 3, Math.round(rand(-m, m) / 3) * 3];
  }

  update(dt) {
    this.shakeT = Math.max(0, this.shakeT - dt);
    for (const p of this.parts) {
      p.life -= dt;
      p.vy += p.grav * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    this.parts = this.parts.filter((p) => p.life > 0);
    for (const p of this.pops) {
      p.life -= dt;
      p.y -= 40 * dt;
    }
    this.pops = this.pops.filter((p) => p.life > 0);
    for (const r of this.rings) r.t += dt;
    for (const s of this.shots) s.t += dt;
    this.shots = this.shots.filter((s) => s.t < s.dur);
    this.rings = this.rings.filter((r) => r.t < r.dur);
  }

  draw(ctx) {
    for (const r of this.rings) {
      const k = r.t / r.dur;
      ctx.globalAlpha = 1 - k;
      pixelRing(ctx, r.x, r.y, r.r0 + (r.r1 - r.r0) * k, r.color, 6, 6);
    }
    ctx.globalAlpha = 1;
    for (const s of this.shots) {
      const k = s.t / s.dur;
      ctx.fillStyle = s.color;
      for (let i = 0; i < 4; i++) {
        const kk = Math.max(0, k - i * 0.07);
        const x = s.x0 + (s.x1 - s.x0) * kk, y = s.y0 + (s.y1 - s.y0) * kk;
        const sz = i === 0 ? 6 : 3;
        ctx.fillRect(Math.round(x / 3) * 3, Math.round(y / 3) * 3, sz, sz);
      }
    }
    for (const p of this.parts) {
      ctx.globalAlpha = Math.min(1, p.life / (p.max * 0.5));
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x / 3) * 3, Math.round(p.y / 3) * 3, p.size, p.size);
    }
    ctx.globalAlpha = 1;
    for (const p of this.pops) {
      ctx.globalAlpha = Math.min(1, p.life / 0.3);
      text(ctx, p.str, p.x, p.y, { scale: p.scale, color: p.color, align: "center" });
    }
    ctx.globalAlpha = 1;
  }
}
