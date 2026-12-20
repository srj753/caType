// On-screen info: score, coins, wave, HP, power-ups, boss bar, banners, reward pick.
import { W, H, PLAYER, POWERUPS, POWERUP_ORDER, COLORS } from "./config.js";
import { text } from "./font.js";
import { bar, sprite, blit, wordLabel } from "./render.js";
import { ICONS } from "./sprites/icons.js";

export function icon(ctx, name, cx, cy, s = 3, alpha = 1) {
  const i = ICONS[name];
  blit(ctx, sprite(i.grid, i.pal, "icon:" + name), cx, cy, s, { alpha });
}

export function drawHud(ctx, play) {
  text(ctx, `SCORE ${Math.floor(play.score)}`, 16, 14, { scale: 2, color: COLORS.gold });
  icon(ctx, "coin", 24, 46, 2);
  text(ctx, `${play.app.data.coins}`, 38, 39, { scale: 2, color: "#ffe9a0" });
  if (play.mode === "endless") {
    const s = Math.floor(play.time);
    text(ctx, `TIME ${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`, W - 16, 14, { scale: 2, color: COLORS.cyan, align: "right" });
  } else {
    text(ctx, `WAVE ${play.wave}`, W - 16, 14, { scale: 2, color: COLORS.cyan, align: "right" });
  }
  if (play.mode === "arcade" && play.toSpawn !== undefined && !play.boss) {
    const left = play.toSpawn + play.aliveEnemies().length;
    if (left > 0) text(ctx, `${left} LEFT`, W - 16, 38, { scale: 2, color: COLORS.dim, align: "right" });
  }

  // HP bar, bottom center
  const bw = 260, bx = W / 2 - bw / 2, by = H - 30;
  icon(ctx, "heart", bx - 22, by + 6, 3);
  const frac = play.hp / PLAYER.maxHp;
  bar(ctx, bx, by, bw, 12, frac, frac > 0.5 ? "#7cf29a" : frac > 0.25 ? "#ffd23f" : "#ff4d6d");
  if (play.shield > 0) {
    ctx.fillStyle = "#3fa7ff";
    ctx.fillRect(bx, by - 9, Math.round(bw * (play.shield / 40)), 5);
  }
  text(ctx, `${Math.ceil(play.hp)}`, bx + bw + 12, by - 2, { scale: 2, color: COLORS.text });

  // Power-ups, bottom left
  POWERUP_ORDER.forEach((id, i) => {
    const n = play.app.data.powerups[id] || 0;
    const x = 30 + i * 52, y = H - 34;
    icon(ctx, id, x, y, 3, n > 0 ? 1 : 0.3);
    text(ctx, POWERUPS[id].key, x - 18, y - 24, { scale: 1, color: COLORS.dim });
    text(ctx, `${n}`, x + 12, y + 6, { scale: 1, color: n > 0 ? COLORS.text : COLORS.dim });
  });

  // Speed + accuracy, bottom right
  text(ctx, `${play.wpm} WPM  ${play.accuracy}%`, W - 16, H - 28, { scale: 2, color: COLORS.dim, align: "right" });
  if (play.combo >= 3) {
    const m = play.mult;
    text(ctx, `COMBO ${play.combo}${m > 1 ? `  x${m}` : ""}`, W - 16, H - 52, { scale: 2, color: m > 1 ? COLORS.gold : COLORS.text, align: "right" });
  }
  if (play.frozen) text(ctx, `FROZEN ${Math.ceil(play.freezeT)}`, W / 2, play.boss ? 122 : 40, { scale: 2, color: "#9be7ff", align: "center" });
}

export function drawBossBar(ctx, boss, typist) {
  text(ctx, boss.name, W / 2, 40, { scale: 2, color: COLORS.red, align: "center" });
  const bw = 360, bx = W / 2 - bw / 2;
  bar(ctx, bx, 62, bw, 10, boss.hp / boss.maxHp, "#ff4d6d");
  ctx.fillStyle = COLORS.ink;
  for (let i = 1; i < boss.maxHp; i++) ctx.fillRect(Math.round(bx + (bw * i) / boss.maxHp) - 1, 62, 3, 10);
  const w = boss.barWord();
  if (w) {
    wordLabel(ctx, w.word, W / 2, 84, { typed: typist.progressFor(w), locked: typist.isLocked(w), scale: 3 });
  } else {
    const hint = boss.theme === "imposter" ? "WHICH ONE IS REAL?" : boss.theme === "demon" ? "BREAK THE ORBS" : "";
    if (hint) text(ctx, hint, W / 2, 88, { scale: 2, color: COLORS.dim, align: "center" });
  }
}

export function drawBanner(ctx, b) {
  const a = Math.min(1, b.t / 0.3);
  const y = b.y || 268;
  ctx.globalAlpha = a;
  ctx.fillStyle = "rgba(18,12,28,0.7)";
  ctx.fillRect(0, y, W, 84);
  text(ctx, b.title, W / 2, y + 14, { scale: 4, color: b.color || COLORS.text, align: "center" });
  if (b.sub) text(ctx, b.sub, W / 2, y + 58, { scale: 2, color: COLORS.dim, align: "center" });
  ctx.globalAlpha = 1;
}

// Red pulsing edges when HP is low.
export function drawDanger(ctx, hp, t) {
  if (hp > 25) return;
  const a = (0.18 + 0.14 * Math.sin(t * 8)) * (1 - hp / 30);
  ctx.fillStyle = `rgba(255,40,70,${a.toFixed(3)})`;
  for (let i = 0; i < 4; i++) {
    const d = 12 + i * 12;
    ctx.fillRect(0, 0, W, d);
    ctx.fillRect(0, H - d, W, d);
    ctx.fillRect(0, 0, d, H);
    ctx.fillRect(W - d, 0, d, H);
  }
}

export function drawPick(ctx, choices, inv, touch = false) {
  ctx.fillStyle = "rgba(18,12,28,0.82)";
  ctx.fillRect(0, 0, W, H);
  text(ctx, "PICK A REWARD", W / 2, 180, { scale: 4, color: COLORS.gold, align: "center" });
  text(ctx, touch ? "tap one (or press 1, 2, 3)" : "press 1, 2 or 3", W / 2, 226, { scale: 2, color: COLORS.dim, align: "center" });
  choices.forEach((c, i) => {
    const cx = W / 2 + (i - 1) * 250;
    text(ctx, `${i + 1}`, cx, 290, { scale: 3, color: COLORS.cyan, align: "center" });
    const ic = ICONS[c.id] ? c.id : { hp: "heart", coins: "coin", frenzy: "frenzy", easy: "easy" }[c.id] || "coin";
    icon(ctx, ic, cx, 360, 5);
    text(ctx, c.label, cx, 410, { scale: 2, color: COLORS.text, align: "center" });
    text(ctx, c.desc, cx, 436, { scale: 2, color: COLORS.dim, align: "center" });
    if (POWERUPS[c.id]) text(ctx, `have ${inv[c.id] || 0}`, cx, 462, { scale: 1, color: COLORS.dim, align: "center" });
  });
}
