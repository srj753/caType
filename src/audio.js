// Chiptune sound effects and music, all synthesized with WebAudio (no audio files).

let ac = null;
let sfxBus = null;
let musicBus = null;
let muted = false;

function ctx() {
  if (!ac) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ac = new AC();
    sfxBus = ac.createGain();
    sfxBus.gain.value = 0.28;
    sfxBus.connect(ac.destination);
    musicBus = ac.createGain();
    musicBus.gain.value = 0.11;
    musicBus.connect(ac.destination);
  }
  if (ac.state === "suspended") ac.resume();
  return ac;
}

// iPad/iPhone only allow audio after a touch, so call this from tap handlers.
export function unlockAudio() {
  ctx();
}

export function setMuted(m) {
  muted = m;
  if (!ac) return;
  sfxBus.gain.value = m ? 0 : 0.28;
  musicBus.gain.value = m ? 0 : 0.11;
}
export function isMuted() {
  return muted;
}

// One blip: frequency sweep with a quick envelope.
function tone({ f0, f1 = f0, dur = 0.1, type = "square", vol = 0.5, delay = 0, bus = "sfx" }) {
  const a = ctx();
  if (!a || muted) return;
  const t = a.currentTime + delay;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(f1, 20), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g);
  g.connect(bus === "sfx" ? sfxBus : musicBus);
  o.start(t);
  o.stop(t + dur + 0.02);
}

let noiseBuf = null;
function noise({ dur = 0.2, vol = 0.4, delay = 0, hp = 600 }) {
  const a = ctx();
  if (!a || muted) return;
  if (!noiseBuf) {
    noiseBuf = a.createBuffer(1, a.sampleRate, a.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const t = a.currentTime + delay;
  const s = a.createBufferSource();
  s.buffer = noiseBuf;
  const f = a.createBiquadFilter();
  f.type = "highpass";
  f.frequency.value = hp;
  const g = a.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f);
  f.connect(g);
  g.connect(sfxBus);
  s.start(t);
  s.stop(t + dur + 0.02);
}

export const sfx = {
  key(i = 0) {
    tone({ f0: 660 + (i % 8) * 40, f1: 700 + (i % 8) * 40, dur: 0.04, vol: 0.18, type: "square" });
  },
  miss() {
    tone({ f0: 180, f1: 90, dur: 0.14, vol: 0.35, type: "sawtooth" });
  },
  kill(combo = 1) {
    const base = 520 * Math.pow(1.06, Math.min(combo, 12));
    tone({ f0: base, f1: base * 2, dur: 0.09, vol: 0.3 });
    tone({ f0: base * 1.5, f1: base * 3, dur: 0.08, vol: 0.18, delay: 0.05 });
  },
  pop() {
    noise({ dur: 0.08, vol: 0.25, hp: 1500 });
  },
  hurt() {
    tone({ f0: 300, f1: 60, dur: 0.25, vol: 0.4, type: "sawtooth" });
    noise({ dur: 0.15, vol: 0.2, hp: 300 });
  },
  boom() {
    noise({ dur: 0.5, vol: 0.5, hp: 80 });
    tone({ f0: 120, f1: 30, dur: 0.5, vol: 0.5, type: "triangle" });
  },
  freeze() {
    for (let i = 0; i < 5; i++) tone({ f0: 1200 + i * 220, dur: 0.12, vol: 0.15, type: "triangle", delay: i * 0.04 });
  },
  shatter() {
    noise({ dur: 0.3, vol: 0.4, hp: 2500 });
    for (let i = 0; i < 4; i++) tone({ f0: 2000 - i * 200, dur: 0.08, vol: 0.12, type: "triangle", delay: i * 0.03 });
  },
  heal() {
    [523, 659, 784, 1046].forEach((f, i) => tone({ f0: f, dur: 0.12, vol: 0.2, type: "triangle", delay: i * 0.06 }));
  },
  shield() {
    tone({ f0: 300, f1: 900, dur: 0.3, vol: 0.25, type: "triangle" });
  },
  block() {
    tone({ f0: 900, f1: 500, dur: 0.12, vol: 0.25, type: "square" });
  },
  coin() {
    tone({ f0: 988, dur: 0.06, vol: 0.2 });
    tone({ f0: 1318, dur: 0.12, vol: 0.2, delay: 0.06 });
  },
  wave() {
    [392, 523, 659, 784].forEach((f, i) => tone({ f0: f, dur: 0.14, vol: 0.25, delay: i * 0.09 }));
  },
  bossIntro() {
    [110, 104, 98, 92].forEach((f, i) => tone({ f0: f, dur: 0.35, vol: 0.4, type: "sawtooth", delay: i * 0.3 }));
  },
  bossHit() {
    tone({ f0: 200, f1: 80, dur: 0.18, vol: 0.4, type: "square" });
    noise({ dur: 0.12, vol: 0.3, hp: 500 });
  },
  bossDown() {
    noise({ dur: 0.9, vol: 0.5, hp: 60 });
    [523, 659, 784, 1046, 1318].forEach((f, i) => tone({ f0: f, dur: 0.2, vol: 0.25, delay: 0.3 + i * 0.1 }));
  },
  warn() {
    tone({ f0: 880, dur: 0.08, vol: 0.25 });
    tone({ f0: 880, dur: 0.08, vol: 0.25, delay: 0.14 });
  },
  select() {
    tone({ f0: 740, dur: 0.05, vol: 0.2 });
  },
  buy() {
    [660, 880, 1320].forEach((f, i) => tone({ f0: f, dur: 0.08, vol: 0.2, delay: i * 0.05 }));
  },
  denied() {
    tone({ f0: 220, dur: 0.12, vol: 0.25, type: "square" });
    tone({ f0: 180, dur: 0.14, vol: 0.25, type: "square", delay: 0.1 });
  },
  gameOver() {
    [392, 330, 262, 196].forEach((f, i) => tone({ f0: f, dur: 0.3, vol: 0.3, type: "triangle", delay: i * 0.22 }));
  },
};

// ---- Music: a tiny step sequencer with lookahead scheduling ----
const SONGS = {
  calm: {
    bpm: 112,
    // scale degrees per 16th step; null = rest
    lead: [0, null, 4, null, 7, null, 4, null, 9, null, 7, null, 4, null, 2, null, 0, null, 4, null, 7, null, 9, null, 7, null, 4, 2, 0, null, null, null],
    bass: [0, null, null, null, 0, null, null, null, -3, null, null, null, -3, null, null, null, -5, null, null, null, -5, null, null, null, -1, null, null, null, -1, null, null, null],
    root: 261.63,
  },
  boss: {
    bpm: 150,
    lead: [0, 0, 3, null, 0, 0, 7, null, 6, null, 3, null, 0, null, 10, 7, 0, 0, 3, null, 0, 0, 7, null, 8, 7, 6, null, 3, null, null, null],
    bass: [0, null, 0, null, 0, null, 0, null, -2, null, -2, null, -2, null, -2, null, -4, null, -4, null, -4, null, -4, null, -5, null, -5, null, -7, null, -7, null],
    root: 220,
  },
};

let song = null;
let step = 0;
let nextTime = 0;
let timer = null;
let paused = false;
const semis = (root, n) => root * Math.pow(2, n / 12);

function schedule() {
  const a = ac;
  if (!a || !song) return;
  const stepDur = 60 / song.bpm / 4;
  while (nextTime < a.currentTime + 0.12) {
    if (!paused && !muted) {
      const i = step % song.lead.length;
      const l = song.lead[i];
      const b = song.bass[i];
      const delay = Math.max(0, nextTime - a.currentTime);
      if (l !== null) tone({ f0: semis(song.root * 2, l), dur: stepDur * 1.6, vol: 0.32, type: "square", delay, bus: "music" });
      if (b !== null) tone({ f0: semis(song.root / 2, b), dur: stepDur * 3, vol: 0.5, type: "triangle", delay, bus: "music" });
    }
    nextTime += stepDur;
    step++;
  }
}

export const music = {
  play(name) {
    const a = ctx();
    if (!a) return;
    if (song === SONGS[name] && timer) return;
    song = SONGS[name];
    step = 0;
    nextTime = a.currentTime + 0.05;
    paused = false;
    if (!timer) timer = setInterval(schedule, 25);
  },
  pause(p) {
    paused = p;
  },
  stop() {
    clearInterval(timer);
    timer = null;
    song = null;
  },
};
