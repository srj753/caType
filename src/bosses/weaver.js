// SPELL WEAVER: casts spells. Type the spell phrase before the bar fills to counter it
// (countering also hurts him). Calls bats now and then.
import { Boss, Prompt } from "./base.js";
import { W, CAT_X, CAT_Y } from "../config.js";
import { phrase } from "../words.js";
import { sfx } from "../audio.js";
import { bar, wordLabel } from "../render.js";
import { text } from "../font.js";

export class Weaver extends Boss {
  constructor(play, level) {
    super(play, { name: "SPELL WEAVER", theme: "weaver", sprite: "weaver", hp: 9, level });
    this.tip = "type the spell before the bar fills";
    this.home = { x: W / 2, y: 215 };
    this.spellT = 5;
    this.spell = null; // { prompt, time, max }
    this.batT = 8;
  }
  extraTargets() {
    return this.spell ? [this.spell.prompt] : [];
  }
  act(dt) {
    this.x = W / 2 + Math.sin(this.t * 0.7) * 160;
    if (!this.spell) {
      this.spellT -= dt * this.speedMult;
      if (this.spellT <= 0) {
        const w = phrase(this.letters());
        if (w) {
          const max = (2.5 + w.length * 0.24) / this.speedMult;
          this.spell = { prompt: new Prompt({ word: w, x: CAT_X, y: CAT_Y + 150, owner: this, tag: "spell", priority: 3 }), time: max, max };
          sfx.warn();
        }
        this.spellT = 8;
      }
    } else {
      this.spell.time -= dt;
      if (this.spell.time <= 0) {
        this.spell.prompt.alive = false;
        this.spell = null;
        this.play.damage(14, "spell");
        this.play.fx.ring(CAT_X, CAT_Y, 20, 140, "#b48cff", 0.5);
      }
    }
    this.batT -= dt * this.speedMult;
    if (this.batT <= 0) {
      this.batT = 10;
      if (this.minionCount("bat") < 3) {
        this.spawnMinion("bat", this.x - 50, this.y);
        this.spawnMinion("bat", this.x + 50, this.y);
      }
    }
  }
  onExtra(target) {
    if (this.spell && target === this.spell.prompt) {
      this.spell = null;
      this.play.fx.pop(CAT_X, CAT_Y - 150, "COUNTERED!", "#b48cff", 3);
      this.hit(1);
    }
  }
  drawExtras(ctx, typist) {
    if (!this.spell) return;
    const p = this.spell.prompt;
    text(ctx, "SPELL! TYPE IT", CAT_X, p.y - 44, { scale: 2, color: "#b48cff", align: "center" });
    bar(ctx, CAT_X - 120, p.y - 24, 240, 9, 1 - this.spell.time / this.spell.max, "#b48cff");
    wordLabel(ctx, p.word, CAT_X, p.y - 6, { typed: typist.progressFor(p), locked: typist.isLocked(p), scale: 3, color: "#e6d9ff" });
  }
}
