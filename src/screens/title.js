// Title screen. Type a menu word to pick it.
import { W, H, COLORS } from "../config.js";
import { text } from "../font.js";
import { drawFloor, sprite, blit } from "../render.js";
import { Cat } from "../entities/cat.js";
import { WordMenu } from "./menu.js";
import { ENEMY_SPRITES } from "../sprites/enemies.js";
import { icon } from "../hud.js";
import { isMuted } from "../audio.js";
import { BOSS_INFO } from "../bosses/index.js";
import { BOSS_SPRITES } from "../sprites/bosses.js";

export class Title {
  constructor(app) {
    this.app = app;
    this.t = 0;
    this.cat = new Cat(W / 2, 400, { breed: app.data.breed, keyboard: app.data.keyboard, cosmetic: app.data.cosmetic });
    this.sub = null;
    this.menu = new WordMenu([
      { word: "arcade", hint: "waves + a boss every 4 waves", action: () => app.startPlay({ mode: "arcade" }) },
      { word: "endless", hint: "no breaks. how long can you last?", action: () => this.openEndless() },
      { word: "shop", hint: "cats, keyboards, hats, power-ups", action: () => app.go("shop") },
      { word: "scores", hint: "local leaderboard", action: () => app.go("scores") },
      { word: "help", hint: "how to play", action: () => app.go("help") },
    ]);
    // Mice that wander across the title for flavor.
    this.mice = [0, 1, 2].map((i) => ({ x: -60 - i * 300, y: 590 + i * 30, sp: 50 + i * 15 }));
  }
  openEndless() {
    const app = this.app;
    this.sub = new WordMenu(
      ["normal", "hard", "insane"].map((d) => ({ word: d, action: () => app.startPlay({ mode: "endless", difficulty: d }) })).concat([{ word: "back", action: () => (this.sub = null) }])
    );
  }
  key(e) {
    if (e.key === "Escape" && this.sub) {
      this.sub = null;
      return;
    }
    if (e.key === "Tab") {
      this.app.toggleMute();
      return;
    }
    (this.sub || this.menu).key(e);
  }
  tap(x, y) {
    if ((this.sub || this.menu).tap(x, y)) return;
    if (x > W - 140 && y < 60) this.app.toggleMute();
  }
  update(dt) {
    this.t += dt;
    this.cat.update(dt);
    if (Math.random() < dt * 2) this.cat.tap();
    for (const m of this.mice) {
      m.x += m.sp * dt;
      if (m.x > W + 60) m.x = -60;
    }
  }
  // Row of boss heads: bright if beaten, dark silhouette if not.
  drawTrophies(ctx) {
    const won = this.app.data.trophies || [];
    if (!won.length) return;
    const gap = 70, x0 = W / 2 - (gap * (BOSS_INFO.length - 1)) / 2;
    BOSS_INFO.forEach((b, i) => {
      const s = BOSS_SPRITES[b.sprite];
      const have = won.includes(b.sprite);
      const pal = have ? s.pal : Object.fromEntries(Object.keys(s.pal).map((k) => [k, "#3a2f4d"]));
      blit(ctx, sprite(s.frames[0], pal, `trophy:${b.sprite}:${have}`), x0 + i * gap, 295, b.sprite === "imposter" ? 1 : 2);
    });
    text(ctx, `BOSSES BEATEN ${won.length}/${BOSS_INFO.length}`, W / 2, 336, { scale: 1, color: COLORS.dim, align: "center" });
  }

  draw(ctx) {
    drawFloor(ctx);
    const mouse = ENEMY_SPRITES.mouse;
    for (const m of this.mice) blit(ctx, sprite(mouse.frames[Math.floor(this.t * 6 + m.y) % 2], mouse.pal, `en:mouse:${Math.floor(this.t * 6 + m.y) % 2}`), m.x, m.y, 3);
    const bob = Math.round(Math.sin(this.t * 2) * 2) * 3;
    text(ctx, "CaType", W / 2 + 6, 70 + bob + 6, { scale: 10, color: "#2a1838", outline: "#2a1838", align: "center" });
    text(ctx, "CaType", W / 2, 70 + bob, { scale: 10, color: COLORS.pink, align: "center" });
    text(ctx, "a typing game with a cat in it", W / 2, 180, { scale: 2, color: COLORS.dim, align: "center" });
    this.drawTrophies(ctx);
    this.cat.draw(ctx, 4);
    if (this.sub) {
      text(ctx, "endless: pick a difficulty", W / 2, 500, { scale: 2, color: COLORS.cyan, align: "center" });
      this.sub.draw(ctx, W / 2, 530, 30, 2);
    } else {
      text(ctx, this.app.touch ? "type a word or tap one" : "type a word to choose", W / 2, 230, { scale: 2, color: COLORS.cyan, align: "center" });
      this.menu.hintY = H - 40;
      this.menu.draw(ctx, W / 2, 486, 36, 3);
    }
    icon(ctx, "coin", 24, 22, 2);
    text(ctx, `${this.app.data.coins}`, 38, 15, { scale: 2, color: "#ffe9a0" });
    if (this.app.data.bestWave) text(ctx, `BEST WAVE ${this.app.data.bestWave}`, W - 16, 15, { scale: 2, color: COLORS.dim, align: "right" });
    text(ctx, `${this.app.touch ? "tap" : "tab"}: sound ${isMuted() ? "off" : "on"}`, W - 16, 40, { scale: this.app.touch ? 2 : 1, color: COLORS.dim, align: "right" });
  }
}
