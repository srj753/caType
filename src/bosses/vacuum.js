// THE VACUUM: rolls toward you. Every word you hit it with shoves it back. Reach you = big hit.
import { Boss } from "./base.js";
import { W, CAT_X, CAT_Y } from "../config.js";
import { sfx } from "../audio.js";

export class Vacuum extends Boss {
  constructor(play, level) {
    super(play, { name: "THE VACUUM", theme: "vacuum", sprite: "vacuum", hp: 10, level });
    this.tip = "each word shoves it back. dont let it reach you";
    this.side = Math.random() < 0.5 ? -1 : 1;
    this.startDist = 360;
    this.home = { x: CAT_X + this.side * this.startDist, y: CAT_Y - 10 };
    this.enterFrom = { x: this.side < 0 ? -100 : W + 100, y: CAT_Y - 10 };
    this.x = this.enterFrom.x;
    this.y = this.enterFrom.y;
    this.dustT = 3;
    this.knock = 0;
  }
  act(dt) {
    // Knockback animation, then creep forward.
    if (this.knock > 0) {
      const step = Math.min(this.knock, 600 * dt);
      this.x += this.side * step;
      this.knock -= step;
    } else {
      this.x -= this.side * 18 * this.speedMult * dt;
    }
    const lim = CAT_X + this.side * this.startDist;
    if (this.side > 0) this.x = Math.min(this.x, lim);
    else this.x = Math.max(this.x, lim);
    if (Math.abs(this.x - CAT_X) < 125) {
      this.play.damage(20, "vacuum");
      this.knock = this.startDist - 125;
      sfx.boom();
      this.play.fx.shake(12, 0.4);
    }
    this.dustT -= dt * this.speedMult;
    if (this.dustT <= 0) {
      this.dustT = 4.5;
      if (this.minionCount("dust") < 5) this.spawnMinion("dust", this.x + this.side * 20, this.y + 40);
    }
  }
  onHit() {
    this.knock += 85;
  }
}
