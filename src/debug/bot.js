// Test bot: types the most urgent word at a set speed, with a small error rate.
// Used by headless playtests (?bot=WPM). Not loaded in normal play.
import { CAT_X, CAT_Y } from "../config.js";

export class Bot {
  constructor(wpm = 60, errorRate = 0.02) {
    this.cps = (wpm * 5) / 60;
    this.err = errorRate;
    this.acc = 0;
    this.usedPower = 0;
  }
  urgency(t) {
    // Prefer prompts with timers (spells, dodges), then whatever is closest.
    if (t.tag === "spell" || t.tag === "dodge") return -1e6;
    if (t.tag === "fake") return 1e9; // never type the fake on purpose
    return Math.hypot(t.x - CAT_X, t.y - CAT_Y) - (t.priority || 0) * 50;
  }
  update(dt, play) {
    if (play.over) return;
    if (play.pickChoices) {
      play.choose(0);
      return;
    }
    // Panic button: use a heal or freeze when low.
    if (play.hp < 35 && play.powerCooldown <= 0) {
      const inv = play.app.data.powerups;
      if (inv.heal > 0) play.usePowerup("heal");
      else if (inv.shield > 0 && play.shield <= 0) play.usePowerup("shield");
    }
    this.acc += dt * this.cps;
    while (this.acc >= 1) {
      this.acc -= 1;
      const ty = play.typist;
      let target = ty.target;
      if (!target) {
        const ts = play.targets().filter((t) => t.targetable && t.word && t.tag !== "fake");
        if (!ts.length) return;
        ts.sort((a, b) => this.urgency(a) - this.urgency(b));
        target = ts[0];
        // Make sure our first letter picks this target (it will: first letters are unique).
      }
      const want = ty.target ? target.word[ty.typed] : target.word[0];
      if (Math.random() < this.err) play.typeChar(want === "q" ? "z" : "q");
      else play.typeChar(want);
    }
  }
}
