// Shared boss behavior: HP in "words", a main word pinned to the top bar, entrance, hit flash.
import { BOSS_SPRITES } from "../sprites/bosses.js";
import { sprite, blit, shadow } from "../render.js";
import { bossWord } from "../words.js";
import { sfx } from "../audio.js";
import { W, H, CAT_X, CAT_Y } from "../config.js";
import { pick } from "../util.js";

// A typeable thing that belongs to a boss (main word, orb, spell, dodge prompt, ...).
export class Prompt {
  constructor({ word = null, x = 0, y = 0, kind = "boss", priority = 1, owner = null, tag = "" } = {}) {
    this.word = word;
    this.x = x;
    this.y = y;
    this.kind = kind;
    this.priority = priority;
    this.owner = owner;
    this.tag = tag;
    this.alive = true;
    this.hidden = false;
    this.groupable = false;
  }
  get targetable() {
    return this.alive && !this.hidden && !!this.word;
  }
}

export class Boss {
  constructor(play, { name, theme, sprite: spriteKey, hp, scale = 3, level = 0 }) {
    this.play = play;
    this.name = name;
    this.theme = theme;
    this.spriteKey = spriteKey;
    this.spr = BOSS_SPRITES[spriteKey];
    this.scale = scale;
    this.level = level;
    this.maxHp = hp + level * 2;
    this.hp = this.maxHp;
    this.alive = true;
    this.t = 0;
    this.flashT = 0;
    this.alpha = 1;
    this.x = W / 2;
    this.y = 210;
    this.home = { x: W / 2, y: 210 };
    this.enterT = 0;
    this.enterFrom = this.edgePoint();
    this.x = this.enterFrom.x;
    this.y = this.enterFrom.y;
    this.main = new Prompt({ owner: this, tag: "main", priority: 1 });
    this.newWord();
  }

  get speedMult() {
    return 1 + this.level * 0.15;
  }

  edgePoint() {
    return pick([
      { x: -80, y: 260 },
      { x: W + 80, y: 260 },
      { x: W / 2, y: -80 },
      { x: 160, y: H + 80 },
      { x: W - 160, y: H + 80 },
    ]);
  }

  // First letters already in use, including this boss's own prompts.
  letters() {
    const s = this.play.usedLetters();
    for (const t of [this.main, ...this.extraTargets()]) if (t && t.word && t.alive) s.add(t.word[0]);
    return s;
  }

  newWord() {
    this.main.word = null;
    this.main.word = bossWord(this.theme, this.letters());
  }

  // Everything typeable this boss owns right now.
  targets() {
    this.main.x = this.x;
    this.main.y = this.y;
    return [this.main, ...this.extraTargets()];
  }
  extraTargets() {
    return [];
  }

  // Text for the pinned top bar. Return null to hide the word there.
  barWord() {
    return this.main.targetable ? this.main : null;
  }

  get entering() {
    return this.enterT < 1.4;
  }

  update(dt, frozen) {
    this.t += dt;
    this.flashT = Math.max(0, this.flashT - dt);
    if (this.entering) {
      this.enterT += dt;
      const k = Math.min(1, this.enterT / 1.4);
      const e = 1 - Math.pow(1 - k, 3);
      this.x = this.enterFrom.x + (this.home.x - this.enterFrom.x) * e;
      this.y = this.enterFrom.y + (this.home.y - this.enterFrom.y) * e;
      return;
    }
    if (!frozen) this.act(dt);
  }
  act() {}

  complete(target) {
    if (target === this.main) this.hit(1);
    else this.onExtra(target);
  }
  onExtra() {}

  hit(n = 1) {
    if (!this.alive) return;
    this.hp -= n;
    this.flashT = 0.18;
    sfx.bossHit();
    this.play.fx.shake(7, 0.2);
    this.play.fx.burst(this.x, this.y, ["#ffffff", "#ffd23f", "#ff7eb6"], 16, 220);
    this.play.fx.pop(this.x, this.y - 70, `-${n}`, "#ff4d6d", 3);
    if (this.hp <= 0) {
      this.alive = false;
      this.play.onBossDefeated(this);
      return;
    }
    this.newWord();
    this.onHit();
  }
  onHit() {}

  frame() {
    return this.spr.frames[0];
  }

  draw(ctx) {
    const c = sprite(this.frame(), this.spr.pal, `boss:${this.spriteKey}`);
    const h = c.height * this.scale;
    const bob = Math.round(Math.sin(this.t * 2.4) * 2) * 3;
    shadow(ctx, this.x, this.y + h / 2 - 6, c.width * this.scale * 0.8);
    blit(ctx, c, this.x, this.y + bob, this.scale, { flash: this.flashT > 0 ? 1 : 0, alpha: this.alpha });
  }

  drawExtras() {}

  // Helpers for subclasses
  spawnMinion(type, x, y, { short = true } = {}) {
    return this.play.spawnEnemy(type, { x, y, short, minion: true });
  }
  minionCount(type) {
    return this.play.enemies.filter((e) => e.alive && e.type === type).length;
  }
  distToCat() {
    return Math.hypot(this.x - CAT_X, this.y - CAT_Y);
  }
}
