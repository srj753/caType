// App shell: screens, input, the main loop. URL flags for testing:
//   ?wave=N   start arcade at wave N      ?speed=N  run the clock N times faster
//   ?bot=WPM  let a bot play at that speed (&err=0.05 for typos)
//   ?mode=endless&diff=hard  jump straight into endless
import { W, H, COLORS } from "./config.js";
import { load, save } from "./save.js";
import { Play } from "./play.js";
import { Title } from "./screens/title.js";
import { Shop } from "./screens/shop.js";
import { Help, Scores, GameOver } from "./screens/info.js";
import { setMuted, isMuted, music, sfx } from "./audio.js";
import { text } from "./font.js";

const params = new URLSearchParams(location.search);

class App {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.ctx.imageSmoothingEnabled = false;
    this.data = load();
    setMuted(!!this.data.muted);
    this.paused = false;
    this.timeScale = Number(params.get("speed")) || 1;
    this.go("title");
    this.last = performance.now();
    // The hidden phone-keyboard input feeds letters through its own "input" event.
    addEventListener("keydown", (e) => {
      if (e.target && e.target.id === "touch-kb") return;
      this.onKey(e);
    });
    addEventListener("blur", () => {
      if (this.screen instanceof Play && !this.screen.over) this.setPaused(true);
    });
    requestAnimationFrame((t) => this.frame(t));
    const startWave = Number(params.get("wave"));
    if (startWave) this.startPlay({ mode: "arcade", startWave });
    else if (params.get("mode") === "endless") this.startPlay({ mode: "endless", difficulty: params.get("diff") || "normal" });
  }

  persist() {
    save(this.data);
  }

  go(name) {
    this.paused = false;
    music.pause(false);
    if (name === "title") {
      music.stop();
      this.screen = new Title(this);
    } else if (name === "shop") this.screen = new Shop(this);
    else if (name === "help") this.screen = new Help(this);
    else if (name === "scores") this.screen = new Scores(this);
  }

  startPlay(opts) {
    this.paused = false;
    this.screen = new Play(this, opts);
    this.persist();
  }

  toGameOver(play) {
    this.persist();
    this.screen = new GameOver(this, play);
  }

  toggleMute() {
    this.data.muted = !isMuted();
    setMuted(this.data.muted);
    this.persist();
  }

  setPaused(p) {
    this.paused = p;
    music.pause(p);
  }

  onKey(e) {
    // Keep the browser from scrolling or opening quick-find while typing.
    if ([" ", "Backspace", "Tab", "'", "/", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) e.preventDefault();
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    const s = this.screen;
    if (!(s instanceof Play)) return s.key(e);

    if (this.paused) {
      if (e.key === "Escape") this.setPaused(false);
      else if (e.key.toLowerCase() === "q") this.go("title");
      else if (e.key === "Tab") this.toggleMute();
      return;
    }
    if (s.over) return;
    if (s.pickChoices) {
      if (["1", "2", "3"].includes(e.key)) s.choose(Number(e.key) - 1);
      return;
    }
    if (e.key === "Escape") return this.setPaused(true);
    if (e.key === "Backspace") return s.cancelTyping();
    if (["1", "2", "3", "4"].includes(e.key)) return s.usePowerup(["shield", "apocalypse", "heal", "freeze"][Number(e.key) - 1]);
    if (e.key === "Tab") return this.toggleMute();
    if (e.key.length === 1) {
      const ch = e.key.toLowerCase();
      if (/[a-z ]/.test(ch)) s.typeChar(ch);
    }
  }

  frame(t) {
    let dt = Math.max(0, Math.min(0.05, (t - this.last) / 1000));
    this.last = t;
    dt *= this.timeScale;
    const s = this.screen;
    if (!(s instanceof Play && this.paused)) s.update(dt);
    if (this.bot && s instanceof Play && !this.paused) this.bot.update(dt, s);
    s.draw(this.ctx);
    if (s instanceof Play && this.paused) this.drawPause();
    requestAnimationFrame((tt) => this.frame(tt));
  }

  drawPause() {
    const c = this.ctx;
    c.fillStyle = "rgba(18,12,28,0.78)";
    c.fillRect(0, 0, W, H);
    text(c, "PAUSED", W / 2, 250, { scale: 6, color: COLORS.gold, align: "center" });
    text(c, "esc: resume    q: quit to menu", W / 2, 340, { scale: 2, color: COLORS.text, align: "center" });
    text(c, `tab: sound ${isMuted() ? "off" : "on"}`, W / 2, 372, { scale: 2, color: COLORS.dim, align: "center" });
  }
}

// Fit the canvas to the window while keeping the 9:7 shape.
function fit(canvas) {
  const s = Math.min(innerWidth / W, innerHeight / H);
  canvas.style.width = `${Math.floor(W * s)}px`;
  canvas.style.height = `${Math.floor(H * s)}px`;
}

const canvas = document.getElementById("game");
fit(canvas);
addEventListener("resize", () => fit(canvas));
if (window.visualViewport) visualViewport.addEventListener("resize", () => fit(canvas));
const app = new App(canvas);
window.app = app;

// Phones and tablets: tapping the game opens the on-screen keyboard and feeds its letters in.
const touchKb = document.getElementById("touch-kb");
canvas.addEventListener("pointerdown", (e) => {
  if (e.pointerType === "touch" || e.pointerType === "pen") touchKb.focus();
});
touchKb.addEventListener("input", (e) => {
  const send = (key) => app.onKey({ key, preventDefault() {}, ctrlKey: false, metaKey: false, altKey: false, repeat: false });
  if (e.inputType === "deleteContentBackward") send("Backspace");
  else if (e.data) for (const ch of e.data) send(ch);
  touchKb.value = "";
});
touchKb.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === "Escape" || e.key === "Backspace") app.onKey(e);
});

if (params.get("bot")) {
  import("./debug/bot.js").then(({ Bot }) => (app.bot = new Bot(Number(params.get("bot")) || 60, Number(params.get("err") || 0.02))));
}
