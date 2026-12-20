// SHADOW TYPER: blinks between spots around the room and sends shadow mice in packs.
import { Boss } from "./base.js";
import { W, H } from "../config.js";
import { sfx } from "../audio.js";

const SPOTS = [
  { x: 200, y: 215 }, { x: W - 200, y: 215 }, { x: W / 2, y: 200 },
  { x: 150, y: 545 }, { x: W - 150, y: 545 },
];

export class ShadowTyper extends Boss {
  constructor(play, level) {
    super(play, { name: "SHADOW TYPER", theme: "shadowTyper", sprite: "shadowTyper", hp: 9, level });
    this.tip = "he blinks around. his word stays up top";
    this.spot = 2;
    this.home = SPOTS[this.spot];
    this.blinkT = 5.5;
    this.fade = 0; // >0 while blinking out/in
    this.packT = 4;
  }
  act(dt) {
    this.blinkT -= dt * this.speedMult;
    if (this.blinkT <= 0 && this.fade === 0) {
      this.fade = 0.8;
      sfx.warn();
    }
    if (this.fade > 0) {
      const before = this.fade;
      this.fade = Math.max(0, this.fade - dt);
      if (before > 0.4 && this.fade <= 0.4) {
        let n;
        do n = Math.floor(Math.random() * SPOTS.length); while (n === this.spot);
        this.spot = n;
        this.x = SPOTS[n].x;
        this.y = SPOTS[n].y;
        this.play.fx.burst(this.x, this.y, ["#3a2c52", "#e14cff"], 14, 160);
      }
      this.alpha = this.fade > 0.4 ? (this.fade - 0.4) / 0.4 : 1 - this.fade / 0.4;
      if (this.fade === 0) {
        this.alpha = 1;
        this.blinkT = 5;
      }
    }
    this.packT -= dt * this.speedMult;
    if (this.packT <= 0) {
      this.packT = 8;
      const n = Math.min(3, 5 - this.minionCount("shadow"));
      for (let i = 0; i < n; i++) this.spawnMinion("shadow", null, null, { short: false });
    }
  }
}
