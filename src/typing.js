// The one place that decides what a keypress means.
// Rules:
//  - Not locked: the key picks the target whose word starts with it (closest / highest priority wins).
//  - Locked: the right next letter advances; a wrong letter is a miss and the word resets to 0.
//  - Progress lives only here, so no target can keep stale progress after a miss.
import { dist } from "./util.js";
import { CAT_X, CAT_Y } from "./config.js";

export class Typist {
  constructor() {
    this.target = null;
    this.typed = 0;
  }

  // How many letters of t are typed (same-word group members share the progress).
  progressFor(t) {
    if (!this.target) return 0;
    if (t === this.target) return this.typed;
    if (t.groupable && this.target.groupable && t.word === this.target.word && t.targetable) return this.typed;
    return 0;
  }

  isLocked(t) {
    return this.progressFor(t) > 0;
  }

  cancel() {
    this.target = null;
    this.typed = 0;
  }

  // Returns { kind: "hit" | "complete" | "miss", target }
  key(ch, targets) {
    if (this.target && !this.target.targetable) this.cancel();

    if (this.target) {
      const t = this.target;
      if (t.word[this.typed] === ch) {
        this.typed++;
        if (this.typed >= t.word.length) {
          this.cancel();
          return { kind: "complete", target: t };
        }
        return { kind: "hit", target: t };
      }
      this.cancel();
      return { kind: "miss", target: t };
    }

    const cands = targets.filter((t) => t.targetable && t.word && t.word[0] === ch);
    if (!cands.length) return { kind: "miss", target: null };
    cands.sort((a, b) => (b.priority || 0) - (a.priority || 0) || dist(a.x, a.y, CAT_X, CAT_Y) - dist(b.x, b.y, CAT_X, CAT_Y));
    const t = cands[0];
    if (t.word.length === 1) return { kind: "complete", target: t };
    this.target = t;
    this.typed = 1;
    return { kind: "hit", target: t };
  }
}
