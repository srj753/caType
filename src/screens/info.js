// Help, leaderboard, and game over screens.
import { W, H, COLORS, POWERUPS, POWERUP_ORDER } from "../config.js";
import { text } from "../font.js";
import { drawFloor, sprite, blit } from "../render.js";
import { ENEMY_SPRITES } from "../sprites/enemies.js";
import { icon } from "../hud.js";
import { loadScores, qualifies, addScore } from "../save.js";
import { WordMenu } from "./menu.js";
import { sfx } from "../audio.js";
import { BOSS_INFO } from "../bosses/index.js";
import { BOSS_SPRITES } from "../sprites/bosses.js";

function dim(ctx) {
  drawFloor(ctx, false);
  ctx.fillStyle = "rgba(18,12,28,0.72)";
  ctx.fillRect(0, 0, W, H);
}

export class Help {
  constructor(app) {
    this.app = app;
    this.t = 0;
    this.page = 0;
  }
  key(e) {
    if (e.key === "Escape") this.app.go("title");
    else if (e.key === "ArrowRight" || e.key === "ArrowLeft" || e.key === "Enter" || e.key === " ") {
      this.page = 1 - this.page;
      sfx.select();
    }
  }
  tap(x, y) {
    if (y > H - 70 && x < 220) return this.app.go("title");
    this.page = 1 - this.page;
    sfx.select();
  }
  update(dt) {
    this.t += dt;
  }
  backHint(ctx, keys) {
    if (this.app.touch) {
      text(ctx, "< BACK", 40, H - 44, { scale: 3, color: COLORS.cyan });
      text(ctx, "tap: next page", W - 30, H - 40, { scale: 2, color: COLORS.dim, align: "right" });
    } else text(ctx, keys, W - 30, H - 34, { scale: 2, color: COLORS.dim, align: "right" });
  }
  draw(ctx) {
    dim(ctx);
    if (this.page === 1) return this.drawBosses(ctx);
    text(ctx, "HOW TO PLAY", W / 2, 26, { scale: 4, color: COLORS.gold, align: "center" });
    const lines = [
      "type a word to beat the enemy carrying it",
      "your first letter picks the target. every word on",
      "screen starts with a different letter",
      "a wrong letter resets that word and costs 2 hp",
      "backspace drops your current word for free",
      "same word on a few enemies? one word kills them all",
      "esc pauses",
    ];
    lines.forEach((l, i) => text(ctx, l, 50, 84 + i * 24, { scale: 2, color: COLORS.text }));

    text(ctx, "ENEMIES", 50, 270, { scale: 2, color: COLORS.cyan });
    const ens = [
      ["mouse", "walks at you"],
      ["bat", "fast, zigzags"],
      ["ghost", "fades in and out"],
      ["fire", "kill it: burns neighbors"],
      ["ice", "kill it: freezes everyone"],
      ["bomb", "kill it: blows up neighbors"],
      ["heal", "kill it: +15 hp"],
      ["beetle", "two words: crack, then kill"],
    ];
    ens.forEach(([k, d], i) => {
      const col = i < 4 ? 0 : 1, row = i % 4;
      const x = 80 + col * 420, y = 316 + row * 46;
      const s = ENEMY_SPRITES[k];
      blit(ctx, sprite(s.frames[Math.floor(this.t * 5) % 2], s.pal, `en:${k}:${Math.floor(this.t * 5) % 2}`), x, y, 2);
      text(ctx, d, x + 34, y - 8, { scale: 2, color: COLORS.text });
    });

    text(ctx, "POWER-UPS (keys 1-4)", 50, 510, { scale: 2, color: COLORS.cyan });
    POWERUP_ORDER.forEach((id, i) => {
      const x = 80, y = 548 + i * 28;
      icon(ctx, id, x, y + 6, 2);
      text(ctx, `${POWERUPS[id].key}  ${POWERUPS[id].desc.toLowerCase()}`, x + 24, y, { scale: 2, color: COLORS.text });
    });
    this.backHint(ctx, "arrows: bosses   esc: back");
  }
  drawBosses(ctx) {
    text(ctx, "BOSSES", W / 2, 26, { scale: 4, color: COLORS.gold, align: "center" });
    text(ctx, "one shows up every 4 waves", W / 2, 70, { scale: 2, color: COLORS.dim, align: "center" });
    BOSS_INFO.forEach((b, i) => {
      const y = 128 + i * 76;
      const s = BOSS_SPRITES[b.sprite];
      const scale = b.sprite === "imposter" ? 2 : 2;
      blit(ctx, sprite(s.frames[0], s.pal, `boss:${b.sprite}`), 90, y + 18, scale);
      text(ctx, b.name, 150, y, { scale: 2, color: COLORS.red });
      text(ctx, b.tip, 150, y + 26, { scale: 2, color: COLORS.text });
      text(ctx, `wave ${(i + 1) * 4}`, W - 40, y, { scale: 2, color: COLORS.dim, align: "right" });
    });
    this.backHint(ctx, "arrows: back to basics   esc: menu");
  }
}

export class Scores {
  constructor(app) {
    this.app = app;
    this.list = loadScores();
  }
  key(e) {
    if (e.key === "Escape" || e.key === "Enter") this.app.go("title");
  }
  tap() {
    this.app.go("title");
  }
  update() {}
  draw(ctx) {
    dim(ctx);
    text(ctx, "TOP SCORES", W / 2, 40, { scale: 4, color: COLORS.gold, align: "center" });
    const cols = [90, 170, 470, 600, 740];
    ["#", "NAME", "SCORE", "WAVE", "WPM"].forEach((h, i) => text(ctx, h, cols[i], 120, { scale: 2, color: COLORS.cyan }));
    if (!this.list.length) text(ctx, "no scores yet. go play!", W / 2, 260, { scale: 2, color: COLORS.dim, align: "center" });
    this.list.forEach((s, i) => {
      const y = 160 + i * 38;
      const c = i === 0 ? COLORS.gold : COLORS.text;
      text(ctx, `${i + 1}`, cols[0], y, { scale: 2, color: c });
      text(ctx, s.name, cols[1], y, { scale: 2, color: c });
      text(ctx, `${s.score}`, cols[2], y, { scale: 2, color: c });
      text(ctx, s.mode === "endless" ? "inf" : `${s.wave}`, cols[3], y, { scale: 2, color: c });
      text(ctx, `${s.wpm || "-"}`, cols[4], y, { scale: 2, color: c });
    });
    text(ctx, this.app.touch ? "tap to go back" : "esc: back", W - 30, H - 34, { scale: 2, color: COLORS.dim, align: "right" });
  }
}

export class GameOver {
  constructor(app, play) {
    this.app = app;
    this.p = play;
    this.score = Math.floor(play.score);
    this.naming = qualifies(this.score);
    this.name = "";
    this.saved = false;
    this.t = 0;
    this.menu = new WordMenu([
      { word: "retry", action: () => app.startPlay({ mode: play.mode, difficulty: play.difficulty }) },
      { word: "menu", action: () => app.go("title") },
    ]);
  }
  key(e) {
    if (this.naming) {
      if (e.key === "Enter" && this.name.length) {
        addScore({ name: this.name, score: this.score, wave: this.p.wave, wpm: this.p.wpm, mode: this.p.mode });
        this.naming = false;
        this.saved = true;
        sfx.buy();
      } else if (e.key === "Backspace") this.name = this.name.slice(0, -1);
      else if (/^[a-z0-9]$/i.test(e.key) && this.name.length < 10) {
        this.name += e.key.toUpperCase();
        sfx.key(this.name.length);
      } else if (e.key === "Escape") this.naming = false;
      return;
    }
    if (e.key === "Escape") return this.app.go("title");
    this.menu.key(e);
  }
  tap(x, y) {
    if (!this.naming) this.menu.tap(x, y);
  }
  update(dt) {
    this.t += dt;
  }
  draw(ctx) {
    dim(ctx);
    const p = this.p;
    text(ctx, "GAME OVER", W / 2, 60, { scale: 6, color: COLORS.red, align: "center" });
    const rows = [
      ["SCORE", this.score],
      [p.mode === "endless" ? "SURVIVED" : "WAVE", p.mode === "endless" ? `${Math.floor(p.time / 60)}:${String(Math.floor(p.time % 60)).padStart(2, "0")}` : p.wave],
      ["SPEED", `${p.wpm} wpm`],
      ["ACCURACY", `${p.accuracy}%`],
      ["BEST COMBO", p.maxCombo],
      ["WORDS", p.wordsDone],
      ["BOSSES", p.bossCount],
      ["COINS EARNED", p.coinsEarned],
    ];
    rows.forEach(([k, v], i) => {
      text(ctx, k, W / 2 - 20, 160 + i * 32, { scale: 2, color: COLORS.dim, align: "right" });
      text(ctx, `${v}`, W / 2 + 20, 160 + i * 32, { scale: 2, color: COLORS.text });
    });
    if (this.naming) {
      text(ctx, "NEW HIGH SCORE! TYPE YOUR NAME", W / 2, 440, { scale: 2, color: COLORS.gold, align: "center" });
      const cursor = Math.floor(this.t * 2) % 2 ? "_" : " ";
      text(ctx, this.name + cursor, W / 2, 476, { scale: 4, color: COLORS.text, align: "center" });
      text(ctx, this.app.touch ? "tap here for the keyboard, return to save" : "enter to save", W / 2, 530, { scale: 2, color: COLORS.dim, align: "center" });
    } else {
      if (this.saved) text(ctx, "saved to the leaderboard", W / 2, 440, { scale: 2, color: COLORS.typed, align: "center" });
      this.menu.draw(ctx, W / 2, 500, 40, 3);
    }
  }
}
