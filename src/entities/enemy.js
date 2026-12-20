// Regular enemies and boss minions. They walk at the cat; touching it hurts.
import { ENEMY_SPRITES } from "../sprites/enemies.js";
import { sprite, blit, shadow, pixelRing } from "../render.js";
import { CAT_X, CAT_Y, CAT_RADIUS, SCALE } from "../config.js";

export const ENEMY_TYPES = {
  mouse: { speed: 1.0, dmg: 10, colors: ["#a9a3b8", "#f39cb0", "#ffffff"] },
  bat: { speed: 1.45, dmg: 6, zigzag: true, short: true, colors: ["#7a5cad", "#ff5a7a"] },
  ghost: { speed: 0.85, dmg: 10, phase: true, colors: ["#eae6ff", "#b7aee0"] },
  fire: { speed: 0.9, dmg: 12, onKill: "fire", colors: ["#ffe066", "#ff9a3d", "#e2452b"] },
  ice: { speed: 0.85, dmg: 10, onKill: "ice", colors: ["#ffffff", "#9be7ff", "#4bb4e6"] },
  bomb: { speed: 0.8, dmg: 14, onKill: "bomb", colors: ["#3d3650", "#ff9a3d", "#ffe066"] },
  heal: { speed: 0.7, dmg: 0, onKill: "heal", friendly: true, colors: ["#ff6f91", "#ffffff"] },
  rat: { speed: 1.25, dmg: 7, short: true, colors: ["#7a6a5c", "#e0909e"] },
  shadow: { speed: 1.1, dmg: 8, colors: ["#3a2c52", "#e14cff"] },
  dust: { speed: 1.0, dmg: 5, short: true, colors: ["#bdb6c9", "#ffffff"] },
  beetle: { speed: 0.72, dmg: 12, armor: 1, colors: ["#3fa86b", "#9ef0b8", "#b07a52"] },
};

let nextId = 1;

export class Enemy {
  constructor(type, word, x, y, speed) {
    this.id = nextId++;
    this.kind = "enemy";
    this.type = type;
    this.cfg = ENEMY_TYPES[type];
    this.spr = ENEMY_SPRITES[type];
    this.word = word;
    this.x = x;
    this.y = y;
    this.speed = speed * this.cfg.speed;
    this.alive = true;
    this.marked = false; // typed while frozen: shatters when the freeze ends
    this.armor = this.cfg.armor || 0; // words needed before the kill word
    this.t = Math.random() * 10;
    this.flashT = 0;
    this.groupable = true;
    this.priority = 0;
    const dx = CAT_X - x, dy = CAT_Y - y;
    const d = Math.hypot(dx, dy) || 1;
    this.dirX = dx / d;
    this.dirY = dy / d;
  }

  get targetable() {
    return this.alive && !this.marked;
  }

  update(dt, frozen) {
    if (!this.alive) return null;
    this.flashT = Math.max(0, this.flashT - dt);
    if (frozen) return null;
    this.t += dt;
    const dx = CAT_X - this.x, dy = CAT_Y - this.y;
    const d = Math.hypot(dx, dy) || 1;
    this.dirX = dx / d;
    this.dirY = dy / d;
    let vx = this.dirX * this.speed, vy = this.dirY * this.speed;
    if (this.cfg.zigzag) {
      const wob = Math.sin(this.t * 5) * this.speed * 0.9;
      vx += -this.dirY * wob;
      vy += this.dirX * wob;
    }
    this.x += vx * dt;
    this.y += vy * dt;
    if (d < CAT_RADIUS) return "reached";
    return null;
  }

  get alpha() {
    if (!this.cfg.phase) return 1;
    // Ghosts fade between 25% and 100% so they're spooky but the word stays readable.
    return 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(this.t * 2.2));
  }

  draw(ctx, frozen) {
    const frame = this.spr.frames[Math.floor(this.t * 6) % this.spr.frames.length];
    const flip = this.spr.faces && this.dirX < 0;
    const fi = this.spr.frames.indexOf(frame);
    const cracked = this.spr.cracked && this.armor <= 0;
    const c = sprite(frame, cracked ? this.spr.cracked : this.spr.pal, `en:${this.type}:${fi}${cracked ? ":c" : ""}`, flip);
    const h = c.height * SCALE;
    const bobY = this.cfg.zigzag || this.type === "ghost" || this.type === "heal" ? Math.round(Math.sin(this.t * 4) * 2) * 3 : 0;
    if (!this.cfg.zigzag && this.type !== "ghost") shadow(ctx, this.x, this.y + h / 2 - 3, c.width * SCALE * 0.8);
    blit(ctx, c, this.x, this.y + bobY, SCALE, { flash: this.flashT > 0 ? 1 : 0, alpha: this.alpha });
    if (frozen) {
      ctx.fillStyle = this.marked ? "rgba(255,255,255,0.45)" : "rgba(155,231,255,0.35)";
      const w = c.width * SCALE + 6;
      ctx.fillRect(Math.round(this.x - w / 2), Math.round(this.y - h / 2 - 3), w, h + 6);
      if (this.marked) {
        // Cracks on marked ice.
        ctx.fillStyle = "#ffffff";
        for (let i = 0; i < 4; i++) ctx.fillRect(Math.round(this.x - 12 + i * 6), Math.round(this.y - 9 + ((i * 7) % 15)), 3, 9);
      }
    }
  }

  labelY() {
    const c = this.spr.frames[0];
    return this.y + (c.length * SCALE) / 2 + 6;
  }
}
