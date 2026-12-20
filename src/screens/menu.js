// A menu you drive by typing the option's word (or arrows + Enter).
import { text } from "../font.js";
import { COLORS } from "../config.js";
import { sfx } from "../audio.js";

export class WordMenu {
  constructor(options) {
    this.options = options; // [{ word, action, hint? }]
    this.typed = "";
    this.sel = 0;
  }
  key(e) {
    const k = e.key;
    if (k === "ArrowDown" || k === "ArrowRight") {
      this.sel = (this.sel + 1) % this.options.length;
      this.typed = "";
      sfx.select();
      return true;
    }
    if (k === "ArrowUp" || k === "ArrowLeft") {
      this.sel = (this.sel + this.options.length - 1) % this.options.length;
      this.typed = "";
      sfx.select();
      return true;
    }
    if (k === "Enter") {
      this.options[this.sel].action();
      return true;
    }
    if (k === "Backspace") {
      this.typed = this.typed.slice(0, -1);
      return true;
    }
    if (/^[a-z]$/i.test(k)) {
      const next = this.typed + k.toLowerCase();
      const i = this.options.findIndex((o) => o.word.startsWith(next));
      if (i < 0) {
        this.typed = "";
        sfx.denied();
        return true;
      }
      this.typed = next;
      this.sel = i;
      sfx.key(next.length);
      if (this.options[i].word === next) {
        this.typed = "";
        this.options[i].action();
      }
      return true;
    }
    return false;
  }
  // Touch: tap an option to pick it.
  tap(x, y) {
    const r = (this.rects || []).find((r) => x >= r.x0 && x <= r.x1 && y >= r.y0 && y <= r.y1);
    if (!r) return false;
    this.sel = r.i;
    this.typed = "";
    this.options[r.i].action();
    return true;
  }
  draw(ctx, cx, y, gap = 34, scale = 3) {
    this.rects = this.options.map((o, i) => {
      const w = Math.max(o.word.length * 6 * scale, 120) + 40;
      return { i, x0: cx - w / 2, x1: cx + w / 2, y0: y + i * gap - 6, y1: y + i * gap + 9 * scale + 6 };
    });
    this.options.forEach((o, i) => {
      const sel = i === this.sel;
      const typed = sel ? this.typed.length : 0;
      const yy = y + i * gap;
      if (sel) text(ctx, ">", cx - (o.word.length * 6 * scale) / 2 - 8 * scale, yy, { scale, color: COLORS.gold });
      text(ctx, o.word, cx, yy, { scale, align: "center", color: (j) => (j < typed ? COLORS.typed : sel ? COLORS.gold : COLORS.text) });
      if (sel && o.hint && this.hintY) text(ctx, o.hint, cx, this.hintY, { scale: 2, align: "center", color: COLORS.dim });
    });
  }
}
