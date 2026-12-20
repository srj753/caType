// WORD DEMON: three orbs shield him. Pop all three and his word appears. Land 2 hits
// (or wait too long) and the orbs come back. Throws fireballs.
import { Boss, Prompt } from "./base.js";
import { W } from "../config.js";
import { bossWord } from "../words.js";
import { sfx } from "../audio.js";
import { sprite, blit, wordLabel } from "../render.js";
import { BOSS_SPRITES } from "../sprites/bosses.js";
import { text } from "../font.js";

export class Demon extends Boss {
  constructor(play, level) {
    super(play, { name: "WORD DEMON", theme: "demon", sprite: "demon", hp: 8, level });
    this.tip = "pop the 3 orbs, then hit him fast";
    this.home = { x: W / 2, y: 225 };
    this.orbs = [];
    this.exposedT = 0;
    this.hitsWhileExposed = 0;
    this.fireT = 6;
    this.makeOrbs();
  }
  makeOrbs() {
    this.orbs = [];
    for (let i = 0; i < 3; i++) {
      const w = bossWord("orb", this.letters());
      const o = new Prompt({ word: w, owner: this, tag: "orb", priority: 2 });
      o.a = (i * Math.PI * 2) / 3;
      this.orbs.push(o);
    }
    this.main.hidden = true;
    this.hitsWhileExposed = 0;
  }
  extraTargets() {
    return (this.orbs || []).filter((o) => o.alive);
  }
  barWord() {
    return this.main.hidden ? null : this.main;
  }
  act(dt) {
    this.x = W / 2 + Math.sin(this.t * 0.5) * 120;
    for (const o of this.orbs) {
      o.a += dt * 1.1 * this.speedMult;
      o.x = this.x + Math.cos(o.a) * 110;
      o.y = this.y + Math.sin(o.a) * 60;
    }
    if (!this.main.hidden) {
      this.exposedT -= dt;
      if (this.exposedT <= 0) {
        sfx.shield();
        this.makeOrbs();
      }
    }
    this.fireT -= dt * this.speedMult;
    if (this.fireT <= 0) {
      this.fireT = 7;
      if (this.minionCount("fire") < 2) this.spawnMinion("fire", this.x, this.y + 40);
    }
  }
  onExtra(target) {
    if (target.tag !== "orb") return;
    target.alive = false;
    this.play.fx.burst(target.x, target.y, ["#a35cff", "#e6ccff"], 12, 180);
    sfx.pop();
    if (this.orbs.every((o) => !o.alive)) {
      this.main.hidden = false;
      this.exposedT = 9;
      this.newWord();
      this.play.fx.pop(this.x, this.y - 80, "EXPOSED!", "#ffd23f", 3);
    }
  }
  onHit() {
    this.hitsWhileExposed++;
    if (this.hitsWhileExposed >= 2) this.makeOrbs();
  }
  drawExtras(ctx, typist) {
    const orb = BOSS_SPRITES.orb;
    for (const o of this.orbs) {
      if (!o.alive) continue;
      blit(ctx, sprite(orb.frames[0], orb.pal, "boss:orb"), o.x, o.y, 3);
      wordLabel(ctx, o.word, o.x, o.y + 18, { typed: typist.progressFor(o), locked: typist.isLocked(o), color: "#e6ccff" });
    }
    if (!this.main.hidden) text(ctx, `${Math.ceil(this.exposedT)}`, this.x, this.y - 85, { scale: 3, color: "#ffd23f", align: "center" });
  }
}
