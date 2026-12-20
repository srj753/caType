// Shop: buy and equip cats, keyboards, cosmetics; stock up on power-ups.
import { W, H, POWERUPS, POWERUP_ORDER, COLORS } from "../config.js";
import { text } from "../font.js";
import { drawFloor } from "../render.js";
import { drawCatRig } from "../entities/cat.js";
import { BREEDS, KEYBOARDS } from "../sprites/cat.js";
import { COSMETICS } from "../sprites/cosmetics.js";
import { icon } from "../hud.js";
import { sfx } from "../audio.js";

const TABS = [
  { id: "breeds", label: "CATS", items: BREEDS, equip: "breed" },
  { id: "keyboards", label: "KEYBOARDS", items: KEYBOARDS, equip: "keyboard" },
  { id: "cosmetics", label: "STYLE", items: COSMETICS, equip: "cosmetic" },
  { id: "powerups", label: "POWER-UPS", items: POWERUPS },
];

export class Shop {
  constructor(app) {
    this.app = app;
    this.tab = 0;
    this.sel = 0;
    this.msg = "";
    this.msgT = 0;
    this.t = 0;
  }
  get items() {
    const tab = TABS[this.tab];
    if (tab.id === "powerups") return POWERUP_ORDER.map((id) => ({ id, ...POWERUPS[id] }));
    return Object.entries(tab.items).map(([id, v]) => ({ id, ...v }));
  }
  say(m) {
    this.msg = m;
    this.msgT = 1.6;
  }
  key(e) {
    const d = this.app.data;
    const tab = TABS[this.tab];
    const items = this.items;
    if (e.key === "Escape") return this.app.go("title");
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      this.tab = (this.tab + (e.key === "ArrowRight" ? 1 : TABS.length - 1)) % TABS.length;
      this.sel = 0;
      sfx.select();
      return;
    }
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      this.sel = (this.sel + (e.key === "ArrowDown" ? 1 : items.length - 1)) % items.length;
      sfx.select();
      return;
    }
    if (e.key !== "Enter" && e.key !== " ") return;
    const it = items[this.sel];
    if (tab.id === "powerups") {
      if (d.coins < it.cost) return this.deny();
      d.coins -= it.cost;
      d.powerups[it.id] = (d.powerups[it.id] || 0) + 1;
      sfx.buy();
      this.say(`bought ${it.name.toLowerCase()}`);
      return this.app.persist();
    }
    const owned = d.unlocked[tab.id].includes(it.id);
    if (!owned) {
      if (d.coins < it.cost) return this.deny();
      d.coins -= it.cost;
      d.unlocked[tab.id].push(it.id);
      sfx.buy();
      this.say(`unlocked ${it.name.toLowerCase()}`);
    } else sfx.select();
    d[tab.equip] = it.id;
    this.app.persist();
  }
  deny() {
    sfx.denied();
    this.say("not enough coins");
  }
  // Touch: tap a tab, tap an item to pick it, tap it again to buy or equip.
  tap(x, y) {
    const press = (key) => this.key({ key });
    if (y > H - 70 && x < 220) return this.app.go("title");
    for (const r of this.tabRects || []) if (x >= r.x0 && x <= r.x1 && y >= 84 && y <= 126) {
      this.tab = r.i;
      this.sel = 0;
      return;
    }
    if (x >= 30 && x <= 470) {
      const i = Math.floor((y - 142) / 40);
      if (i >= 0 && i < this.items.length) {
        if (i === this.sel) press("Enter");
        else this.sel = i;
      }
    }
  }
  update(dt) {
    this.t += dt;
    this.msgT = Math.max(0, this.msgT - dt);
  }
  draw(ctx) {
    drawFloor(ctx, false);
    ctx.fillStyle = "rgba(18,12,28,0.55)";
    ctx.fillRect(0, 0, W, H);
    const d = this.app.data;
    text(ctx, "SHOP", 40, 30, { scale: 4, color: COLORS.gold });
    icon(ctx, "coin", W - 150, 44, 3);
    text(ctx, `${d.coins}`, W - 130, 34, { scale: 3, color: "#ffe9a0" });

    // Tabs
    let x = 40;
    this.tabRects = [];
    TABS.forEach((t, i) => {
      this.tabRects.push({ i, x0: x - 8, x1: x + t.label.length * 12 + 8 });
      const on = i === this.tab;
      text(ctx, t.label, x, 96, { scale: 2, color: on ? COLORS.cyan : COLORS.dim });
      if (on) {
        ctx.fillStyle = COLORS.cyan;
        ctx.fillRect(x, 118, t.label.length * 12, 3);
      }
      x += t.label.length * 12 + 34;
    });

    // List
    const tab = TABS[this.tab];
    this.items.forEach((it, i) => {
      const y = 150 + i * 40;
      const on = i === this.sel;
      if (on) text(ctx, ">", 40, y, { scale: 2, color: COLORS.gold });
      if (tab.id === "powerups") icon(ctx, it.id, 78, y + 7, 2);
      text(ctx, it.name, tab.id === "powerups" ? 100 : 66, y, { scale: 2, color: on ? COLORS.gold : COLORS.text });
      let status;
      if (tab.id === "powerups") status = `${it.cost}c  have ${d.powerups[it.id] || 0}`;
      else if (d[tab.equip] === it.id) status = "EQUIPPED";
      else if (d.unlocked[tab.id].includes(it.id)) status = "owned";
      else status = it.cost ? `${it.cost}c` : "free";
      text(ctx, status, 440, y, { scale: 2, color: status === "EQUIPPED" ? COLORS.typed : d.coins >= it.cost || status === "owned" ? COLORS.dim : "#7a5566", align: "right" });
      if (tab.id === "powerups" && on) text(ctx, it.desc, 66, y + 22, { scale: 1, color: COLORS.dim });
    });

    // Preview with the highlighted item applied
    const it = this.items[this.sel];
    const look = { breed: d.breed, keyboard: d.keyboard, cosmetic: d.cosmetic };
    if (tab.equip) look[tab.equip] = it.id;
    drawCatRig(ctx, 680, 360, 6, { ...look, tail: Math.floor(this.t * 1.6) % 2, face: Math.sin(this.t * 1.3) > 0.97 ? "blink" : "idle" });
    if (this.msgT > 0) text(ctx, this.msg, 680, 520, { scale: 2, color: COLORS.gold, align: "center" });
    if (this.app.touch) {
      text(ctx, "< BACK", 40, H - 44, { scale: 3, color: COLORS.cyan });
      text(ctx, "tap to pick, tap again to buy", W - 40, H - 40, { scale: 2, color: COLORS.dim, align: "right" });
    } else text(ctx, "arrows: browse   enter: buy / equip   esc: back", W / 2, H - 40, { scale: 2, color: COLORS.dim, align: "center" });
  }
}
