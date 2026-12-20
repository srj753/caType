// The playing state: waves, spawning, typing, power-ups, damage, bosses.
import { W, H, CAT_X, CAT_Y, PLAYER, WAVES, POWERUPS, POWERUP_ORDER, COLORS } from "./config.js";
import { Cat } from "./entities/cat.js";
import { Enemy, ENEMY_TYPES } from "./entities/enemy.js";
import { FX } from "./entities/fx.js";
import { Typist } from "./typing.js";
import { enemyWord } from "./words.js";
import { makeBoss } from "./bosses/index.js";
import { sfx, music } from "./audio.js";
import { drawFloor, wordLabel, pixelRing } from "./render.js";
import { drawHud, drawBossBar, drawBanner, drawPick, drawDanger } from "./hud.js";
import { rand, randInt, pick, chance, dist, shuffle } from "./util.js";

const ENDLESS = {
  normal: { speed: 1, interval: 1 },
  hard: { speed: 1.25, interval: 0.8 },
  insane: { speed: 1.55, interval: 0.62 },
};

export class Play {
  constructor(app, { mode = "arcade", startWave = 1, difficulty = "normal" } = {}) {
    this.app = app;
    this.mode = mode;
    this.difficulty = difficulty;
    this.cat = new Cat(CAT_X, CAT_Y, { breed: app.data.breed, keyboard: app.data.keyboard, cosmetic: app.data.cosmetic });
    this.fx = new FX();
    this.typist = new Typist();
    this.enemies = [];
    this.boss = null;
    this.bossCount = Math.floor((startWave - 1) / WAVES.bossEvery);
    this.hp = PLAYER.maxHp;
    this.shield = 0; // HP the shield can still absorb
    this.shieldT = 0;
    this.freezeT = 0;
    this.score = 0;
    this.coinsEarned = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.keys = 0;
    this.correct = 0;
    this.wordsDone = 0;
    this.time = 0;
    this.pending = []; // delayed kills for group chains: { t, enemy }
    this.powerCooldown = 0;
    this.over = false;
    this.wave = startWave;
    this.banner = null;
    this.pickChoices = null;
    this.endlessBossT = 120;
    this.bossIntroT = 0;
    this.bossDeadT = 0;
    this.clearT = 0;
    this.easyWave = false;
    this.startWave(startWave);
    music.play("calm");
  }

  // ---------- helpers ----------
  get frozen() {
    return this.freezeT > 0;
  }

  aliveEnemies() {
    return this.enemies.filter((e) => e.alive);
  }

  targets() {
    const t = this.aliveEnemies();
    if (this.boss && this.boss.alive) t.push(...this.boss.targets());
    return t;
  }

  usedLetters() {
    const s = new Set();
    for (const e of this.enemies) if (e.alive && e.word) s.add(e.word[0]);
    if (this.boss && this.boss.alive) {
      if (this.boss.main.word) s.add(this.boss.main.word[0]);
      for (const t of this.boss.extraTargets()) if (t.alive && t.word) s.add(t.word[0]);
    }
    return s;
  }

  get virtualWave() {
    // Endless mode ramps by time instead of waves.
    return this.mode === "endless" ? 1 + Math.floor(this.time / 35) : this.wave;
  }

  get speedMult() {
    const v = this.virtualWave;
    let m = Math.min(WAVES.maxSpeedMult, 1 + (v - 1) * WAVES.speedPerWave);
    if (this.mode === "endless") m *= ENDLESS[this.difficulty].speed;
    return m;
  }

  get wpm() {
    const mins = this.time / 60;
    return mins > 0.05 ? Math.round(this.correct / 5 / mins) : 0;
  }

  get accuracy() {
    return this.keys ? Math.round((this.correct / this.keys) * 100) : 100;
  }

  // ---------- waves ----------
  startWave(n) {
    this.wave = n;
    this.easyNow = !!this.easyWave;
    this.easyWave = false;
    if (this.mode === "endless") {
      this.toSpawn = Infinity;
      this.spawnT = 1.5;
      this.banner = { title: "ENDLESS", sub: this.difficulty.toUpperCase(), t: 2 };
      return;
    }
    if (n % WAVES.bossEvery === 0) {
      this.toSpawn = 0;
      this.bossIntroT = 2.4;
      this.banner = { title: "BOSS INCOMING", sub: `WAVE ${n}`, t: 2.4, color: COLORS.red };
      sfx.bossIntro();
      music.play("boss");
      return;
    }
    this.toSpawn = Math.min(WAVES.maxCount, WAVES.baseCount + (n - 1) * WAVES.countPerWave);
    this.spawnT = 1.6;
    this.banner = { title: `WAVE ${n}`, sub: n === 1 ? "TYPE THE WORDS" : "", t: 1.8 };
    sfx.wave();
  }

  spawnInterval() {
    const v = this.virtualWave;
    let ms = Math.max(WAVES.minInterval, WAVES.baseInterval - (v - 1) * WAVES.intervalPerWave);
    if (this.mode === "endless") ms *= ENDLESS[this.difficulty].interval;
    return ms / 1000;
  }

  chooseType() {
    const v = this.virtualWave;
    const w = {
      mouse: 10,
      bat: v >= 2 ? 3 : 0,
      ghost: v >= 4 ? 2 : 0,
      fire: v >= 3 ? 1.1 : 0,
      ice: v >= 3 ? 0.9 : 0,
      bomb: v >= 5 ? 1 : 0,
      beetle: v >= 6 ? 1.2 : 0,
      heal: v >= 3 && this.hp < PLAYER.maxHp ? 0.8 : 0,
    };
    let r = Math.random() * Object.values(w).reduce((a, b) => a + b, 0);
    for (const [k, v2] of Object.entries(w)) if ((r -= v2) <= 0) return k;
    return "mouse";
  }

  edgeSpawn() {
    const side = randInt(0, 3);
    if (side === 0) return { x: rand(60, W - 60), y: -24 };
    if (side === 1) return { x: W + 30, y: rand(140, H - 40) };
    if (side === 2) return { x: rand(60, W - 60), y: H + 24 };
    return { x: -30, y: rand(140, H - 40) };
  }

  spawnEnemy(type, { x = null, y = null, short = false, word = null, minion = false } = {}) {
    const p = x === null ? this.edgeSpawn() : { x, y };
    const w = word || enemyWord(this.virtualWave, this.usedLetters(), { short: short || this.easyNow || ENEMY_TYPES[type].short });
    if (!w) return null;
    const speed = WAVES.baseSpeed * (minion ? Math.max(1, this.speedMult * 0.9) : this.speedMult);
    const e = new Enemy(type, w, p.x, p.y, speed);
    this.enemies.push(e);
    return e;
  }

  spawnTick() {
    if (this.toSpawn <= 0) return;
    const v = this.virtualWave;
    // Same-word group: 2-4 mice with one word. One word kills them all.
    if (v >= 3 && this.toSpawn >= 2 && chance(WAVES.groupChance)) {
      const n = Math.min(randInt(2, 4), this.toSpawn);
      const w = enemyWord(v, this.usedLetters(), { short: this.easyNow });
      if (w) {
        const sides = shuffle([0, 1, 2, 3]);
        for (let i = 0; i < n; i++) {
          const s = sides[i % 4];
          const pos = s === 0 ? { x: rand(80, W - 80), y: -24 } : s === 1 ? { x: W + 30, y: rand(160, H - 60) } : s === 2 ? { x: rand(80, W - 80), y: H + 24 } : { x: -30, y: rand(160, H - 60) };
          this.spawnEnemy("mouse", { ...pos, word: w });
        }
        this.toSpawn -= n;
        return;
      }
    }
    if (this.spawnEnemy(this.chooseType())) this.toSpawn--;
    if (v >= 5 && this.toSpawn > 0 && chance(WAVES.pairChance) && this.spawnEnemy(this.chooseType())) this.toSpawn--;
  }

  // ---------- typing ----------
  typeChar(ch) {
    if (this.over || this.pickChoices) return;
    const targets = this.targets();
    // Typing at an empty screen (between waves, during banners) isn't a miss.
    if (!this.typist.target && !targets.some((t) => t.targetable)) return;
    const r = this.typist.key(ch, targets);
    this.keys++;
    if (r.kind === "miss") return this.miss(r.target);
    this.correct++;
    this.cat.tap();
    sfx.key(this.typist.typed);
    const t = r.target;
    this.fx.shot(CAT_X + (this.cat.paw === 1 ? -30 : 30), CAT_Y + 40, t.x, t.y);
    this.fx.sparkle(t.x, t.y - 10, COLORS.typed, 2);
    if (r.kind === "complete") this.complete(t);
  }

  cancelTyping() {
    this.typist.cancel();
  }

  miss(target) {
    sfx.miss();
    this.combo = 0;
    this.fx.pop(CAT_X, CAT_Y - 80, "MISS", COLORS.red, 2);
    if (target) this.fx.sparkle(target.x, target.y, COLORS.red, 4);
    this.damage(PLAYER.missDamage, "miss", true);
  }

  complete(t) {
    this.wordsDone++;
    this.combo++;
    this.maxCombo = Math.max(this.maxCombo, this.combo);
    if (this.combo > 0 && this.combo % 10 === 0) {
      this.cat.cheer();
      this.fx.pop(CAT_X, CAT_Y - 110, `${this.combo} COMBO!`, COLORS.gold, 3);
    }
    if (t.kind === "enemy" && t.armor > 0 && !this.frozen) {
      // Armored: this word only cracks the shell. Give it a fresh word.
      t.armor--;
      t.flashT = 0.15;
      t.word = null;
      t.word = enemyWord(this.virtualWave, this.usedLetters()) || "crack";
      sfx.block();
      this.fx.burst(t.x, t.y, ["#3fa86b", "#9ef0b8"], 10, 160);
      this.fx.pop(t.x, t.y - 36, "CRACK!", "#9ef0b8", 2);
      this.score += 10 * this.mult;
      return;
    }
    if (t.kind === "enemy") {
      // Everyone with the same word goes down together.
      const group = this.aliveEnemies().filter((e) => e.word === t.word && e.targetable);
      if (this.frozen) {
        for (const e of group) {
          e.marked = true;
          this.fx.sparkle(e.x, e.y, "#ffffff", 5);
        }
        sfx.select();
        return;
      }
      this.killEnemy(t, "typed");
      group.filter((e) => e !== t).forEach((e, i) => this.pending.push({ t: 0.08 * (i + 1), enemy: e, cause: "group" }));
      if (group.length > 1) this.fx.pop(t.x, t.y - 40, `x${group.length} GROUP!`, COLORS.cyan, 2);
      return;
    }
    if (this.boss && t.owner === this.boss) {
      this.score += t.word.length * 15 * this.mult;
      this.boss.complete(t);
    }
  }

  get mult() {
    return 1 + Math.min(3, Math.floor(this.combo / 5) * 0.5);
  }

  killEnemy(e, cause = "typed") {
    if (!e.alive) return;
    e.alive = false;
    const pts = Math.round(e.word.length * 10 * this.mult);
    this.score += pts;
    this.addCoins(cause === "typed" || cause === "group" ? 1 : 0);
    this.fx.burst(e.x, e.y, e.cfg.colors, 14, 200);
    this.fx.pop(e.x, e.y - 24, `+${pts}`, COLORS.gold);
    sfx.kill(this.combo);
    if (cause === "typed" && !e.cfg.friendly && chance(WAVES.dropChance)) {
      const id = pick(POWERUP_ORDER);
      this.app.data.powerups[id] = (this.app.data.powerups[id] || 0) + 1;
      this.fx.pop(e.x, e.y - 48, `+1 ${POWERUPS[id].name.toUpperCase()}`, COLORS.cyan, 2);
      sfx.coin();
    }
    const fx = e.cfg.onKill;
    if (fx === "fire") {
      sfx.boom();
      this.fx.ring(e.x, e.y, 10, 150, "#ff9a3d", 0.4);
      for (const o of this.aliveEnemies()) if (dist(o.x, o.y, e.x, e.y) < 150) this.pending.push({ t: 0.12, enemy: o, cause: "fire" });
    } else if (fx === "bomb") {
      sfx.boom();
      this.fx.shake(10, 0.35);
      this.fx.ring(e.x, e.y, 10, 200, "#ffe066", 0.45);
      for (const o of this.aliveEnemies()) if (dist(o.x, o.y, e.x, e.y) < 200) this.pending.push({ t: 0.1, enemy: o, cause: "bomb" });
    } else if (fx === "ice") {
      this.freeze(3);
    } else if (fx === "heal") {
      this.heal(15);
    }
  }

  addCoins(n) {
    if (n <= 0) return;
    this.coinsEarned += n;
    this.app.data.coins += n;
  }

  // ---------- health ----------
  damage(n, source = "", fromMiss = false) {
    if (this.over || n <= 0) return;
    if (this.shield > 0) {
      const a = Math.min(this.shield, n);
      this.shield -= a;
      n -= a;
      sfx.block();
      this.fx.ring(CAT_X, CAT_Y, 50, 80, "#3fa7ff", 0.25);
      if (this.shield <= 0) this.shieldT = 0;
      if (n <= 0) return;
    }
    this.hp -= n;
    if (!fromMiss) {
      this.combo = 0;
      this.cat.hurt();
      this.fx.shake(8, 0.25);
      sfx.hurt();
      this.fx.pop(CAT_X + rand(-20, 20), CAT_Y - 60, `-${n}`, COLORS.red, 3);
    }
    if (this.hp <= 0) {
      this.hp = 0;
      this.gameOver();
    }
  }

  heal(n) {
    this.hp = Math.min(PLAYER.maxHp, this.hp + n);
    sfx.heal();
    this.fx.pop(CAT_X, CAT_Y - 90, `+${n} HP`, "#7cf29a", 2);
    this.fx.burst(CAT_X, CAT_Y, ["#7cf29a", "#ffffff"], 10, 120);
  }

  freeze(sec) {
    this.freezeT = Math.max(this.freezeT, sec);
    sfx.freeze();
    this.fx.ring(CAT_X, CAT_Y, 20, 500, "#9be7ff", 0.6);
  }

  shatterMarked() {
    const marked = this.enemies.filter((e) => e.alive && e.marked);
    if (!marked.length) return;
    sfx.shatter();
    this.fx.shake(6, 0.2);
    marked.forEach((e) => {
      e.marked = false;
      this.killEnemy(e, "group");
      this.fx.burst(e.x, e.y, ["#ffffff", "#9be7ff"], 10, 220);
    });
    if (marked.length > 1) this.fx.pop(CAT_X, CAT_Y - 130, `SHATTER x${marked.length}!`, COLORS.cyan, 3);
  }

  // ---------- power-ups ----------
  usePowerup(id) {
    if (this.over || this.pickChoices) return;
    const inv = this.app.data.powerups;
    if (!inv[id] || this.powerCooldown > 0) {
      sfx.denied();
      return;
    }
    inv[id]--;
    this.powerCooldown = 0.8;
    this.app.persist();
    if (id === "shield") {
      this.shield = 40;
      this.shieldT = 15;
      sfx.shield();
    } else if (id === "apocalypse") {
      sfx.boom();
      this.fx.shake(14, 0.5);
      this.fx.ring(CAT_X, CAT_Y, 20, 700, "#ffe066", 0.6);
      this.aliveEnemies().forEach((e, i) => this.pending.push({ t: 0.03 * i, enemy: e, cause: "apocalypse" }));
      if (this.boss && this.boss.alive && !this.boss.entering) this.boss.hit(1);
    } else if (id === "heal") {
      this.heal(30);
    } else if (id === "freeze") {
      this.freeze(6);
    }
  }

  // ---------- bosses ----------
  onBossDefeated(boss) {
    sfx.bossDown();
    music.play("calm");
    this.fx.shake(16, 0.7);
    for (let i = 0; i < 4; i++) this.fx.burst(boss.x + rand(-40, 40), boss.y + rand(-40, 40), ["#ffd23f", "#ffffff", "#ff7eb6", "#7be0ff"], 20, 300);
    this.aliveEnemies().forEach((e, i) => this.pending.push({ t: 0.05 * i, enemy: e, cause: "bossdown" }));
    let bonus = 40 + 20 * this.bossCount;
    const trophies = this.app.data.trophies || (this.app.data.trophies = []);
    const first = !trophies.includes(boss.spriteKey);
    if (first) {
      trophies.push(boss.spriteKey);
      bonus += 100;
    }
    this.addCoins(bonus);
    this.app.persist();
    this.score += 1000 * (1 + boss.level);
    this.typist.cancel();
    this.bossCount++;
    this.bossDeadT = 2.2;
    this.banner = { title: `${boss.name} DEFEATED`, sub: first ? `FIRST WIN! TROPHY + ${bonus} COINS` : `+${bonus} COINS`, t: 2.4, color: COLORS.gold };
    this.heal(25);
  }

  // ---------- reward pick between waves ----------
  makePick() {
    const pool = [
      { id: "shield", label: "SHIELD", desc: "+1 shield" },
      { id: "apocalypse", label: "APOCALYPSE", desc: "+1 apocalypse" },
      { id: "heal", label: "HEAL", desc: "+1 heal" },
      { id: "freeze", label: "FREEZE", desc: "+1 freeze" },
      { id: "hp", label: "PATCH UP", desc: "+25 HP now" },
      { id: "coins", label: "COINS", desc: "+30 coins" },
      { id: "frenzy", label: "FRENZY", desc: "start next wave at x2" },
      { id: "easy", label: "EASY WORDS", desc: "next wave: short words" },
    ];
    this.pickChoices = shuffle(pool).slice(0, 3);
  }

  choose(i) {
    const c = this.pickChoices && this.pickChoices[i];
    if (!c) return;
    if (POWERUPS[c.id]) this.app.data.powerups[c.id] = (this.app.data.powerups[c.id] || 0) + 1;
    else if (c.id === "hp") this.heal(25);
    else if (c.id === "coins") this.addCoins(30);
    else if (c.id === "frenzy") this.combo = Math.max(this.combo, 10);
    else if (c.id === "easy") this.easyWave = true;
    sfx.buy();
    this.app.persist();
    this.pickChoices = null;
    this.startWave(this.wave + 1);
  }

  // ---------- game over ----------
  gameOver() {
    if (this.over) return;
    this.over = true;
    this.typist.cancel();
    sfx.gameOver();
    music.stop();
    this.cat.hurt();
    this.overT = 1.6;
    this.app.data.bestWave = Math.max(this.app.data.bestWave || 0, this.wave);
    this.app.persist();
  }

  // ---------- touch ----------
  tap(x, y) {
    if (this.over) return;
    if (this.pickChoices) {
      if (y > 250 && y < 490) this.choose(Math.max(0, Math.min(2, Math.round((x - W / 2) / 250) + 1)));
      return;
    }
    if (x > W - 80 && y > 50 && y < 110) return this.app.setPaused(true);
    if (y > H - 64 && x < 230) {
      const i = Math.floor((x - 4) / 52);
      if (i >= 0 && i < POWERUP_ORDER.length) this.usePowerup(POWERUP_ORDER[i]);
    }
  }

  // ---------- update ----------
  update(dt) {
    this.fx.update(dt);
    this.cat.update(dt);
    if (this.banner) {
      this.banner.t -= dt;
      if (this.banner.t <= 0) this.banner = null;
    }
    if (this.over) {
      this.overT -= dt;
      if (this.overT <= 0) this.app.toGameOver(this);
      return;
    }
    if (this.pickChoices) return;
    this.time += dt;
    this.powerCooldown = Math.max(0, this.powerCooldown - dt);

    if (this.shieldT > 0) {
      this.shieldT -= dt;
      if (this.shieldT <= 0) this.shield = 0;
    }
    if (this.freezeT > 0) {
      this.freezeT -= dt;
      if (this.freezeT <= 0) {
        this.freezeT = 0;
        this.shatterMarked();
      }
    }

    // Delayed kills (group chains, blasts, apocalypse).
    for (const p of this.pending) p.t -= dt;
    const due = this.pending.filter((p) => p.t <= 0);
    this.pending = this.pending.filter((p) => p.t > 0);
    for (const p of due) this.killEnemy(p.enemy, p.cause);

    // Enemies
    for (const e of this.enemies) {
      if (e.update(dt, this.frozen) === "reached") {
        e.alive = false;
        if (e.cfg.friendly) {
          this.fx.burst(e.x, e.y, e.cfg.colors, 8, 100);
        } else {
          this.fx.burst(e.x, e.y, ["#ff4d6d", "#ffffff"], 10, 160);
          this.damage(e.cfg.dmg, e.type);
        }
      }
    }
    this.enemies = this.enemies.filter((e) => e.alive || this.pending.some((p) => p.enemy === e));

    // Boss
    if (this.boss) {
      if (this.boss.alive) this.boss.update(dt, this.frozen);
      else if (this.bossDeadT > 0) {
        this.bossDeadT -= dt;
        if (this.bossDeadT <= 0) {
          this.bossDeadT = 0;
          this.boss = null;
          if (this.mode === "arcade") this.makePick();
        }
      }
    }
    if (this.bossIntroT > 0) {
      this.bossIntroT -= dt;
      if (this.bossIntroT <= 0) {
        this.bossIntroT = 0;
        this.boss = makeBoss(this, this.bossCount);
        this.banner = { title: this.boss.name, sub: this.boss.tip || "", t: 3.2, color: COLORS.red, y: 520 };
      }
    }

    // Spawning
    if (this.mode === "endless") {
      this.endlessBossT -= dt;
      if (this.endlessBossT <= 0 && !this.boss) {
        this.endlessBossT = 120;
        this.boss = makeBoss(this, this.bossCount);
        sfx.bossIntro();
        music.play("boss");
        this.banner = { title: this.boss.name, sub: this.boss.tip || "", t: 3.2, color: COLORS.red, y: 520 };
      }
      if (!this.boss) {
        this.spawnT -= dt;
        if (this.spawnT <= 0) {
          this.spawnT = this.spawnInterval();
          this.spawnTick();
        }
      }
    } else if (this.toSpawn > 0 && !this.frozen) {
      this.spawnT -= dt;
      if (this.spawnT <= 0) {
        this.spawnT = this.spawnInterval();
        this.spawnTick();
      }
    } else if (this.toSpawn <= 0 && !this.boss && !(this.bossIntroT > 0) && this.wave % WAVES.bossEvery !== 0) {
      // Normal wave cleared?
      if (!this.aliveEnemies().length && !this.pending.length && !(this.clearT > 0)) {
        this.clearT = 1.4;
        this.banner = { title: "WAVE CLEAR", sub: `+${5 + this.wave} COINS`, t: 1.4, color: COLORS.typed };
        this.addCoins(5 + this.wave);
        sfx.wave();
      }
    }
    if (this.clearT > 0) {
      this.clearT -= dt;
      if (this.clearT <= 0) {
        this.clearT = 0;
        this.makePick();
      }
    }
  }

  // Corner brackets around whatever you're typing at.
  drawReticle(ctx) {
    const t = this.typist.target;
    if (!t || !t.targetable) return;
    const r = t.kind === "enemy" ? 30 : t.tag === "main" ? 66 : 0;
    if (!r) return;
    const x = Math.round(t.x / 3) * 3, y = Math.round(t.y / 3) * 3;
    const pulse = Math.round(Math.sin(this.time * 12) * 1) * 3;
    const R = r + pulse, L = 12;
    ctx.fillStyle = COLORS.typed;
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const cx = x + sx * R, cy = y + sy * R;
      ctx.fillRect(sx < 0 ? cx : cx - L, cy - (sy < 0 ? 0 : 3), L, 3);
      ctx.fillRect(cx - (sx < 0 ? 0 : 3), sy < 0 ? cy : cy - L, 3, L);
    }
  }

  // ---------- draw ----------
  draw(ctx) {
    const [ox, oy] = this.fx.offset();
    ctx.save();
    ctx.translate(ox, oy);
    drawFloor(ctx);

    const ents = this.enemies.filter((e) => e.alive).sort((a, b) => a.y - b.y);
    for (const e of ents) if (e.y < this.cat.y) e.draw(ctx, this.frozen);
    this.cat.draw(ctx, 4);
    if (this.shield > 0) {
      const blink = this.shieldT < 3 && Math.floor(this.shieldT * 6) % 2 === 0;
      if (!blink) pixelRing(ctx, CAT_X, CAT_Y + 4, 88 + Math.sin(this.time * 4) * 3, "#3fa7ff", 6, 6);
    }
    for (const e of ents) if (e.y >= this.cat.y) e.draw(ctx, this.frozen);
    if (this.boss) this.boss.draw(ctx);
    this.drawReticle(ctx);

    if (this.frozen) {
      ctx.fillStyle = "rgba(155,231,255,0.10)";
      ctx.fillRect(-10, -10, W + 20, H + 20);
    }
    this.fx.draw(ctx);

    // Labels on top so words are always readable. Locked word drawn last.
    const placed = [];
    const lockedFirst = (a, b) => (this.typist.isLocked(a) ? 1 : 0) - (this.typist.isLocked(b) ? 1 : 0);
    for (const e of ents.slice().sort(lockedFirst)) {
      if (e.marked) continue;
      let y = e.labelY();
      // Nudge labels that would overlap one already placed.
      for (const p of placed) if (Math.abs(p.x - e.x) < (p.w + e.word.length * 12) / 2 && Math.abs(p.y - y) < 20) y = p.y + 20;
      const r = wordLabel(ctx, e.word, e.x, y, { typed: this.typist.progressFor(e), locked: this.typist.isLocked(e), color: e.cfg.friendly ? "#ffc2d1" : COLORS.text });
      placed.push(r);
    }
    if (this.boss && this.boss.alive) this.boss.drawExtras(ctx, this.typist);
    ctx.restore();

    if (!this.over) drawDanger(ctx, this.hp, this.time);
    drawHud(ctx, this);
    if (this.boss && this.boss.alive) drawBossBar(ctx, this.boss, this.typist);
    if (this.banner) drawBanner(ctx, this.banner);
    if (this.pickChoices) drawPick(ctx, this.pickChoices, this.app.data.powerups, this.app.touch);
    else if (this.app.touch && !this.over) {
      // Pause button for touch screens (no Esc key on the iPad keyboard).
      ctx.fillStyle = "rgba(18,12,28,0.6)";
      ctx.fillRect(W - 66, 62, 48, 42);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(W - 54, 72, 9, 24);
      ctx.fillRect(W - 39, 72, 9, 24);
    }
  }
}
