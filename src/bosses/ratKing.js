// RAT KING: drifts side to side. Every hit sends 2 rats at you; he also calls rats on a timer.
import { Boss } from "./base.js";
import { W } from "../config.js";

export class RatKing extends Boss {
  constructor(play, level) {
    super(play, { name: "RAT KING", theme: "ratKing", sprite: "ratKing", hp: 8, level });
    this.tip = "every hit sends rats. keep them off you";
    this.home = { x: W / 2, y: 215 };
    this.callT = 5;
  }
  act(dt) {
    this.x = W / 2 + Math.sin(this.t * 0.55) * 230;
    this.callT -= dt * this.speedMult;
    if (this.callT <= 0) {
      this.callT = 5.5;
      if (this.minionCount("rat") < 4) this.spawnMinion("rat", this.x, this.y + 30);
    }
  }
  onHit() {
    this.spawnMinion("rat", this.x - 40, this.y + 30);
    this.spawnMinion("rat", this.x + 40, this.y + 30);
  }
}
