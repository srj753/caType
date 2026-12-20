// THE IMPOSTER: two copies of an evil cat. The real one casts a shadow and sways its tail;
// the fake flickers. Type the real one's word. Typing the fake hurts you.
import { Boss, Prompt } from "./base.js";
import { W } from "../config.js";
import { bossWord } from "../words.js";
import { sfx } from "../audio.js";
import { sprite, blit, shadow, wordLabel } from "../render.js";
import { CAT_TAIL } from "../sprites/cat.js";
import { draw } from "../gfx.js";
import { shuffle } from "../util.js";

const SPOTS = [
  { x: 180, y: 220 }, { x: W - 180, y: 220 }, { x: W / 2, y: 200 }, { x: 150, y: 535 }, { x: W - 150, y: 535 },
];

export class Imposter extends Boss {
  constructor(play, level) {
    super(play, { name: "THE IMPOSTER", theme: "imposter", sprite: "imposter", hp: 8, level });
    this.tip = "the real one has a shadow and a tail";
    this.fake = new Prompt({ owner: this, tag: "fake", priority: 1 });
    this.packT = 7;
    this.shuffleSpots(true);
  }
  shuffleSpots(first = false) {
    const [a, b] = shuffle(SPOTS);
    this.home = a;
    this.fakePos = b;
    if (!first) {
      this.x = a.x;
      this.y = a.y;
      this.play.fx.burst(a.x, a.y, ["#4a2d6b", "#ff3b5c"], 10, 140);
      this.play.fx.burst(b.x, b.y, ["#4a2d6b", "#ff3b5c"], 10, 140);
    }
    this.fake.word = null;
    this.fake.word = bossWord("imposter", this.letters());
  }
  extraTargets() {
    if (!this.fake) return [];
    if (!this.fakePos) return [this.fake];
    this.fake.x = this.fakePos.x;
    this.fake.y = this.fakePos.y;
    this.fake.hidden = this.entering;
    return [this.fake];
  }
  barWord() {
    return null; // words show under each copy; the bar asks which one is real
  }
  act(dt) {
    this.packT -= dt * this.speedMult;
    if (this.packT <= 0) {
      this.packT = 9;
      if (this.minionCount("shadow") < 3) for (let i = 0; i < 2; i++) this.spawnMinion("shadow", null, null, { short: true });
    }
  }
  onHit() {
    this.shuffleSpots();
  }
  onExtra(target) {
    if (target !== this.fake) return;
    this.play.fx.pop(this.fakePos.x, this.fakePos.y - 70, "FAKE!", "#ff3b5c", 3);
    sfx.denied();
    this.play.damage(8, "fake");
    this.newWord();
    this.shuffleSpots();
  }
  drawCopy(ctx, x, y, real) {
    const s = 4;
    const c = sprite(this.spr.frames[0], this.spr.pal, "boss:imposter");
    const flick = !real && Math.sin(this.t * 5.3) > 0.82;
    const bob = Math.round(Math.sin(this.t * 2.4 + (real ? 0 : 1.7)) * 2) * 3;
    if (real) {
      shadow(ctx, x, y + (c.height * s) / 2 - 3, c.width * s * 0.8);
      draw(ctx, sprite(CAT_TAIL[Math.floor(this.t * 2) % 2], this.spr.pal, `imp-tail${Math.floor(this.t * 2) % 2}`), x - 15 * s + 24 * s, y + bob - 14 * s + 12 * s, s);
    }
    blit(ctx, c, x, y + bob, s, { flash: real && this.flashT > 0 ? 1 : 0, alpha: flick ? 0.35 : 1 });
  }
  draw(ctx) {
    if (this.entering) {
      this.drawCopy(ctx, this.x, this.y, true);
      return;
    }
    this.drawCopy(ctx, this.fakePos.x, this.fakePos.y, false);
    this.drawCopy(ctx, this.x, this.y, true);
  }
  drawExtras(ctx, typist) {
    if (this.entering) return;
    wordLabel(ctx, this.main.word, this.x, this.y + 58, { typed: typist.progressFor(this.main), locked: typist.isLocked(this.main), color: "#ffd6e0" });
    wordLabel(ctx, this.fake.word, this.fakePos.x, this.fakePos.y + 58, { typed: typist.progressFor(this.fake), locked: typist.isLocked(this.fake), color: "#ffd6e0" });
  }
}
