// THE DOG: prowls, growls, then charges. Type the DODGE word in time and he whiffs and gets
// dazed (hits do double damage while he's seeing stars). Miss it and he slams you.
import { Boss, Prompt } from "./base.js";
import { W, H, CAT_X, CAT_Y } from "../config.js";
import { bossWord } from "../words.js";
import { sfx } from "../audio.js";
import { text } from "../font.js";
import { wordLabel, pixelRing } from "../render.js";

const PROWL = [
  { x: 130, y: 250 }, { x: W - 130, y: 250 }, { x: 140, y: 590 }, { x: W - 140, y: 590 },
];

export class Dog extends Boss {
  constructor(play, level) {
    super(play, { name: "THE DOG", theme: "dog", sprite: "dog", hp: 10, level });
    this.tip = "type DODGE words in time. dazed = double damage";
    this.spot = Math.floor(Math.random() * PROWL.length);
    this.home = { ...PROWL[this.spot] };
    this.state = "prowl";
    this.stateT = 3;
    this.dodge = null;
    this.dodged = false;
    this.vx = 0;
    this.vy = 0;
  }
  extraTargets() {
    return this.dodge ? [this.dodge] : [];
  }
  setState(s, t) {
    this.state = s;
    this.stateT = t;
  }
  act(dt) {
    const sm = this.speedMult;
    if (this.state === "prowl") {
      this.x = this.home.x + Math.sin(this.t * 1.3) * 30;
      this.stateT -= dt * sm;
      if (this.stateT <= 0) {
        const w = bossWord("dodge", this.letters());
        if (!w) {
          this.stateT = 0.5;
          return;
        }
        this.dodge = new Prompt({ word: w, x: CAT_X, y: CAT_Y + 92, owner: this, tag: "dodge", priority: 3 });
        this.dodged = false;
        sfx.warn();
        this.setState("warn", 1.5 / sm);
      }
    } else if (this.state === "warn") {
      this.stateT -= dt;
      this.x = this.home.x + Math.round(Math.sin(this.t * 40) * 1) * 3; // shaking with rage
      if (this.stateT <= 0) {
        const d = this.distToCat() || 1;
        const sp = 430 * sm;
        this.vx = ((CAT_X - this.x) / d) * sp;
        this.vy = ((CAT_Y - this.y) / d) * sp;
        this.setState("charge", 3);
      }
    } else if (this.state === "charge") {
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      if (this.distToCat() < 95) {
        if (this.dodge) this.dodge.alive = false;
        this.dodge = null;
        if (this.dodged) {
          this.play.fx.pop(CAT_X, CAT_Y - 100, "DODGED!", "#7cf29a", 3);
          this.x += this.vx * 0.25;
          this.y += this.vy * 0.25;
          this.setState("dazed", 3.2);
        } else {
          this.play.damage(15, "dog");
          this.play.fx.shake(12, 0.35);
          this.backOff();
        }
      }
    } else if (this.state === "dazed") {
      this.stateT -= dt;
      if (this.stateT <= 0) this.backOff();
    } else if (this.state === "return") {
      const dx = this.home.x - this.x, dy = this.home.y - this.y;
      const d = Math.hypot(dx, dy);
      const sp = 260 * sm * dt;
      if (d <= sp) {
        this.x = this.home.x;
        this.y = this.home.y;
        this.setState("prowl", 3.8);
      } else {
        this.x += (dx / d) * sp;
        this.y += (dy / d) * sp;
      }
    }
  }
  backOff() {
    this.spot = (this.spot + 1 + Math.floor(Math.random() * 3)) % PROWL.length;
    this.home = { ...PROWL[this.spot] };
    this.setState("return", 0);
  }
  onExtra(target) {
    if (target === this.dodge) {
      this.dodged = true;
      this.dodge.alive = false;
      this.dodge = null;
      sfx.select();
    }
  }
  complete(target) {
    if (target === this.main) this.hit(this.state === "dazed" ? 2 : 1);
    else this.onExtra(target);
  }
  drawExtras(ctx, typist) {
    if (this.state === "dazed") {
      for (let i = 0; i < 3; i++) {
        const a = this.t * 4 + (i * Math.PI * 2) / 3;
        ctx.fillStyle = "#ffd23f";
        ctx.fillRect(Math.round((this.x + Math.cos(a) * 40) / 3) * 3, Math.round((this.y - 60 + Math.sin(a) * 10) / 3) * 3, 6, 6);
      }
      text(ctx, "DAZED! x2", this.x, this.y - 90, { scale: 2, color: "#ffd23f", align: "center" });
    }
    if (this.dodge) {
      text(ctx, "DODGE!", CAT_X, this.dodge.y - 22, { scale: 2, color: "#ff4d6d", align: "center" });
      wordLabel(ctx, this.dodge.word, CAT_X, this.dodge.y, { typed: typist.progressFor(this.dodge), locked: typist.isLocked(this.dodge), scale: 3, color: "#ffd6dd" });
    }
    if (this.state === "warn") pixelRing(ctx, this.x, this.y, 70 + Math.sin(this.t * 20) * 6, "#ff4d6d", 3, 6);
  }
}
