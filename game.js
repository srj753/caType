// ========================================
// CATYPE
// Canvas-based typing game
// ========================================

// Audio Context for sound effects
let audioContext;
let masterVolume;
let musicVolume;
let backgroundMusicNodes = [];
let isMusicPlaying = false;

function initAudio() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
    masterVolume = audioContext.createGain();
    masterVolume.gain.value = 0.3; // Moderate master volume
    masterVolume.connect(audioContext.destination);

    // Separate volume for music
    musicVolume = audioContext.createGain();
    musicVolume.gain.value = 0.15; // Quiet background music
    musicVolume.connect(audioContext.destination);

    console.log("🔊 Audio initialized!");
  }

  // Always resume if suspended (browser autoplay policy)
  if (audioContext && audioContext.state === "suspended") {
    audioContext.resume();
  }
}

// Simple pleasant background music
const BackgroundMusic = {
  isBossMusic: false,
  currentLoop: null,

  // C major pentatonic scale - always sounds happy!
  normalNotes: [261.63, 293.66, 329.63, 392.0, 440.0], // C D E G A

  // Minor pentatonic for boss - more intense but not annoying
  bossNotes: [220.0, 246.94, 261.63, 329.63, 349.23], // A B C E F

  start() {
    if (isMusicPlaying) return;
    initAudio();
    isMusicPlaying = true;
    this.playLoop();
  },

  playLoop() {
    if (!isMusicPlaying) return;

    const startTime = audioContext.currentTime;
    const notes = this.isBossMusic ? this.bossNotes : this.normalNotes;
    const tempo = this.isBossMusic ? 0.3 : 0.5; // Faster when boss

    // Play a simple pleasant arpeggio
    for (let i = 0; i < 8; i++) {
      const noteIndex = i % notes.length;
      const time = startTime + i * tempo;
      this.playNote(notes[noteIndex], time, tempo * 0.8);
    }

    // Loop continues
    setTimeout(() => {
      if (isMusicPlaying) {
        this.playLoop();
      }
    }, 8 * tempo * 1000);
  },

  playNote(frequency, time, duration) {
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();

    osc.connect(gain);
    gain.connect(musicVolume);

    osc.type = "sine"; // Soft sine wave
    osc.frequency.setValueAtTime(frequency, time);

    // Gentle envelope
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(0.2, time + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.01, time + duration);

    osc.start(time);
    osc.stop(time + duration);

    backgroundMusicNodes.push({ osc, gain, stopTime: time + duration });
  },

  switchToBossMusic() {
    this.isBossMusic = true;
  },

  switchToNormalMusic() {
    this.isBossMusic = false;
  },

  stop() {
    isMusicPlaying = false;

    // Stop all currently playing music nodes
    backgroundMusicNodes.forEach((node) => {
      try {
        if (node.osc && node.osc.stop) {
          node.osc.stop();
        }
      } catch (e) {
        // Already stopped
      }
    });

    backgroundMusicNodes = [];
  },
};

// Sound effect functions
const SoundFX = {
  // Correct typing sound - soft satisfying click
  correctType() {
    initAudio();
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();

    osc.connect(gain);
    gain.connect(masterVolume);

    osc.type = "sine";
    osc.frequency.setValueAtTime(800, audioContext.currentTime);

    gain.gain.setValueAtTime(0.15, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      0.01,
      audioContext.currentTime + 0.05
    );

    osc.start(audioContext.currentTime);
    osc.stop(audioContext.currentTime + 0.05);
  },

  // Wrong typing sound - gentle error beep
  wrongType() {
    initAudio();
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();

    osc.connect(gain);
    gain.connect(masterVolume);

    osc.type = "sine";
    osc.frequency.setValueAtTime(200, audioContext.currentTime);

    gain.gain.setValueAtTime(0.2, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      0.01,
      audioContext.currentTime + 0.15
    );

    osc.start(audioContext.currentTime);
    osc.stop(audioContext.currentTime + 0.15);
  },

  // Enemy defeated - satisfying pop
  enemyDefeat() {
    initAudio();
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();

    osc.connect(gain);
    gain.connect(masterVolume);

    osc.type = "sine";
    osc.frequency.setValueAtTime(600, audioContext.currentTime);
    osc.frequency.exponentialRampToValueAtTime(
      300,
      audioContext.currentTime + 0.1
    );

    gain.gain.setValueAtTime(0.25, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      0.01,
      audioContext.currentTime + 0.1
    );

    osc.start(audioContext.currentTime);
    osc.stop(audioContext.currentTime + 0.1);
  },

  // Combo hit - pleasant rising tone
  comboHit(comboCount) {
    initAudio();
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();

    osc.connect(gain);
    gain.connect(masterVolume);

    osc.type = "sine";
    const baseFreq = 600 + comboCount * 50;
    osc.frequency.setValueAtTime(baseFreq, audioContext.currentTime);

    gain.gain.setValueAtTime(0.2, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      0.01,
      audioContext.currentTime + 0.08
    );

    osc.start(audioContext.currentTime);
    osc.stop(audioContext.currentTime + 0.08);
  },

  // Wave complete - cheerful melody
  waveComplete() {
    initAudio();
    const notes = [523.25, 659.25, 783.99]; // C, E, G

    notes.forEach((freq, i) => {
      const osc = audioContext.createOscillator();
      const gain = audioContext.createGain();

      osc.connect(gain);
      gain.connect(masterVolume);

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, audioContext.currentTime + i * 0.1);

      gain.gain.setValueAtTime(0.2, audioContext.currentTime + i * 0.1);
      gain.gain.exponentialRampToValueAtTime(
        0.01,
        audioContext.currentTime + i * 0.1 + 0.3
      );

      osc.start(audioContext.currentTime + i * 0.1);
      osc.stop(audioContext.currentTime + i * 0.1 + 0.3);
    });
  },

  // Reward granted - nice chime
  rewardGranted() {
    initAudio();
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();

    osc.connect(gain);
    gain.connect(masterVolume);

    osc.type = "sine";
    osc.frequency.setValueAtTime(1000, audioContext.currentTime);

    gain.gain.setValueAtTime(0.25, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      0.01,
      audioContext.currentTime + 0.4
    );

    osc.start(audioContext.currentTime);
    osc.stop(audioContext.currentTime + 0.4);
  },

  // Shield activated - warm protective sound
  shieldActivate() {
    initAudio();
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();

    osc.connect(gain);
    gain.connect(masterVolume);

    osc.type = "sine";
    osc.frequency.setValueAtTime(400, audioContext.currentTime);
    osc.frequency.exponentialRampToValueAtTime(
      500,
      audioContext.currentTime + 0.2
    );

    gain.gain.setValueAtTime(0.25, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      0.01,
      audioContext.currentTime + 0.3
    );

    osc.start(audioContext.currentTime);
    osc.stop(audioContext.currentTime + 0.3);
  },

  // Shield block - pleasant chime
  shieldBlock() {
    initAudio();
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();

    osc.connect(gain);
    gain.connect(masterVolume);

    osc.type = "square";
    osc.frequency.setValueAtTime(1400, audioContext.currentTime);
    osc.frequency.exponentialRampToValueAtTime(
      2000,
      audioContext.currentTime + 0.05
    );

    gain.gain.setValueAtTime(0.35, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      0.01,
      audioContext.currentTime + 0.08
    );

    osc.start(audioContext.currentTime);
    osc.stop(audioContext.currentTime + 0.08);
  },

  // Apocalypse - massive rumbling explosion with noise
  apocalypse() {
    initAudio();
    // Low rumble
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();

    osc.connect(gain);
    gain.connect(masterVolume);

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(600, audioContext.currentTime);
    osc.frequency.exponentialRampToValueAtTime(
      25,
      audioContext.currentTime + 0.8
    );

    gain.gain.setValueAtTime(0.5, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      0.01,
      audioContext.currentTime + 0.8
    );

    osc.start(audioContext.currentTime);
    osc.stop(audioContext.currentTime + 0.8);

    // Huge noise burst
    const bufferSize = audioContext.sampleRate * 0.6;
    const buffer = audioContext.createBuffer(
      1,
      bufferSize,
      audioContext.sampleRate
    );
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = audioContext.createBufferSource();
    const noiseGain = audioContext.createGain();
    noise.buffer = buffer;
    noise.connect(noiseGain);
    noiseGain.connect(masterVolume);
    noiseGain.gain.setValueAtTime(0.4, audioContext.currentTime);
    noiseGain.gain.exponentialRampToValueAtTime(
      0.01,
      audioContext.currentTime + 0.6
    );
    noise.start(audioContext.currentTime);
  },

  // Time freeze - dramatic slowdown
  timeFreeze() {
    initAudio();
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();

    osc.connect(gain);
    gain.connect(masterVolume);

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(3000, audioContext.currentTime);
    osc.frequency.exponentialRampToValueAtTime(
      80,
      audioContext.currentTime + 0.5
    );

    gain.gain.setValueAtTime(0.4, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      0.01,
      audioContext.currentTime + 0.5
    );

    osc.start(audioContext.currentTime);
    osc.stop(audioContext.currentTime + 0.5);
  },

  // Heal - bright power-up sound
  heal() {
    initAudio();
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C, E, G, high C

    notes.forEach((freq, i) => {
      const osc = audioContext.createOscillator();
      const gain = audioContext.createGain();

      osc.connect(gain);
      gain.connect(masterVolume);

      osc.type = "square";
      osc.frequency.setValueAtTime(freq, audioContext.currentTime + i * 0.04);

      gain.gain.setValueAtTime(0.25, audioContext.currentTime + i * 0.04);
      gain.gain.exponentialRampToValueAtTime(
        0.01,
        audioContext.currentTime + i * 0.04 + 0.25
      );

      osc.start(audioContext.currentTime + i * 0.04);
      osc.stop(audioContext.currentTime + i * 0.04 + 0.25);
    });
  },

  // Enemy collision - heavy impact
  damage() {
    initAudio();
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();

    osc.connect(gain);
    gain.connect(masterVolume);

    osc.type = "square";
    osc.frequency.setValueAtTime(200, audioContext.currentTime);
    osc.frequency.exponentialRampToValueAtTime(
      60,
      audioContext.currentTime + 0.25
    );

    gain.gain.setValueAtTime(0.45, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      0.01,
      audioContext.currentTime + 0.25
    );

    osc.start(audioContext.currentTime);
    osc.stop(audioContext.currentTime + 0.25);
  },

  // Game over - dramatic defeat sound
  gameOver() {
    initAudio();
    const notes = [523.25, 466.16, 392.0, 329.63, 261.63]; // C, A#, G, E, C descending

    notes.forEach((freq, i) => {
      const osc = audioContext.createOscillator();
      const gain = audioContext.createGain();

      osc.connect(gain);
      gain.connect(masterVolume);

      osc.type = "square";
      osc.frequency.setValueAtTime(freq, audioContext.currentTime + i * 0.15);

      gain.gain.setValueAtTime(0.3, audioContext.currentTime + i * 0.15);
      gain.gain.exponentialRampToValueAtTime(
        0.01,
        audioContext.currentTime + i * 0.15 + 0.6
      );

      osc.start(audioContext.currentTime + i * 0.15);
      osc.stop(audioContext.currentTime + i * 0.15 + 0.6);
    });
  },
};

// Configuration
const CONFIG = {
  canvas: {
    width: 900,
    height: 700,
  },
  cat: {
    maxHealth: 200, // Even more health!
    size: 80, // Bigger cat for more expressive details!
  },
  enemy: {
    baseSpeed: 0.35, // Slower enemies (was 0.5)
    spawnInterval: 2500, // Slower spawning (was 2000)
    size: 40,
  },
  boss: {
    spawnEveryWaves: 4, // Boss every 4 waves
    baseHealth: 100,
    size: 120,
  },
  game: {
    difficultyIncrease: 0.05, // Even slower difficulty ramp (was 0.08)
    pointsPerEnemy: 25,
    missHealthPenalty: 2, // Less punishing (was 3)
    bossPoints: 400, // Increased from 250 - helps progression
  },
};

// Word pools (8 levels: from very easy to extreme)
const WORD_POOLS = {
  l1_easy: [
    "cat",
    "dog",
    "sun",
    "run",
    "big",
    "red",
    "cup",
    "pen",
    "hat",
    "joy",
    "sky",
    "pie",
    "gem",
    "key",
    "log",
    "map",
    "fox",
    "owl",
    "elf",
    "orb",
    "air",
    "sea",
    "art",
    "war",
    "god",
    "soul",
    "star",
    "moon",
    "fire",
    "ice",
    "wind",
    "rain",
    "snow",
    "tree",
    "leaf",
    "song",
    "king",
    "lord",
    "lady",
    "bow",
    "life",
    "love",
    "hope",
    "path",
    "road",
    "gate",
    "wall",
    "ship",
    "boat",
    "wave",
    "town",
    "home",
    "food",
    "wine",
    "bird",
    "wolf",
    "bear",
    "ring",
    "book",
    "rose",
  ],
  l2_easyPlus: [
    "blue",
    "fast",
    "ship",
    "tree",
    "rain",
    "snow",
    "king",
    "lady",
    "road",
    "gate",
    "wolf",
    "ring",
    "book",
    "rose",
    "stone",
    "music",
    "green",
    "happy",
    "light",
    "magic",
  ],
  l3_normal: [
    "apple",
    "brave",
    "cloud",
    "dream",
    "earth",
    "flame",
    "grace",
    "ocean",
    "peace",
    "quick",
    "river",
    "shine",
    "tiger",
    "under",
    "water",
    "young",
    "arrow",
    "blade",
    "crown",
    "eagle",
  ],
  l4_medium: [
    "apple",
    "brave",
    "cloud",
    "dream",
    "earth",
    "flame",
    "grace",
    "happy",
    "light",
    "magic",
    "night",
    "ocean",
    "peace",
    "quick",
    "river",
    "shine",
    "tiger",
    "under",
    "water",
    "young",
    "arrow",
    "blade",
    "crown",
    "eagle",
    "fairy",
    "giant",
    "horse",
    "jewel",
    "known",
    "lucky",
    "mount",
    "noble",
    "power",
    "royal",
    "storm",
    "sword",
    "torch",
    "unite",
    "valor",
    "witch",
    "amber",
    "brave",
    "chest",
    "dance",
    "event",
    "force",
    "glory",
    "heart",
    "image",
    "jolly",
  ],
  l5_mediumPlus: [
    "silver",
    "planet",
    "moment",
    "spirit",
    "hunter",
    "dragon",
    "castle",
    "galaxy",
    "voyage",
    "legend",
    "amber",
    "dance",
    "glory",
    "image",
    "valor",
    "wizard",
    "phoenix",
    "shadow",
    "thunder",
    "crystal",
  ],
  l6_hard: [
    "nightmare",
    "mystical",
    "sorcery",
    "prophecy",
    "twilight",
    "fortress",
    "champion",
    "treasure",
    "conquest",
    "phantasm",
    "thunder",
    "lightning",
    "blizzard",
    "cyclone",
    "tornado",
    "earthquake",
    "avalanche",
    "tempest",
    "maelstrom",
    "cataclysm",
    "guardian",
    "sentinel",
    "defender",
    "crusader",
    "gladiator",
    "berserker",
    "assassin",
    "mercenary",
    "wanderer",
    "explorer",
    "ancient",
    "eternal",
    "infinite",
    "immortal",
    "invincible",
    "unstoppable",
    "legendary",
    "mythical",
    "celestial",
    "divine",
  ],
  l7_veryHard: [
    "necromancer",
    "enchantment",
    "conjuration",
    "transmutation",
    "resurrection",
    "obliteration",
    "annihilation",
    "devastation",
    "armageddon",
    "apocalypse",
    "magnificent",
    "spectacular",
    "extraordinary",
    "supernatural",
    "unprecedented",
    "unbelievable",
    "unforgettable",
    "unimaginable",
    "incomparable",
    "indescribable",
    "philosopher",
    "alchemist",
    "astrologer",
    "astronomer",
    "mathematician",
    "architect",
    "strategist",
    "tactician",
    "historian",
    "chronicler",
    "metamorphosis",
    "transformation",
    "reincarnation",
    "manifestation",
    "Configuration",
    "demonstration",
    "Configuration",
    "investigation",
    "interrogation",
    "acceleration",
  ],
  l8_extreme: [
    "prestidigitation",
    "thaumaturgy",
    "incomprehensibility",
    "uncharacteristically",
    "antidisestablishmentarianism",
    "floccinaucinihilipilification",
    "sesquipedalian",
    "magniloquent",
    "pusillanimous",
    "perspicacious",
    "psychopharmaceutical",
    "immunodeficiency",
    "counterintelligence",
    "electroencephalogram",
    "telecommunications",
    "intercontinental",
    "multidimensional",
    "environmentalism",
    "revolutionaries",
    "internationalization",
    "pseudopseudohypoparathyroidism",
    "hippopotomonstrosesquippedaliophobia",
    "pneumonoultramicroscopicsilicovolcanoconiosis",
    "supercalifragilisticexpialidocious",
    "dichlorodifluoromethane",
    "methylenedioxymethamphetamine",
    "trinitrophenylmethylnitramine",
    "ethylenediaminetetraacetic",
    "dihydroxyphenylalanine",
    "hexakosioihexekontahexaphobia",
  ],
};

// Enemy types with special effects
const ENEMY_TYPES = {
  BASIC: {
    color: "#ff0000",
    emoji: "�",
    effect: null,
    description: "A basic but pesky foe.",
  },
  GHOST: {
    color: "#9370db",
    emoji: "👻",
    effect: null,
    description: "A spooky, ethereal enemy.",
  },
  IMP: {
    color: "#ff4500",
    emoji: "🤡",
    effect: null,
    description: "A tricky and unpredictable imp.",
  },
  FIRE: {
    color: "#ff6600",
    emoji: "🔥",
    effect: "fire_rain",
    description: "Rains fire from the sky.",
  },
  ICE: {
    color: "#00ffff",
    emoji: "❄️",
    effect: "ice_nova",
    description: "Freezes the screen with an icy blast.",
  },
  BOMB: {
    color: "#8b00ff",
    emoji: "💣",
    effect: "arcane_bomb",
    description: "Explodes, clearing nearby enemies.",
  },
  HEAL: {
    color: "#00ff00",
    emoji: "�",
    effect: "heal",
    description: "Heals you when defeated.",
  },
};

// BOSS TYPES - Epic encounters!
const BOSS_TYPES = [
  {
    name: "SHADOW TYPER",
    emoji: "�",
    color: "#8b0000",
    words: [
      "obliterate",
      "annihilation",
      "devastation",
      "destruction",
      "pandemonium",
      "catastrophe",
      "malevolent",
      "nightmarish",
      "ominous",
      "sinister",
      "darkness",
      "shadows",
      "terror",
      "dreadful",
      "apocalypse",
      "carnage",
      "decimation",
      "extinction",
    ],
    health: 100,
    speed: 0.3,
    description: "Master of darkness and long words!",
  },
  {
    name: "SPELL WEAVER",
    emoji: "🧙‍♂️",
    color: "#4b0082",
    words: [
      "incantation",
      "thaumaturgy",
      "sorcery",
      "enchantment",
      "mysticism",
      "wizardry",
      "conjuration",
      "divination",
      "necromancy",
      "alchemy",
      "invocation",
      "summoning",
      "transmutation",
      "illusion",
      "evocation",
      "arcane",
      "ethereal",
      "supernatural",
    ],
    health: 120,
    speed: 0.35,
    description: "Ancient wizard of arcane magic!",
  },
  {
    name: "WORD DEMON",
    emoji: "�",
    color: "#ff0000",
    words: [
      "metamorphosis",
      "consciousness",
      "transcendence",
      "manifestation",
      "apocalypse",
      "cataclysmic",
      "maleficent",
      "abomination",
      "damnation",
      "excruciating",
      "pandemonium",
      "diabolical",
      "infernal",
      "unhallowed",
      "blasphemous",
      "unspeakable",
      "grotesque",
      "macabre",
    ],
    health: 110, // Reduced from 140
    speed: 0.20, // Reduced from 0.25
    description: "Harbinger of complex vocabulary!",
  },
  {
    name: "ULTIMATE BOSS",
    emoji: "🤖",
    color: "#000000",
    words: [
      "prestidigitation",
      "extraterrestrial",
      "incomprehensible",
      "unimaginable",
      "indistinguishable",
      "unprecedented",
      "extraordinarily",
      "inconceivable",
      "unfathomable",
      "insurmountable",
      "unquestionable",
      "phenomenological",
      "biotechnological",
      "interdimensional",
      "superintelligence",
      "cryptographic",
      "electromagnetic",
      "cybernetic",
    ],
    health: 200,
    speed: 0.2,
    description: "The final challenge awaits!",
  },
];

// Wave completion rewards
const WAVE_REWARDS = [
  {
    name: "DIVINE SHIELD",
    emoji: "🛡️",
    effect: "shield",
    color: "#00ffff",
    description: "Blocks the next instance of damage.",
  },
  {
    name: "APOCALYPSE",
    emoji: "💥",
    effect: "clear_all",
    color: "#ff0000",
    description: "Destroys all enemies on screen.",
  },
  {
    name: "HEALING LIGHT",
    emoji: "💚",
    effect: "heal",
    color: "#00ff00",
    description: "Restores a portion of your health.",
  },
  {
    name: "TIME FREEZE",
    emoji: "⏰",
    effect: "slow_enemies",
    color: "#9370db",
    description: "Slows all enemies for a short duration.",
  },
  {
    name: "COMBO FRENZY",
    emoji: "✨",
    effect: "combo_frenzy",
    color: "#ffd700",
    description: "Instantly grants a 5x combo multiplier.",
  },
  {
    name: "WORD SHRINKER",
    emoji: "🔍",
    effect: "word_shrinker",
    color: "#ff69b4",
    description: "Shortens all words on screen.",
  },
];

const SHOP_ITEMS = {
  breeds: [
    {
      id: "orange_tabby",
      name: "Orange Tabby",
      cost: 100,
      colors: { primary: "#ff8800", secondary: "#ff6699" },
    },
    {
      id: "siamese",
      name: "Siamese Sweetie",
      cost: 150,
      colors: { primary: "#f5deb3", secondary: "#8b4513" },
    },
    {
      id: "tuxedo",
      name: "Tuxedo Tom",
      cost: 150,
      colors: { primary: "#000000", secondary: "#ffffff" },
    },
    {
      id: "calico",
      name: "Calico Cutie",
      cost: 200,
      colors: { primary: "#ffffff", secondary: "#ff8800", tertiary: "#000000" },
    },
    {
      id: "persian",
      name: "Persian Prince",
      cost: 200,
      colors: { primary: "#d3d3d3", secondary: "#ffb6c1" },
    },
    {
      id: "russian_blue",
      name: "Russian Blue",
      cost: 250,
      colors: { primary: "#6699cc", secondary: "#b0c4de" },
    },
    {
      id: "maine_coon",
      name: "Maine Coon",
      cost: 300,
      colors: { primary: "#8b4513", secondary: "#daa520" },
    },
  ],
  cosmetics: [
    { id: "wizard_hat", name: "Wizard Hat", cost: 50 },
    { id: "glasses", name: "Glasses", cost: 50 },
    { id: "bow_tie", name: "Bow Tie", cost: 50 },
    { id: "crown", name: "Crown", cost: 100 },
    { id: "scarf", name: "Scarf", cost: 50 },
    { id: "angel_wings", name: "Angel Wings", cost: 150 },
  ],
  keyboards: [
    { id: "default", name: "Hot Pink Keyboard", cost: 0 },
    { id: "cyber", name: "Cyber Blue", cost: 100 },
    { id: "neon", name: "Neon Green", cost: 100 },
    { id: "pastel", name: "Pastel Rainbow", cost: 150 },
    { id: "galaxy", name: "Galaxy Purple", cost: 150 },
    { id: "fire", name: "Fire Red", cost: 150 },
  ],
  powerUps: [
    {
      id: "shield",
      name: "Shield",
      cost: 50,
      description: "Blocks next damage. Press 1 to use.",
    },
    {
      id: "apocalypse",
      name: "Apocalypse",
      cost: 100,
      description: "Clears all enemies. Press 2 to use.",
    },
    {
      id: "heal",
      name: "Heal",
      cost: 30,
      description: "Restores 30 health. Press 3 to use.",
    },
    {
      id: "freeze",
      name: "Freeze",
      cost: 40,
      description: "Slows enemies for 5s. Press 4 to use.",
    },
  ],
};

// Phrase typing challenges (no punctuation)
const PHRASES = [
  "a piece of cake",
  "break a leg",
  "hit the road",
  "let the cat out of the bag",
  "spill the beans",
  "once in a blue moon",
  "the ball is in your court",
  "break the ice",
  "costs an arm and a leg",
  "under the weather",
  "beat around the bush",
  "better late than never",
  "bite off more than you can chew",
  "call it a day",
  "cutting corners",
  "easy does it",
  "get out of hand",
  "get your act together",
  "give someone the cold shoulder",
  "go back to the drawing board",
  "hang in there",
  "hit the nail on the head",
  "in the heat of the moment",
  "it takes two to tango",
  "jump on the bandwagon",
  "keep your chin up",
  "let sleeping dogs lie",
  "make a long story short",
  "no pain no gain",
  "on the ball",
  "pull yourself together",
  "so far so good",
  "speak of the devil",
  "take it with a grain of salt",
  "the best of both worlds",
  "time flies when youre having fun",
  "to make matters worse",
  "we see eye to eye",
  "wrap your head around it",
  "your guess is as good as mine",
  "actions speak louder than words",
  "add insult to injury",
  "barking up the wrong tree",
  "burn the midnight oil",
  "cant judge a book by its cover",
  "cross that bridge when you come to it",
  "cry over spilled milk",
  "curiosity killed the cat",
  "dont count your chickens before they hatch",
  "dont put all your eggs in one basket",
  "every cloud has a silver lining",
  "get a taste of your own medicine",
  "give the benefit of the doubt",
  "go the extra mile",
  "hit the sack",
  "ignorance is bliss",
  "its a blessing in disguise",
  "its not rocket science",
  "kill two birds with one stone",
  "let the chips fall where they may",
  "make ends meet",
  "miss the boat",
  "not playing with a full deck",
  "off the hook",
  "out of the blue",
  "piece together",
  "practice makes perfect",
  "pull someones leg",
  "raining cats and dogs",
  "read between the lines",
  "right off the bat",
  "see the light",
  "sit on the fence",
  "steal someones thunder",
  "take with a pinch of salt",
  "the early bird catches the worm",
  "the last straw",
  "the whole nine yards",
  "throw caution to the wind",
  "through thick and thin",
  "turn a blind eye",
  "up in the air",
  "when pigs fly",
  "wild goose chase",
  "you cant have your cake and eat it too",
  "a dime a dozen",
  "back to square one",
  "blessing in disguise",
  "by the skin of your teeth",
  "get bent out of shape",
  "give it a shot",
  "hit the books",
  "in hot water",
  "jump the gun",
  "keep an eye on",
  "look before you leap",
  "make a mountain out of a molehill",
  "off the top of my head",
  "on cloud nine",
  "once bitten twice shy",
];

// ========================================
// CAT CLASS
// ========================================
class Cat {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.health = CONFIG.cat.maxHealth;
    this.animationState = "idle"; // idle, typing, hit
    this.animationFrame = 0;
    this.animationTimer = 0;
    this.emotion = "confident"; // confident, happy, focused, worried, defeated
    this.emotionTimer = 0;
  }

  update(deltaTime) {
    this.animationTimer += deltaTime;
    if (this.animationTimer > 100) {
      this.animationFrame++;
      this.animationTimer = 0;
    }

    // Auto-return to confident after emotions fade
    const emotionAge = Date.now() - this.emotionTimer;
    if (this.emotion !== "confident" && emotionAge > 2000) {
      this.emotion = "confident";
    }
  }

  draw(ctx) {
    const size = CONFIG.cat.size;
    const x = this.x - size / 2;
    const y = this.y - size / 2;

    // Breathing animation
    const breathe = Math.sin(this.animationFrame * 0.1) * 2;
    const scale = size / 60; // Scale factor for bigger cat

    // Draw cosmetics that go behind the cat (like wings)
    try {
      if (
        window.game &&
        window.game.cosmetics &&
        window.game.cosmetics[window.game.currentCosmetic]
      ) {
        const cosmetic = window.game.cosmetics[window.game.currentCosmetic];
        if (cosmetic && cosmetic.drawBehind) cosmetic.drawBehind(ctx, this);
      }
    } catch (e) {
      // ignore if game isn't attached to window
    }

    // Get breed colors from game
    let primaryColor = "#ff8800"; // Default orange tabby
    let secondaryColor = "#ff6699"; // Default pink
    let tertiaryColor = null;

    try {
      if (window.game && window.game.currentBreed) {
        const breed = SHOP_ITEMS.breeds.find(
          (b) => b.id === window.game.currentBreed
        );
        if (breed) {
          primaryColor = breed.colors.primary;
          secondaryColor = breed.colors.secondary;
          tertiaryColor = breed.colors.tertiary || null;
        }
      }
    } catch (e) {
      // Use defaults if game not available
    }

    // Body - SCALED with rounded corners!
    ctx.fillStyle = primaryColor;
    ctx.beginPath();
    ctx.roundRect(
      x + 15 * scale,
      y + 25 * scale + breathe,
      30 * scale,
      25 * scale,
      5 * scale
    );
    ctx.fill();

    // Tertiary color patches (for calico) - rounded
    if (tertiaryColor) {
      ctx.fillStyle = tertiaryColor;
      ctx.beginPath();
      ctx.roundRect(
        x + 18 * scale,
        y + 30 * scale + breathe,
        8 * scale,
        8 * scale,
        2 * scale
      );
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect(
        x + 35 * scale,
        y + 38 * scale + breathe,
        7 * scale,
        7 * scale,
        2 * scale
      );
      ctx.fill();
    }

    // Head - SCALED with rounded corners for cuter look!
    ctx.fillStyle = primaryColor;
    ctx.beginPath();
    ctx.roundRect(
      x + 10 * scale,
      y + 10 * scale + breathe,
      40 * scale,
      25 * scale,
      8 * scale
    );
    ctx.fill();

    // Ears - triangular but rounded
    ctx.fillStyle = primaryColor;
    ctx.beginPath();
    ctx.moveTo(x + 16 * scale, y + 13 * scale + breathe);
    ctx.lineTo(x + 12 * scale, y + 5 * scale + breathe);
    ctx.lineTo(x + 20 * scale, y + 10 * scale + breathe);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(x + 44 * scale, y + 13 * scale + breathe);
    ctx.lineTo(x + 48 * scale, y + 5 * scale + breathe);
    ctx.lineTo(x + 40 * scale, y + 10 * scale + breathe);
    ctx.closePath();
    ctx.fill();

    // Inner ears - cute triangles!
    ctx.fillStyle = secondaryColor;
    ctx.beginPath();
    ctx.moveTo(x + 16 * scale, y + 12 * scale + breathe);
    ctx.lineTo(x + 14 * scale, y + 7 * scale + breathe);
    ctx.lineTo(x + 18 * scale, y + 10 * scale + breathe);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(x + 44 * scale, y + 12 * scale + breathe);
    ctx.lineTo(x + 46 * scale, y + 7 * scale + breathe);
    ctx.lineTo(x + 42 * scale, y + 10 * scale + breathe);
    ctx.closePath();
    ctx.fill();

    // Cute nose - small heart shape!
    ctx.fillStyle = "#ff69b4";
    ctx.beginPath();
    ctx.arc(
      x + 28 * scale,
      y + 26 * scale + breathe,
      2 * scale,
      0,
      Math.PI * 2
    );
    ctx.fill();
    ctx.beginPath();
    ctx.arc(
      x + 32 * scale,
      y + 26 * scale + breathe,
      2 * scale,
      0,
      Math.PI * 2
    );
    ctx.fill();
    ctx.fillStyle = "#ff69b4";
    ctx.beginPath();
    ctx.moveTo(x + 26 * scale, y + 27 * scale + breathe);
    ctx.lineTo(x + 30 * scale, y + 30 * scale + breathe);
    ctx.lineTo(x + 34 * scale, y + 27 * scale + breathe);
    ctx.closePath();
    ctx.fill();

    // EXPRESSIVE FACE based on emotion!
    this.drawFace(ctx, x, y, breathe);

    // Whiskers - SCALED!
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 2 * scale;
    ctx.beginPath();
    ctx.moveTo(x + 10 * scale, y + 22 * scale + breathe);
    ctx.lineTo(x, y + 20 * scale + breathe);
    ctx.moveTo(x + 10 * scale, y + 26 * scale + breathe);
    ctx.lineTo(x, y + 28 * scale + breathe);
    ctx.moveTo(x + 50 * scale, y + 22 * scale + breathe);
    ctx.lineTo(x + size, y + 20 * scale + breathe);
    ctx.moveTo(x + 50 * scale, y + 26 * scale + breathe);
    ctx.lineTo(x + size, y + 28 * scale + breathe);
    ctx.stroke();

    // Paws (typing animation) - SCALED and rounded!
    const pawOffset =
      this.animationState === "typing"
        ? Math.sin(this.animationFrame * 0.5) * 3 * scale
        : 0;

    // Left paw
    ctx.fillStyle = primaryColor;
    ctx.beginPath();
    ctx.roundRect(
      x + 12 * scale,
      y + 48 * scale + pawOffset,
      10 * scale,
      8 * scale,
      3 * scale
    );
    ctx.fill();

    // Right paw
    ctx.beginPath();
    ctx.roundRect(
      x + 38 * scale,
      y + 48 * scale - pawOffset,
      10 * scale,
      8 * scale,
      3 * scale
    );
    ctx.fill();

    // Cute paw pads
    ctx.fillStyle = secondaryColor;
    // Left paw pads
    ctx.beginPath();
    ctx.arc(
      x + 14 * scale,
      y + 50 * scale + pawOffset,
      1.5 * scale,
      0,
      Math.PI * 2
    );
    ctx.arc(
      x + 17 * scale,
      y + 50 * scale + pawOffset,
      1.5 * scale,
      0,
      Math.PI * 2
    );
    ctx.arc(
      x + 20 * scale,
      y + 50 * scale + pawOffset,
      1.5 * scale,
      0,
      Math.PI * 2
    );
    ctx.fill();
    // Right paw pads
    ctx.beginPath();
    ctx.arc(
      x + 40 * scale,
      y + 50 * scale - pawOffset,
      1.5 * scale,
      0,
      Math.PI * 2
    );
    ctx.arc(
      x + 43 * scale,
      y + 50 * scale - pawOffset,
      1.5 * scale,
      0,
      Math.PI * 2
    );
    ctx.arc(
      x + 46 * scale,
      y + 50 * scale - pawOffset,
      1.5 * scale,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // CARTOONY KEYBOARD! (bright and fun!) - SCALED!
    const keyboardY = y + 58 * scale;
    const keyboardX = x + 5 * scale;
    const keyboardWidth = 50 * scale;
    const keyboardHeight = 18 * scale;

    // Get keyboard skin colors
    let keyboardBase = "#ff69b4"; // Default hot pink
    let keyboardBorder = "#ffb3e6";
    let keyboardInner = "#ff1493";
    let keyColors = [
      "#ff6b6b",
      "#4ecdc4",
      "#ffe66d",
      "#a8e6cf",
      "#ffa07a",
      "#b19cd9",
      "#ff6b9d",
      "#6bcf7f",
    ];

    try {
      if (window.game && window.game.currentKeyboard) {
        const kbd = window.game.currentKeyboard;
        if (kbd === "cyber") {
          keyboardBase = "#0a192f";
          keyboardBorder = "#64ffda";
          keyboardInner = "#112240";
          keyColors = [
            "#64ffda",
            "#00d9ff",
            "#0099ff",
            "#0066ff",
            "#64ffda",
            "#00d9ff",
            "#0099ff",
            "#0066ff",
          ];
        } else if (kbd === "neon") {
          keyboardBase = "#0d0d0d";
          keyboardBorder = "#39ff14";
          keyboardInner = "#1a1a1a";
          keyColors = [
            "#39ff14",
            "#00ff00",
            "#adff2f",
            "#7fff00",
            "#39ff14",
            "#00ff00",
            "#adff2f",
            "#7fff00",
          ];
        } else if (kbd === "pastel") {
          keyboardBase = "#ffccf9";
          keyboardBorder = "#fff5ba";
          keyboardInner = "#ffd6ff";
          keyColors = [
            "#ffadad",
            "#ffd6a5",
            "#fdffb6",
            "#caffbf",
            "#9bf6ff",
            "#a0c4ff",
            "#bdb2ff",
            "#ffc6ff",
          ];
        } else if (kbd === "galaxy") {
          keyboardBase = "#1a0033";
          keyboardBorder = "#9d00ff";
          keyboardInner = "#4d0099";
          keyColors = [
            "#9d00ff",
            "#b300ff",
            "#cc00ff",
            "#e600ff",
            "#ff00ff",
            "#cc00ff",
            "#b300ff",
            "#9d00ff",
          ];
        } else if (kbd === "fire") {
          keyboardBase = "#8b0000";
          keyboardBorder = "#ff4500";
          keyboardInner = "#b22222";
          keyColors = [
            "#ff6347",
            "#ff4500",
            "#ff8c00",
            "#ffa500",
            "#ff6347",
            "#ff4500",
            "#ff8c00",
            "#ffa500",
          ];
        }
      }
    } catch (e) {
      // Use defaults if game not available
    }

    // Keyboard base - rounded cartoon style with shadow
    ctx.fillStyle = "#1a1a2e";
    ctx.fillRect(
      keyboardX + 2 * scale,
      keyboardY + 2 * scale,
      keyboardWidth,
      keyboardHeight
    ); // Shadow

    ctx.fillStyle = keyboardBase;
    ctx.fillRect(keyboardX, keyboardY, keyboardWidth, keyboardHeight);

    // Border with bright outline
    ctx.strokeStyle = keyboardBorder;
    ctx.lineWidth = 3 * scale;
    ctx.strokeRect(keyboardX, keyboardY, keyboardWidth, keyboardHeight);

    // Inner border for depth
    ctx.strokeStyle = keyboardInner;
    ctx.lineWidth = 1 * scale;
    ctx.strokeRect(
      keyboardX + 1 * scale,
      keyboardY + 1 * scale,
      keyboardWidth - 2 * scale,
      keyboardHeight - 2 * scale
    );

    // Top row - 8 colorful keys - SCALED!
    for (let i = 0; i < 8; i++) {
      const keyX = keyboardX + 3 * scale + i * 5.5 * scale;
      const keyPressed =
        this.animationState === "typing" &&
        this.animationFrame % 10 < 5 &&
        i % 2 === 0;

      // Key shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
      ctx.fillRect(
        keyX + 1 * scale,
        keyboardY + 3 * scale,
        4 * scale,
        4 * scale
      );

      // Key
      ctx.fillStyle = keyPressed ? "#ffffff" : keyColors[i % keyColors.length];
      ctx.fillRect(keyX, keyboardY + 2 * scale, 4 * scale, 4 * scale);

      // Key highlight - shiny effect
      ctx.fillStyle = keyPressed ? "#ffff00" : "rgba(255, 255, 255, 0.5)";
      ctx.fillRect(keyX, keyboardY + 2 * scale, 4 * scale, 1 * scale);
      ctx.fillRect(keyX, keyboardY + 2 * scale, 1 * scale, 2 * scale);
    }

    // Middle row - 7 colorful keys (offset) - SCALED!
    for (let i = 0; i < 7; i++) {
      const keyX = keyboardX + 5.5 * scale + i * 5.5 * scale;
      const keyPressed =
        this.animationState === "typing" &&
        this.animationFrame % 10 < 5 &&
        i % 2 === 1;

      // Key shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
      ctx.fillRect(
        keyX + 1 * scale,
        keyboardY + 8 * scale,
        4 * scale,
        4 * scale
      );

      // Key
      ctx.fillStyle = keyPressed
        ? "#ffffff"
        : keyColors[(i + 3) % keyColors.length];
      ctx.fillRect(keyX, keyboardY + 7 * scale, 4 * scale, 4 * scale);

      // Key highlight - shiny effect
      ctx.fillStyle = keyPressed ? "#00ffff" : "rgba(255, 255, 255, 0.5)";
      ctx.fillRect(keyX, keyboardY + 7 * scale, 4 * scale, 1 * scale);
      ctx.fillRect(keyX, keyboardY + 7 * scale, 1 * scale, 2 * scale);
    }

    // Bottom row - RAINBOW SPACE BAR! - SCALED!
    const spacePressed =
      this.animationState === "typing" && this.animationFrame % 10 < 5;

    // Spacebar shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
    ctx.fillRect(
      keyboardX + 9 * scale,
      keyboardY + 13 * scale,
      34 * scale,
      4 * scale
    );

    // Spacebar - gradient effect
    if (spacePressed) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(
        keyboardX + 8 * scale,
        keyboardY + 12 * scale,
        34 * scale,
        4 * scale
      );
    } else {
      // Rainbow gradient simulation with stripes
      const stripeWidth = 4 * scale;
      const rainbowColors = [
        "#ff0000",
        "#ff7700",
        "#ffdd00",
        "#00ff00",
        "#0088ff",
        "#8800ff",
        "#ff00ff",
      ];
      for (let i = 0; i < 8; i++) {
        ctx.fillStyle = rainbowColors[i % rainbowColors.length];
        ctx.fillRect(
          keyboardX + 8 * scale + i * stripeWidth,
          keyboardY + 12 * scale,
          stripeWidth,
          4 * scale
        );
      }
    }

    // Spacebar outline
    ctx.strokeStyle = spacePressed ? "#ffff00" : "#ffffff";
    ctx.lineWidth = 1 * scale;
    ctx.strokeRect(
      keyboardX + 8 * scale,
      keyboardY + 12 * scale,
      34 * scale,
      4 * scale
    );

    // Spacebar shine
    if (!spacePressed) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
      ctx.fillRect(
        keyboardX + 8 * scale,
        keyboardY + 12 * scale,
        34 * scale,
        1 * scale
      );
    }

    // SUPER CARTOONEY effects when typing!
    if (this.animationState === "typing") {
      // Speed lines!
      for (let i = 0; i < 5; i++) {
        const angle = (Math.PI * 2 * i) / 5 + this.animationFrame * 0.1;
        const px = this.x + Math.cos(angle) * (45 * scale);
        const py = this.y + Math.sin(angle) * (45 * scale);
        ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
        ctx.fillRect(px - 1 * scale, py - 1 * scale, 8 * scale, 2 * scale);
      }

      // Bouncy sparkle particles
      for (let i = 0; i < 5; i++) {
        const angle = this.animationFrame * 0.15 + (i * Math.PI * 2) / 5;
        const bounce = Math.sin(this.animationFrame * 0.3 + i) * 10 * scale;
        const px = this.x + Math.cos(angle) * (35 * scale + bounce);
        const py = this.y + Math.sin(angle) * (35 * scale + bounce);
        const sparkleColors = [
          "#ff00ff",
          "#00ffff",
          "#ffff00",
          "#ff00aa",
          "#00ff88",
        ];
        ctx.fillStyle = sparkleColors[i];
        const starSize = 3 + Math.sin(this.animationFrame * 0.2 + i) * 2;
        ctx.fillRect(
          px - starSize * scale,
          py - starSize * scale,
          starSize * 2 * scale,
          starSize * 2 * scale
        );
      }
    }

    // Hit animation
    if (this.animationState === "hit") {
      ctx.fillStyle = "rgba(255, 0, 0, 0.3)";
      ctx.fillRect(x, y, size, size);
    }

    // Draw cosmetic (if equipped)
    try {
      if (
        window.game &&
        window.game.cosmetics &&
        window.game.cosmetics[window.game.currentCosmetic]
      ) {
        const cosmetic = window.game.cosmetics[window.game.currentCosmetic];
        if (cosmetic && cosmetic.draw) cosmetic.draw(ctx, this);
      }
    } catch (e) {
      // ignore if game isn't attached to window
    }
  }

  drawFace(ctx, x, y, breathe) {
    const size = CONFIG.cat.size;
    const scale = size / 60; // Scale factor

    // Center the face on the head properly!
    const headCenterX = x + 30 * scale;
    const headCenterY = y + 22 * scale;

    // Animation bounces for extra cartooney feel!
    const emotionBounce = Math.sin(this.animationFrame * 0.15) * 2 * scale;
    const squash = this.animationState === "typing" ? 0.95 : 1.0;

    switch (this.emotion) {
      case "confident": // COOL & CUTE!
        // BIG CUTE EYES - circular and shiny
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(
          headCenterX - 10 * scale,
          headCenterY + 1 * scale + breathe,
          7 * scale,
          0,
          Math.PI * 2
        );
        ctx.fill();
        ctx.beginPath();
        ctx.arc(
          headCenterX + 10 * scale,
          headCenterY + 1 * scale + breathe,
          7 * scale,
          0,
          Math.PI * 2
        );
        ctx.fill();

        // Pupils - big and sparkly (clamped to stay within eyes when glasses are on)
        const glowIntensity = this.animationState === "typing" ? 1 : 0.7;
        const pupilLeftX = Math.max(
          headCenterX - 12 * scale,
          Math.min(headCenterX - 6 * scale, headCenterX - 9 * scale)
        );
        const pupilRightX = Math.max(
          headCenterX + 7 * scale,
          Math.min(headCenterX + 13 * scale, headCenterX + 11 * scale)
        );
        const pupilY = Math.max(
          headCenterY - 2 * scale + breathe,
          Math.min(
            headCenterY + 5 * scale + breathe,
            headCenterY + 2 * scale + breathe
          )
        );

        ctx.fillStyle = `rgba(88, 28, 135, ${glowIntensity})`;
        ctx.beginPath();
        ctx.arc(pupilLeftX, pupilY, 4 * scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(pupilRightX, pupilY, 4 * scale, 0, Math.PI * 2);
        ctx.fill();

        // Eye shine - super cute sparkles! (also clamped)
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(
          headCenterX - 11 * scale,
          Math.max(
            headCenterY - 5 * scale + breathe,
            Math.min(
              headCenterY + 3 * scale + breathe,
              headCenterY - 1 * scale + breathe
            )
          ),
          2.5 * scale,
          0,
          Math.PI * 2
        );
        ctx.fill();
        ctx.beginPath();
        ctx.arc(
          headCenterX + 9 * scale,
          Math.max(
            headCenterY - 5 * scale + breathe,
            Math.min(
              headCenterY + 3 * scale + breathe,
              headCenterY - 1 * scale + breathe
            )
          ),
          2.5 * scale,
          0,
          Math.PI * 2
        );
        ctx.fill();

        if (this.animationState === "typing") {
          // Original typing face - glowing blue dots (you liked this one!)
          ctx.shadowColor = "#ff00ff";
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(
            headCenterX - 9 * scale,
            headCenterY + 2 * scale + breathe,
            4 * scale,
            0,
            Math.PI * 2
          );
          ctx.fill();
          ctx.beginPath();
          ctx.arc(
            headCenterX + 11 * scale,
            headCenterY + 2 * scale + breathe,
            4 * scale,
            0,
            Math.PI * 2
          );
          ctx.fill();
          ctx.shadowBlur = 0;
        }

        // Cute little smile
        ctx.strokeStyle = "#000000";
        ctx.lineWidth = 2 * scale;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(
          headCenterX,
          headCenterY + 12 * scale + breathe,
          6 * scale,
          0.2,
          Math.PI - 0.2
        );
        ctx.stroke();
        break;

      case "happy": // SUPER EXCITED AND CUTE!
        // SPARKLY HUGE EYES!
        const sparkle = Math.sin(this.animationFrame * 0.3) * 3 * scale;

        // Big round happy eyes
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(
          headCenterX - 10 * scale,
          headCenterY + breathe,
          8 * scale,
          0,
          Math.PI * 2
        );
        ctx.fill();
        ctx.beginPath();
        ctx.arc(
          headCenterX + 10 * scale,
          headCenterY + breathe,
          8 * scale,
          0,
          Math.PI * 2
        );
        ctx.fill();

        // Star-shaped pupils (kawaii style!)
        const colors = ["#ff00ff", "#00ffff", "#ffff00"];
        const colorIndex = Math.floor(this.animationFrame / 5) % colors.length;
        ctx.fillStyle = colors[colorIndex];
        for (let i = 0; i < 5; i++) {
          const angle = (i * Math.PI * 2) / 5 - Math.PI / 2;
          const x1 = headCenterX - 10 * scale + Math.cos(angle) * 4 * scale;
          const y1 = headCenterY + breathe + Math.sin(angle) * 4 * scale;
          ctx.beginPath();
          ctx.arc(x1, y1, 1.5 * scale, 0, Math.PI * 2);
          ctx.fill();
        }
        for (let i = 0; i < 5; i++) {
          const angle = (i * Math.PI * 2) / 5 - Math.PI / 2;
          const x2 = headCenterX + 10 * scale + Math.cos(angle) * 4 * scale;
          const y2 = headCenterY + breathe + Math.sin(angle) * 4 * scale;
          ctx.beginPath();
          ctx.arc(x2, y2, 1.5 * scale, 0, Math.PI * 2);
          ctx.fill();
        }

        // Multiple sparkles around eyes!
        ctx.fillStyle = "#ffffff";
        for (let i = 0; i < 4; i++) {
          const angle = (i * Math.PI * 2) / 4;
          ctx.beginPath();
          ctx.arc(
            headCenterX - 10 * scale + Math.cos(angle) * 10 * scale,
            headCenterY + breathe + Math.sin(angle) * 10 * scale + sparkle,
            1.5 * scale,
            0,
            Math.PI * 2
          );
          ctx.fill();
          ctx.beginPath();
          ctx.arc(
            headCenterX + 10 * scale + Math.cos(angle) * 10 * scale,
            headCenterY + breathe + Math.sin(angle) * 10 * scale - sparkle,
            1.5 * scale,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }

        // BIG HAPPY SMILE with rosy cheeks!
        ctx.fillStyle = "rgba(255, 182, 193, 0.8)";
        ctx.beginPath();
        ctx.arc(
          headCenterX - 16 * scale,
          headCenterY + 8 * scale + breathe,
          4 * scale,
          0,
          Math.PI * 2
        );
        ctx.fill();
        ctx.beginPath();
        ctx.arc(
          headCenterX + 16 * scale,
          headCenterY + 8 * scale + breathe,
          4 * scale,
          0,
          Math.PI * 2
        );
        ctx.fill();

        // Wide curved smile
        ctx.strokeStyle = "#000000";
        ctx.lineWidth = 3 * scale;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(
          headCenterX,
          headCenterY + 13 * scale + breathe,
          10 * scale,
          0.1,
          Math.PI - 0.1
        );
        ctx.stroke();
        break;

      case "focused": // Determined and locked in
        // Eyes - sharp focus
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(
          headCenterX - 12 * scale,
          headCenterY + 2 * scale + breathe,
          10 * scale,
          8 * scale
        );
        ctx.fillRect(
          headCenterX + 2 * scale,
          headCenterY + 2 * scale + breathe,
          10 * scale,
          8 * scale
        );

        // Pupils - centered and intense
        ctx.fillStyle = "#0088ff";
        ctx.fillRect(
          headCenterX - 9 * scale,
          headCenterY + 4 * scale + breathe,
          4 * scale,
          4 * scale
        );
        ctx.fillRect(
          headCenterX + 5 * scale,
          headCenterY + 4 * scale + breathe,
          4 * scale,
          4 * scale
        );

        // Eyebrows - straight and low
        ctx.fillStyle = "#000000";
        ctx.fillRect(
          headCenterX - 13 * scale,
          headCenterY - 1 * scale + breathe,
          12 * scale,
          3 * scale
        );
        ctx.fillRect(
          headCenterX + 1 * scale,
          headCenterY - 1 * scale + breathe,
          12 * scale,
          3 * scale
        );

        // Determined mouth
        ctx.fillRect(
          headCenterX - 4 * scale,
          headCenterY + 13 * scale + breathe,
          14 * scale,
          3 * scale
        );
        break;

      case "worried": // PANIC MODE! Mind Game style!
        // SHAKING effect
        const shake = Math.sin(this.animationFrame * 0.8) * 2 * scale;
        const shake2 = Math.cos(this.animationFrame * 1.2) * 2 * scale;

        // Eyes - HUGE and trembling
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(
          headCenterX - 16 * scale + shake,
          headCenterY + 2 * scale + breathe,
          14 * scale,
          14 * scale
        );
        ctx.fillRect(
          headCenterX + 2 * scale - shake,
          headCenterY + 2 * scale + breathe,
          14 * scale,
          14 * scale
        );

        // Pupils - TINY dots at top (terrified!)
        ctx.fillStyle = "#000000";
        ctx.fillRect(
          headCenterX - 11 * scale + shake,
          headCenterY + 4 * scale + breathe,
          3 * scale,
          3 * scale
        );
        ctx.fillRect(
          headCenterX + 7 * scale - shake,
          headCenterY + 4 * scale + breathe,
          3 * scale,
          3 * scale
        );

        // Anime sweat drops!
        ctx.fillStyle = "#00aaff";
        ctx.fillRect(
          headCenterX - 20 * scale,
          headCenterY - 2 * scale + breathe + shake2,
          4 * scale,
          6 * scale
        );
        ctx.fillRect(
          headCenterX + 16 * scale,
          headCenterY - 2 * scale + breathe - shake2,
          4 * scale,
          6 * scale
        );

        // Eyebrows - SUPER WORRIED arches
        ctx.fillStyle = "#000000";
        ctx.fillRect(
          headCenterX - 16 * scale + shake,
          headCenterY - 8 * scale + breathe,
          4 * scale,
          3 * scale
        );
        ctx.fillRect(
          headCenterX - 12 * scale + shake,
          headCenterY - 10 * scale + breathe,
          4 * scale,
          3 * scale
        );
        ctx.fillRect(
          headCenterX - 8 * scale + shake,
          headCenterY - 11 * scale + breathe,
          4 * scale,
          3 * scale
        );

        ctx.fillRect(
          headCenterX + 4 * scale - shake,
          headCenterY - 8 * scale + breathe,
          4 * scale,
          3 * scale
        );
        ctx.fillRect(
          headCenterX + 8 * scale - shake,
          headCenterY - 10 * scale + breathe,
          4 * scale,
          3 * scale
        );
        ctx.fillRect(
          headCenterX + 12 * scale - shake,
          headCenterY - 11 * scale + breathe,
          4 * scale,
          3 * scale
        );

        // Wavy panic mouth!
        ctx.fillRect(
          headCenterX - 6 * scale + shake2,
          headCenterY + 18 * scale + breathe,
          4 * scale,
          3 * scale
        );
        ctx.fillRect(
          headCenterX - 2 * scale - shake2,
          headCenterY + 16 * scale + breathe,
          4 * scale,
          3 * scale
        );
        ctx.fillRect(
          headCenterX + 2 * scale + shake2,
          headCenterY + 15 * scale + breathe,
          4 * scale,
          3 * scale
        );
        ctx.fillRect(
          headCenterX + 6 * scale - shake2,
          headCenterY + 16 * scale + breathe,
          4 * scale,
          3 * scale
        );
        ctx.fillRect(
          headCenterX + 10 * scale + shake2,
          headCenterY + 18 * scale + breathe,
          4 * scale,
          3 * scale
        );
        break;

      case "defeated": // X_X
        // Eyes - defeated X marks
        ctx.fillStyle = "#000000";
        // Left X
        ctx.fillRect(
          headCenterX - 11 * scale,
          headCenterY + 3 * scale + breathe,
          2 * scale,
          8 * scale
        );
        ctx.fillRect(
          headCenterX - 4 * scale,
          headCenterY + 3 * scale + breathe,
          2 * scale,
          8 * scale
        );
        ctx.fillRect(
          headCenterX - 9 * scale,
          headCenterY + 5 * scale + breathe,
          6 * scale,
          2 * scale
        );
        ctx.fillRect(
          headCenterX - 9 * scale,
          headCenterY + 7 * scale + breathe,
          6 * scale,
          2 * scale
        );

        // Right X
        ctx.fillRect(
          headCenterX + 4 * scale,
          headCenterY + 3 * scale + breathe,
          2 * scale,
          8 * scale
        );
        ctx.fillRect(
          headCenterX + 11 * scale,
          headCenterY + 3 * scale + breathe,
          2 * scale,
          8 * scale
        );
        ctx.fillRect(
          headCenterX + 6 * scale,
          headCenterY + 5 * scale + breathe,
          6 * scale,
          2 * scale
        );
        ctx.fillRect(
          headCenterX + 6 * scale,
          headCenterY + 7 * scale + breathe,
          6 * scale,
          2 * scale
        );

        // Wavy defeated mouth
        ctx.fillRect(
          headCenterX - 2 * scale,
          headCenterY + 17 * scale + breathe,
          3 * scale,
          2 * scale
        );
        ctx.fillRect(
          headCenterX + 1 * scale,
          headCenterY + 18 * scale + breathe,
          3 * scale,
          2 * scale
        );
        ctx.fillRect(
          headCenterX + 4 * scale,
          headCenterY + 17 * scale + breathe,
          3 * scale,
          2 * scale
        );
        ctx.fillRect(
          headCenterX + 7 * scale,
          headCenterY + 18 * scale + breathe,
          3 * scale,
          2 * scale
        );
        ctx.fillRect(
          headCenterX + 10 * scale,
          headCenterY + 17 * scale + breathe,
          3 * scale,
          2 * scale
        );
        break;
    }
  }

  setEmotion(emotion) {
    this.emotion = emotion;
    this.emotionTimer = Date.now();
  }

  takeDamage(amount) {
    this.health -= amount;
    this.health = Math.max(0, this.health);
    this.animationState = "hit";
    this.setEmotion("worried"); // Get worried when hit!
    setTimeout(() => {
      if (this.animationState === "hit") {
        this.animationState = "idle";
      }
    }, 300);
  }

  tryTakeDamage(amount, shieldActive) {
    if (shieldActive) {
      console.log("SHIELD BLOCKED DAMAGE!");
      return false; // Damage blocked
    }
    this.takeDamage(amount);
    return true; // Damage taken
  }

  setTyping(isTyping) {
    this.animationState = isTyping ? "typing" : "idle";
  }

  heal(amount) {
    this.health = Math.min(CONFIG.cat.maxHealth, this.health + amount);
  }
}

// ========================================
// BOSS CLASS
// ========================================
class Boss {
  constructor(bossType, wave, bossIndex) {
    this.bossType = bossType;
    this.bossIndex = bossIndex; // Track which boss number this is
    this.name = bossType.name;
    this.maxHealth = bossType.health + wave * 20; // Scale with wave
    this.health = this.maxHealth;
    this.words = [...bossType.words];
    this.currentWordIndex = 0;
    // Start with a random word instead of always starting at index 0
    this.currentWord = this.words[Math.floor(Math.random() * this.words.length)];
    this.typedIndex = 0;
    this.speed = bossType.speed;
    this.size = CONFIG.boss.size;
    this.emoji = bossType.emoji;
    this.color = bossType.color;

    // Boss 2 (Spell Weaver) spawns minions
    this.minions = [];
    this.lastMinionSpawn = 0;
    this.minionSpawnInterval = 5000; // Spawn minion every 5 seconds

    // Boss 3 (Word Demon) - Word Shield mechanic
    this.shields = []; // Array of word shields protecting the boss
    this.shieldActive = false;
    this.lastShieldSpawn = 0;
    this.shieldSpawnInterval = 8000; // Create shields every 8 seconds
    this.maxShields = 3; // Maximum number of shields at once

    // Boss 4 (Ultimate Boss) - Physical Clone mechanic
    this.physicalClone = null; // The physical clone body
    this.lastCloneWave = 0;
    this.cloneWaveInterval = 4000; // New wave every 4 seconds
    this.clonesDefeated = 0; // Track how many clone waves defeated
    this.isClone = false; // Mark if this instance is the clone (for internal use)
    this.hasSubtleFlicker = false; // Visual hint: real boss has subtle flicker

    // Start position based on boss type
    if (this.bossIndex === 2) {
      // Boss 3 (Word Demon) starts on-screen since it teleports
      const margin = 150;
      this.x = margin + Math.random() * (CONFIG.canvas.width - margin * 2);
      this.y = margin + Math.random() * (CONFIG.canvas.height - margin * 2);
      this.dirX = 0;
      this.dirY = 0;
    } else if (this.bossIndex === 3) {
      // Boss 4 starts off-screen, will be positioned when spawning with clone
      this.x = -1000;
      this.y = -1000;
      this.dirX = 0;
      this.dirY = 0;
      this.needsInitialSpawn = true;
    } else {
      // Other bosses start from random edge
      const side = Math.floor(Math.random() * 4);
      switch (side) {
        case 0:
          this.x = Math.random() * CONFIG.canvas.width;
          this.y = -this.size;
          break;
        case 1:
          this.x = CONFIG.canvas.width + this.size;
          this.y = Math.random() * CONFIG.canvas.height;
          break;
        case 2:
          this.x = Math.random() * CONFIG.canvas.width;
          this.y = CONFIG.canvas.height + this.size;
          break;
        case 3:
          this.x = -this.size;
          this.y = Math.random() * CONFIG.canvas.height;
          break;
      }

      // Move toward center slowly
      const centerX = CONFIG.canvas.width / 2;
      const centerY = CONFIG.canvas.height / 2;
      const dx = centerX - this.x;
      const dy = centerY - this.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      this.dirX = dx / distance;
      this.dirY = dy / distance;
    }

    this.targeted = false;
    this.animationFrame = 0;
  }

  update(deltaTime) {
    // Boss 1 - moves toward center (default behavior)
    if (this.bossIndex === 0) {
      this.x += (this.dirX * this.speed * deltaTime) / 16;
      this.y += (this.dirY * this.speed * deltaTime) / 16;
    }

    // Boss 2 (Spell Weaver) - Teleports and spawns minions
    if (this.bossIndex === 1) {
      const now = Date.now();

      // Teleport every 6 seconds
      if (!this.lastTeleport) this.lastTeleport = now;
      if (now - this.lastTeleport > 6000) {
        this.teleport();
        this.lastTeleport = now;
        // Spawn 2-3 minions on teleport
        const minionCount = 2 + Math.floor(Math.random() * 2); // 2 or 3
        for (let i = 0; i < minionCount; i++) {
          setTimeout(() => this.spawnMinion(), i * 300);
        }
      }

      // Update minions
      this.minions.forEach((minion) => minion.update(deltaTime));
      this.minions = this.minions.filter(
        (minion) => minion.health > 0 && !minion.isOffScreen()
      );
    }

    // Boss 3 (Word Demon) - Stays in place and teleports, spawns shields
    if (this.bossIndex === 2) {
      const now = Date.now();
      
      // Teleport every 10 seconds
      if (!this.lastTeleport) this.lastTeleport = now;
      if (now - this.lastTeleport > 10000) {
        this.teleport();
        this.lastTeleport = now;
        // Spawn a shield on teleport if below max
        if (this.shields.length < this.maxShields) {
          this.createShield();
        }
      }
      
      // Spawn shields periodically
      if (now - this.lastShieldSpawn > this.shieldSpawnInterval && this.shields.length < this.maxShields) {
        this.createShield();
        this.lastShieldSpawn = now;
      }

      // Update shields (they orbit around the boss)
      this.shields.forEach((shield, index) => {
        shield.angle += 0.02; // Rotation speed
        const radius = 120; // Distance from boss
        shield.x = this.x + Math.cos(shield.angle) * radius;
        shield.y = this.y + Math.sin(shield.angle) * radius;
      });
      
      // Remove destroyed shields
      this.shields = this.shields.filter(shield => shield.health > 0);
    }

    // Boss 4 (Ultimate Boss) - Physical clone bodies from opposite sides
    if (this.bossIndex === 3) {
      const now = Date.now();

      // Initial spawn or respawn after defeating previous wave
      if (this.needsInitialSpawn || (this.physicalClone === null && now - this.lastCloneWave > this.cloneWaveInterval)) {
        this.spawnCloneWave();
        this.lastCloneWave = now;
        this.needsInitialSpawn = false;
      }

      // Move toward center
      if (!this.reachedCenter) {
        this.x += (this.dirX * this.speed * deltaTime) / 16;
        this.y += (this.dirY * this.speed * deltaTime) / 16;

        const centerX = CONFIG.canvas.width / 2;
        const centerY = CONFIG.canvas.height / 2;
        const distToCenter = Math.sqrt(
          Math.pow(this.x - centerX, 2) + Math.pow(this.y - centerY, 2)
        );

        if (distToCenter < 150) {
          this.reachedCenter = true;
        }
      }

      // Update physical clone
      if (this.physicalClone && !this.physicalClone.reachedCenter) {
        this.physicalClone.x += (this.physicalClone.dirX * this.physicalClone.speed * deltaTime) / 16;
        this.physicalClone.y += (this.physicalClone.dirY * this.physicalClone.speed * deltaTime) / 16;

        const centerX = CONFIG.canvas.width / 2;
        const centerY = CONFIG.canvas.height / 2;
        const cloneDistToCenter = Math.sqrt(
          Math.pow(this.physicalClone.x - centerX, 2) + Math.pow(this.physicalClone.y - centerY, 2)
        );

        if (cloneDistToCenter < 150) {
          this.physicalClone.reachedCenter = true;
        }
      }

      // BLAST MECHANIC: If both real boss AND clone reach center, they BLAST
      if (this.reachedCenter && this.physicalClone && this.physicalClone.reachedCenter) {
        if (!this.blastTriggered) {
          this.blastTriggered = true;
          
          // Show warning
          if (window.game) {
            window.game.showNotification("FAILED! They reached you!", "#ff0000", 2000);
          }
          
          // Both deal damage
          setTimeout(() => {
            if (window.game && window.game.cat) {
              const blocked1 = !window.game.cat.tryTakeDamage(15, window.game.shieldActive);
              if (!blocked1) {
                window.game.updateHealthBar();
                SoundFX.damage();
              } else {
                SoundFX.shieldBlock();
              }
              
              // Second hit from clone
              setTimeout(() => {
                const blocked2 = !window.game.cat.tryTakeDamage(15, window.game.shieldActive);
                if (!blocked2) {
                  window.game.updateHealthBar();
                  SoundFX.damage();
                } else {
                  SoundFX.shieldBlock();
                }
                
                if (window.game.cat.health <= 0) {
                  window.game.gameOver();
                } else {
                  // Respawn with increased difficulty
                  this.clonesDefeated++; // Track failed attempts
                  this.physicalClone = null;
                  this.needsInitialSpawn = true;
                  this.reachedCenter = false;
                  this.blastTriggered = false;
                }
              }, 200);
            }
          }, 500);
        }
      }
    }

    this.animationFrame += deltaTime / 50;
  }

  teleport() {
    // Teleport to a random position on screen (but not too close to center)
    const margin = 150;
    const minDistFromCenter = 200;

    let newX, newY;
    do {
      newX = margin + Math.random() * (CONFIG.canvas.width - margin * 2);
      newY = margin + Math.random() * (CONFIG.canvas.height - margin * 2);

      const centerX = CONFIG.canvas.width / 2;
      const centerY = CONFIG.canvas.height / 2;
      const distFromCenter = Math.sqrt(
        Math.pow(newX - centerX, 2) + Math.pow(newY - centerY, 2)
      );

      if (distFromCenter >= minDistFromCenter) break;
    } while (true);

    this.x = newX;
    this.y = newY;
  }

  spawnMinion() {
    // Create a small enemy minion with short words
    const minionWords = [
      "cat",
      "dog",
      "bat",
      "rat",
      "fox",
      "owl",
      "bee",
      "ant",
    ];
    const word = minionWords[Math.floor(Math.random() * minionWords.length)];

    const minion = {
      x: this.x + (Math.random() - 0.5) * 100,
      y: this.y + (Math.random() - 0.5) * 100,
      word: word,
      typedIndex: 0,
      health: 1,
      maxHealth: 1,
      size: 30,
      speed: 0.5,
      targeted: false,
      color: "#9370db", // Purple minion

      update: function (deltaTime) {
        // Move toward cat
        try {
          const cat = window.game?.cat;
          if (cat) {
            const dx = cat.x - this.x;
            const dy = cat.y - this.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            this.x += ((dx / distance) * this.speed * deltaTime) / 16;
            this.y += ((dy / distance) * this.speed * deltaTime) / 16;
          }
        } catch (e) {
          // Fallback movement
          this.y += (this.speed * deltaTime) / 16;
        }
      },

      draw: function (ctx) {
        // Draw minion
        ctx.fillStyle = this.color;
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        // Border if targeted
        if (this.targeted) {
          ctx.strokeStyle = "#ffff00";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(this.x, this.y, this.size / 2, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Draw word
        ctx.font = '12px "Press Start 2P"';
        ctx.textAlign = "center";
        ctx.textBaseline = "top";

        const typedPart = this.word.substring(0, this.typedIndex);
        const remainingPart = this.word.substring(this.typedIndex);

        ctx.fillStyle = "#00ff00";
        ctx.fillText(
          typedPart,
          this.x - ctx.measureText(remainingPart).width / 2,
          this.y + this.size / 2 + 5
        );

        ctx.fillStyle = this.targeted ? "#ffff00" : "#ffffff";
        ctx.fillText(
          remainingPart,
          this.x + ctx.measureText(typedPart).width / 2,
          this.y + this.size / 2 + 5
        );
      },

      isOffScreen: function () {
        return (
          this.x < -50 ||
          this.x > CONFIG.canvas.width + 50 ||
          this.y < -50 ||
          this.y > CONFIG.canvas.height + 50
        );
      },
    };

    this.minions.push(minion);
  }

  createShield() {
    // Create a word shield that orbits the boss
    const shieldWords = ["barrier", "guard", "wall", "block", "shield"];
    const word = shieldWords[Math.floor(Math.random() * shieldWords.length)];
    
    const shield = {
      word: word,
      typedIndex: 0,
      health: 1,
      maxHealth: 1,
      angle: (this.shields.length * Math.PI * 2) / this.maxShields, // Evenly space shields
      x: this.x,
      y: this.y,
      size: 35,
      targeted: false,
      color: "#ff00ff",

      draw: function (ctx) {
        // Draw shield hexagon
        ctx.save();
        ctx.translate(this.x, this.y);
        
        ctx.fillStyle = this.targeted ? "#ffff00" : this.color;
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 15;
        
        // Hexagon shield
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const angle = (Math.PI / 3) * i;
          const x = Math.cos(angle) * this.size;
          const y = Math.sin(angle) * this.size;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.globalAlpha = 0.6;
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = this.targeted ? "#ffff00" : "#ffffff";
        ctx.lineWidth = 3;
        ctx.stroke();
        
        ctx.shadowBlur = 0;
        ctx.restore();

        // Draw word above shield
        ctx.font = '12px "Press Start 2P"';
        ctx.textAlign = "center";
        ctx.textBaseline = "bottom";

        const typedPart = this.word.substring(0, this.typedIndex);
        const remainingPart = this.word.substring(this.typedIndex);

        ctx.fillStyle = "#00ff00";
        ctx.fillText(
          typedPart,
          this.x - ctx.measureText(remainingPart).width / 2,
          this.y - 40
        );

        ctx.fillStyle = this.targeted ? "#ffff00" : "#ffffff";
        ctx.fillText(
          remainingPart,
          this.x + ctx.measureText(typedPart).width / 2,
          this.y - 40
        );
      },
    };

    this.shields.push(shield);
    console.log(`Word Demon created shield: ${word}`);
  }

  spawnCloneWave() {
    // Boss 4 mechanic: Spawn real boss and physical clone from LEFT/RIGHT sides only
    // Player must figure out which is real and which is fake
    // DIFFERENT WORDS for each!
    
    // Only use left (3) and right (1) sides for fair visibility
    const sides = [1, 3]; // right, left
    const side1 = sides[Math.floor(Math.random() * 2)];
    const side2 = side1 === 1 ? 3 : 1; // Opposite horizontal side
    
    // Randomly decide which one is real
    const realBossFirst = Math.random() < 0.5;
    const realSide = realBossFirst ? side1 : side2;
    const cloneSide = realBossFirst ? side2 : side1;
    
    // Position real boss
    this.positionBossFromSide(realSide);
    this.isClone = false;
    this.hasSubtleFlicker = true; // Real boss has subtle flicker
    this.reachedCenter = false;
    
    // Get a new word for the real boss
    this.currentWord = this.words[Math.floor(Math.random() * this.words.length)];
    this.typedIndex = 0;
    
    // Get a DIFFERENT word for the clone
    let cloneWord;
    do {
      cloneWord = this.words[Math.floor(Math.random() * this.words.length)];
    } while (cloneWord === this.currentWord); // Ensure different word
    
    // Create physical clone
    this.physicalClone = {
      x: 0,
      y: 0,
      word: cloneWord, // DIFFERENT WORD!
      typedIndex: 0,
      size: this.size,
      emoji: this.emoji,
      color: this.color,
      speed: this.speed,
      dirX: 0,
      dirY: 0,
      targeted: false,
      isClone: true,
      hasSubtleFlicker: false, // Clone does NOT flicker (subtle difference)
      reachedCenter: false,
      animationFrame: Math.random() * 100, // Different animation offset
    };
    
    // Position clone from opposite side
    this.positionCloneFromSide(cloneSide, this.physicalClone);
    
    console.log(`Boss 4 wave: Real (${this.currentWord}) from side ${realSide}, Clone (${cloneWord}) from side ${cloneSide}`);
  }

  positionBossFromSide(side) {
    const centerX = CONFIG.canvas.width / 2;
    const centerY = CONFIG.canvas.height / 2;
    
    switch (side) {
      case 0: // Top
        this.x = centerX + (Math.random() - 0.5) * 300;
        this.y = -this.size - 50;
        break;
      case 1: // Right
        this.x = CONFIG.canvas.width + this.size + 50;
        this.y = centerY + (Math.random() - 0.5) * 300;
        break;
      case 2: // Bottom
        this.x = centerX + (Math.random() - 0.5) * 300;
        this.y = CONFIG.canvas.height + this.size + 50;
        break;
      case 3: // Left
        this.x = -this.size - 50;
        this.y = centerY + (Math.random() - 0.5) * 300;
        break;
    }
    
    // Direction toward center
    const dx = centerX - this.x;
    const dy = centerY - this.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    this.dirX = dx / distance;
    this.dirY = dy / distance;
  }

  positionCloneFromSide(side, clone) {
    const centerX = CONFIG.canvas.width / 2;
    const centerY = CONFIG.canvas.height / 2;
    
    switch (side) {
      case 0: // Top
        clone.x = centerX + (Math.random() - 0.5) * 300;
        clone.y = -this.size - 50;
        break;
      case 1: // Right
        clone.x = CONFIG.canvas.width + this.size + 50;
        clone.y = centerY + (Math.random() - 0.5) * 300;
        break;
      case 2: // Bottom
        clone.x = centerX + (Math.random() - 0.5) * 300;
        clone.y = CONFIG.canvas.height + this.size + 50;
        break;
      case 3: // Left
        clone.x = -this.size - 50;
        clone.y = centerY + (Math.random() - 0.5) * 300;
        break;
    }
    
    // Direction toward center
    const dx = centerX - clone.x;
    const dy = centerY - clone.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    clone.dirX = dx / distance;
    clone.dirY = dy / distance;
  }

  draw(ctx) {
    // Draw minions first (behind boss)
    if (this.bossIndex === 1) {
      this.minions.forEach((minion) => minion.draw(ctx));
    }

    // Draw shields (Boss 3)
    if (this.bossIndex === 2) {
      this.shields.forEach((shield) => shield.draw(ctx));
    }

    // Draw physical clone FIRST (Boss 4) - so it appears behind the real boss
    if (this.bossIndex === 3 && this.physicalClone) {
      this.drawUltimateBossBody(ctx, this.physicalClone);
      this.drawCloneWord(ctx, this.physicalClone);
    }

    // Use custom draw based on boss type
    if (this.bossIndex === 0) {
      this.drawShadowTyper(ctx);
    } else if (this.bossIndex === 1) {
      this.drawSpellWeaver(ctx);
    } else if (this.bossIndex === 2) {
      this.drawWordDemon(ctx);
    } else {
      this.drawUltimateBoss(ctx);
    }

    // Draw health bar and word (common for all bosses)
    this.drawHealthBar(ctx);
    this.drawWord(ctx);
  }

  drawShadowTyper(ctx) {
    // SHADOW TYPER - Dark shadowy figure WITHOUT EYES
    const x = this.x;
    const y = this.y;
    const size = this.size;
    const pulse = Math.sin(this.animationFrame * 2) * 8;

    ctx.save();

    // Shadow aura
    ctx.shadowColor = "#8b0000";
    ctx.shadowBlur = 40 + pulse;

    // Main shadow body - wispy and dark
    ctx.fillStyle = "#1a0000";
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const angle = (i * Math.PI * 2) / 8 + this.animationFrame * 0.1;
      const wave = Math.sin(this.animationFrame * 0.3 + i) * 15;
      const r = size / 2 + wave;
      ctx.lineTo(x + Math.cos(angle) * r, y + Math.sin(angle) * r);
    }
    ctx.closePath();
    ctx.fill();

    // Dark gradient overlay
    const gradient = ctx.createRadialGradient(x, y - 20, 0, x, y, size / 2);
    gradient.addColorStop(0, "#8b0000AA");
    gradient.addColorStop(0.5, "#330000");
    gradient.addColorStop(1, "#000000");
    ctx.fillStyle = gradient;
    ctx.fill();

    // NO EYES - just pure darkness and shadow

    // Floating skulls around the shadow
    ctx.font = "30px Arial";
    for (let i = 0; i < 3; i++) {
      const angle = (i * Math.PI * 2) / 3 + this.animationFrame * 0.05;
      const orbitRadius = size / 2 + 40;
      const skullX = x + Math.cos(angle) * orbitRadius;
      const skullY = y + Math.sin(angle) * orbitRadius;
      const alpha = 0.6 + Math.sin(this.animationFrame * 0.2 + i) * 0.3;
      ctx.globalAlpha = alpha;
      ctx.fillText("💀", skullX - 15, skullY + 10);
    }

    ctx.restore();

    // Boss name
    ctx.font = '14px "Press Start 2P"';
    ctx.fillStyle = "#ff0000";
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 3;
    ctx.textAlign = "center";
    ctx.strokeText(this.name, x, y - size / 2 - 30);
    ctx.fillText(this.name, x, y - size / 2 - 30);
  }

  drawSpellWeaver(ctx) {
    // SPELL WEAVER - Wizard with staff, hat, and magical effects
    const x = this.x;
    const y = this.y;
    const size = this.size;
    const float = Math.sin(this.animationFrame * 0.1) * 10;

    ctx.save();

    // Magical purple aura
    ctx.shadowColor = "#9370db";
    ctx.shadowBlur = 30;

    // Wizard robe - flowing
    ctx.fillStyle = "#4b0082";
    ctx.beginPath();
    ctx.ellipse(x, y + 20 + float, size / 2 - 10, size / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#6a0dad";
    ctx.lineWidth = 3;
    ctx.stroke();

    // Robe stars
    ctx.fillStyle = "#ffd700";
    for (let i = 0; i < 5; i++) {
      const starX = x - 20 + (i % 3) * 20;
      const starY = y + 10 + Math.floor(i / 3) * 15 + float;
      ctx.save();
      ctx.translate(starX, starY);
      ctx.rotate(this.animationFrame * 0.05 + i);
      ctx.beginPath();
      for (let j = 0; j < 5; j++) {
        const angle = (j * Math.PI * 2) / 5 - Math.PI / 2;
        const r = j % 2 === 0 ? 4 : 2;
        ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Wizard head
    ctx.fillStyle = "#ffdbac";
    ctx.beginPath();
    ctx.arc(x, y - 10 + float, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Wizard hat - tall and pointy!
    ctx.fillStyle = "#4b0082";
    ctx.beginPath();
    ctx.moveTo(x, y - 70 + float);
    ctx.lineTo(x - 35, y - 10 + float);
    ctx.lineTo(x + 35, y - 10 + float);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Hat band
    ctx.fillStyle = "#ffd700";
    ctx.fillRect(x - 36, y - 15 + float, 72, 8);
    ctx.strokeRect(x - 36, y - 15 + float, 72, 8);

    // Moon on hat
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(x, y - 40 + float, 8, 0, Math.PI * 2);
    ctx.fill();

    // Eyes - wise and magical
    ctx.fillStyle = "#4b0082";
    ctx.beginPath();
    ctx.arc(x - 12, y - 15 + float, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 12, y - 15 + float, 4, 0, Math.PI * 2);
    ctx.fill();

    // Long wizard beard
    ctx.fillStyle = "#cccccc";
    ctx.beginPath();
    ctx.moveTo(x - 15, y - 5 + float);
    ctx.lineTo(x - 20, y + 25 + float);
    ctx.lineTo(x, y + 20 + float);
    ctx.lineTo(x + 20, y + 25 + float);
    ctx.lineTo(x + 15, y - 5 + float);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Magic staff
    ctx.strokeStyle = "#8b4513";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x + 35, y - 5 + float);
    ctx.lineTo(x + 35, y + 60 + float);
    ctx.stroke();

    // Staff orb - glowing
    ctx.shadowBlur = 20;
    ctx.shadowColor = "#9370db";
    ctx.fillStyle = "#9370db";
    ctx.beginPath();
    ctx.arc(x + 35, y - 15 + float, 12, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 10;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(x + 35, y - 15 + float, 6, 0, Math.PI * 2);
    ctx.fill();

    // Magical sparkles
    for (let i = 0; i < 6; i++) {
      const angle = (i * Math.PI * 2) / 6 + this.animationFrame * 0.1;
      const radius = 60 + Math.sin(this.animationFrame * 0.2 + i) * 10;
      const sparkleX = x + Math.cos(angle) * radius;
      const sparkleY = y + Math.sin(angle) * radius + float;
      ctx.fillStyle = i % 2 === 0 ? "#ff00ff" : "#00ffff";
      ctx.fillRect(sparkleX - 3, sparkleY - 3, 6, 6);
    }

    ctx.restore();

    // Boss name
    ctx.font = '14px "Press Start 2P"';
    ctx.fillStyle = "#9370db";
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 3;
    ctx.textAlign = "center";
    ctx.strokeText(this.name, x, y - size / 2 - 40);
    ctx.fillText(this.name, x, y - size / 2 - 40);
  }

  drawWordDemon(ctx) {
    // WORD DEMON - Biblically accurate angel/demon hybrid - EVIL
    const x = this.x;
    const y = this.y;
    const size = this.size;
    const pulse = Math.sin(this.animationFrame * 3) * 5;

    ctx.save();

    // Hellish aura
    ctx.shadowColor = "#ff0000";
    ctx.shadowBlur = 50;

    // Multiple rotating rings (biblically accurate)
    const ringCount = 3;
    for (let r = 0; r < ringCount; r++) {
      const ringRadius = size / 2 + r * 25;
      const rotation = this.animationFrame * 0.1 * (r % 2 === 0 ? 1 : -1);

      ctx.strokeStyle = `rgba(255, ${100 - r * 30}, 0, ${0.8 - r * 0.2})`;
      ctx.lineWidth = 8 - r * 2;
      ctx.beginPath();

      for (let i = 0; i < 6; i++) {
        const angle = (i * Math.PI * 2) / 6 + rotation;
        const x1 = x + Math.cos(angle) * ringRadius;
        const y1 = y + Math.sin(angle) * ringRadius;

        if (i === 0) ctx.moveTo(x1, y1);
        else ctx.lineTo(x1, y1);
      }
      ctx.closePath();
      ctx.stroke();

      // Eyes on the rings
      for (let i = 0; i < 6; i++) {
        const angle = (i * Math.PI * 2) / 6 + rotation;
        const eyeX = x + Math.cos(angle) * ringRadius;
        const eyeY = y + Math.sin(angle) * ringRadius;

        // Eye socket
        ctx.fillStyle = "#000000";
        ctx.beginPath();
        ctx.arc(eyeX, eyeY, 8, 0, Math.PI * 2);
        ctx.fill();

        // Glowing pupil
        ctx.shadowBlur = 15;
        ctx.fillStyle = "#ff0000";
        ctx.beginPath();
        ctx.arc(eyeX, eyeY, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 50;
      }
    }

    // Central demonic core
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, size / 3);
    gradient.addColorStop(0, "#ffff00");
    gradient.addColorStop(0.3, "#ff6600");
    gradient.addColorStop(0.7, "#cc0000");
    gradient.addColorStop(1, "#000000");
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, size / 3, 0, Math.PI * 2);
    ctx.fill();

    // Multiple eyes on the core (biblically accurate - BE NOT AFRAID)
    const coreEyeCount = 12;
    for (let i = 0; i < coreEyeCount; i++) {
      const angle =
        (i * Math.PI * 2) / coreEyeCount + this.animationFrame * 0.05;
      const eyeRadius = size / 4;
      const eyeX = x + Math.cos(angle) * eyeRadius;
      const eyeY = y + Math.sin(angle) * eyeRadius;

      // Eye white
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.ellipse(eyeX, eyeY, 6, 8, angle, 0, Math.PI * 2);
      ctx.fill();

      // Pupil looking at center
      ctx.fillStyle = "#000000";
      ctx.beginPath();
      ctx.arc(eyeX, eyeY, 3, 0, Math.PI * 2);
      ctx.fill();

      // Red glow
      ctx.shadowBlur = 10;
      ctx.shadowColor = "#ff0000";
      ctx.fillStyle = "#ff0000";
      ctx.beginPath();
      ctx.arc(eyeX, eyeY, 2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Massive demon wings - darker and more menacing
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#1a0000";
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 4;

    // Left wing - larger and more bat-like
    ctx.beginPath();
    ctx.moveTo(x - 40, y);
    ctx.quadraticCurveTo(x - 90, y - 60, x - 110, y - 40);
    ctx.quadraticCurveTo(x - 100, y, x - 90, y + 20);
    ctx.quadraticCurveTo(x - 70, y + 10, x - 40, y + 15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Wing veins
    ctx.strokeStyle = "#ff0000";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 40, y);
    ctx.lineTo(x - 90, y - 40);
    ctx.moveTo(x - 40, y + 10);
    ctx.lineTo(x - 80, y);
    ctx.stroke();

    // Right wing
    ctx.fillStyle = "#1a0000";
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + 40, y);
    ctx.quadraticCurveTo(x + 90, y - 60, x + 110, y - 40);
    ctx.quadraticCurveTo(x + 100, y, x + 90, y + 20);
    ctx.quadraticCurveTo(x + 70, y + 10, x + 40, y + 15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Wing veins
    ctx.strokeStyle = "#ff0000";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 40, y);
    ctx.lineTo(x + 90, y - 40);
    ctx.moveTo(x + 40, y + 10);
    ctx.lineTo(x + 80, y);
    ctx.stroke();

    // Twisted horns
    ctx.fillStyle = "#000000";
    ctx.strokeStyle = "#ff0000";
    ctx.lineWidth = 2;

    // Left horn - twisted
    ctx.beginPath();
    ctx.moveTo(x - 20, y - size / 3);
    ctx.quadraticCurveTo(x - 50, y - size / 2 - 30, x - 40, y - size / 2 - 50);
    ctx.lineTo(x - 35, y - size / 2 - 45);
    ctx.quadraticCurveTo(x - 45, y - size / 2 - 25, x - 18, y - size / 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Right horn - twisted
    ctx.beginPath();
    ctx.moveTo(x + 20, y - size / 3);
    ctx.quadraticCurveTo(x + 50, y - size / 2 - 30, x + 40, y - size / 2 - 50);
    ctx.lineTo(x + 35, y - size / 2 - 45);
    ctx.quadraticCurveTo(x + 45, y - size / 2 - 25, x + 18, y - size / 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Hellfire particles
    for (let i = 0; i < 12; i++) {
      const angle = (i * Math.PI * 2) / 12 + this.animationFrame * 0.15;
      const flameRadius =
        size / 2 + 45 + Math.sin(this.animationFrame * 0.3 + i) * 15;
      const flameX = x + Math.cos(angle) * flameRadius;
      const flameY = y + Math.sin(angle) * flameRadius;
      const flameSize = 18 + Math.sin(this.animationFrame * 0.4 + i) * 8;

      const flameGradient = ctx.createRadialGradient(
        flameX,
        flameY,
        0,
        flameX,
        flameY,
        flameSize
      );
      flameGradient.addColorStop(0, "#ffffff");
      flameGradient.addColorStop(0.3, "#ffff00");
      flameGradient.addColorStop(0.6, "#ff6600");
      flameGradient.addColorStop(1, "rgba(255, 0, 0, 0)");
      ctx.fillStyle = flameGradient;
      ctx.beginPath();
      ctx.arc(flameX, flameY, flameSize, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    // Boss name
    ctx.font = '14px "Press Start 2P"';
    ctx.fillStyle = "#ff0000";
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 3;
    ctx.textAlign = "center";
    ctx.strokeText(this.name, x, y - size / 2 - 60);
    ctx.fillText(this.name, x, y - size / 2 - 60);
  }

  drawUltimateBoss(ctx) {
    // Draw the real boss with subtle flicker
    this.drawUltimateBossBody(ctx, this);
  }

  drawUltimateBossBody(ctx, bossEntity) {
    // ULTIMATE BOSS - High-tech robot/cyborg
    // bossEntity can be the real boss (this) or the physical clone
    const x = bossEntity.x;
    const y = bossEntity.y;
    const size = this.size;
    const scan = (bossEntity.animationFrame * 2) % 100;

    ctx.save();

    // Tech aura
    ctx.shadowColor = "#00ffff";
    ctx.shadowBlur = 30;

    // SUBTLE DIFFERENCE: Real boss has very subtle opacity flicker
    if (bossEntity.hasSubtleFlicker) {
      const flicker = 0.98 + Math.sin(Date.now() / 150) * 0.02; // 0.96 to 1.0
      ctx.globalAlpha = flicker;
    }

    // Robot body - metallic
    const gradient = ctx.createLinearGradient(
      x - size / 2,
      y - size / 2,
      x + size / 2,
      y + size / 2
    );
    gradient.addColorStop(0, "#666666");
    gradient.addColorStop(0.5, "#999999");
    gradient.addColorStop(1, "#333333");
    ctx.fillStyle = gradient;
    ctx.fillRect(x - size / 2 + 10, y - size / 2 + 20, size - 20, size - 40);
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 3;
    ctx.strokeRect(x - size / 2 + 10, y - size / 2 + 20, size - 20, size - 40);

    // Panel lines
    ctx.strokeStyle = "#00ffff";
    ctx.lineWidth = 1;
    for (let i = 0; i < 5; i++) {
      const lineY = y - size / 2 + 30 + i * 15;
      ctx.beginPath();
      ctx.moveTo(x - size / 2 + 15, lineY);
      ctx.lineTo(x + size / 2 - 15, lineY);
      ctx.stroke();
    }

    // Robot head - angular
    ctx.fillStyle = "#888888";
    ctx.fillRect(x - 40, y - size / 2 - 20, 80, 60);
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 3;
    ctx.strokeRect(x - 40, y - size / 2 - 20, 80, 60);

    // Antenna
    ctx.strokeStyle = "#666666";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x, y - size / 2 - 20);
    ctx.lineTo(x, y - size / 2 - 40);
    ctx.stroke();
    ctx.fillStyle = "#ff0000";
    ctx.beginPath();
    ctx.arc(x, y - size / 2 - 40, 5, 0, Math.PI * 2);
    ctx.fill();

    // Visor - scanning eyes
    ctx.fillStyle = "#000000";
    ctx.fillRect(x - 35, y - size / 2 - 5, 70, 20);

    // Scanning effect
    const scanX = x - 35 + (scan / 100) * 70;
    const scanGradient = ctx.createLinearGradient(scanX - 20, 0, scanX + 20, 0);
    scanGradient.addColorStop(0, "rgba(0, 255, 255, 0)");
    scanGradient.addColorStop(0.5, "rgba(0, 255, 255, 1)");
    scanGradient.addColorStop(1, "rgba(0, 255, 255, 0)");
    ctx.fillStyle = scanGradient;
    ctx.fillRect(x - 35, y - size / 2 - 5, 70, 20);

    // Glowing eyes behind visor
    ctx.shadowBlur = 15;
    ctx.shadowColor = "#00ffff";
    ctx.fillStyle = "#00ffff";
    ctx.beginPath();
    ctx.arc(x - 20, y - size / 2 + 5, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 20, y - size / 2 + 5, 6, 0, Math.PI * 2);
    ctx.fill();

    // Shoulder pads
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#555555";
    ctx.fillRect(x - size / 2 - 5, y - size / 2 + 20, 20, 25);
    ctx.fillRect(x + size / 2 - 15, y - size / 2 + 20, 20, 25);
    ctx.strokeRect(x - size / 2 - 5, y - size / 2 + 20, 20, 25);
    ctx.strokeRect(x + size / 2 - 15, y - size / 2 + 20, 20, 25);

    // Energy core in chest
    ctx.shadowBlur = 20;
    ctx.shadowColor = "#00ffff";
    ctx.fillStyle = "#00ffff";
    ctx.beginPath();
    ctx.arc(x, y, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 10;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(x, y, 8, 0, Math.PI * 2);
    ctx.fill();

    // Robotic arms
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#666666";
    ctx.fillRect(x - size / 2 - 5, y - 10, 15, 60);
    ctx.fillRect(x + size / 2 - 10, y - 10, 15, 60);
    ctx.strokeRect(x - size / 2 - 5, y - 10, 15, 60);
    ctx.strokeRect(x + size / 2 - 10, y - 10, 15, 60);

    // Digital effects
    for (let i = 0; i < 4; i++) {
      const angle = (i * Math.PI * 2) / 4 + this.animationFrame * 0.05;
      const orbitRadius = size / 2 + 50;
      const dotX = x + Math.cos(angle) * orbitRadius;
      const dotY = y + Math.sin(angle) * orbitRadius;
      ctx.fillStyle = "#00ffff";
      ctx.fillRect(dotX - 4, dotY - 4, 8, 8);
      ctx.fillRect(dotX - 2, dotY - 6, 4, 12);
      ctx.fillRect(dotX - 6, dotY - 2, 12, 4);
    }

    // LASER CHARGING VISUAL
    if (this.laserCharging) {
      const chargePercent = this.laserChargeTime / this.laserChargeMax;

      // Pulsing warning glow
      ctx.shadowBlur = 40 * chargePercent;
      ctx.shadowColor = "#ff0000";

      // Charging core
      ctx.fillStyle = `rgba(255, 0, 0, ${chargePercent})`;
      ctx.beginPath();
      ctx.arc(x, y, 20 + chargePercent * 30, 0, Math.PI * 2);
      ctx.fill();

      // Warning rings
      for (let i = 0; i < 3; i++) {
        ctx.strokeStyle = `rgba(255, ${255 * (1 - chargePercent)}, 0, ${
          1 - i * 0.3
        })`;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(x, y, 30 + i * 20 + chargePercent * 20, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Charging text
      ctx.shadowBlur = 0;
      ctx.font = '16px "Press Start 2P"';
      ctx.fillStyle = "#ff0000";
      ctx.textAlign = "center";
      const blink = Math.floor(Date.now() / 200) % 2;
      if (blink) {
        ctx.fillText("! CHARGING !", x, y - size / 2 - 70);
        ctx.fillText("Type word to interrupt!", x, y + size / 2 + 90);
      }
    }

    ctx.restore();

    // Boss name
    ctx.font = '14px "Press Start 2P"';
    ctx.fillStyle = "#00ffff";
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 3;
    ctx.textAlign = "center";
    ctx.strokeText(this.name, x, y - size / 2 - 50);
    ctx.fillText(this.name, x, y - size / 2 - 50);
  }

  drawHealthBar(ctx) {
    const x = this.x;
    const y = this.y;
    const size = this.size;

    // Health bar
    const barWidth = 150;
    const barHeight = 15;
    const barX = x - barWidth / 2;
    const barY = y - size / 2 - 15;

    ctx.fillStyle = "#333333";
    ctx.fillRect(barX, barY, barWidth, barHeight);

    const healthPercent = this.health / this.maxHealth;
    const healthColor =
      healthPercent > 0.5
        ? "#00ff00"
        : healthPercent > 0.25
        ? "#ffff00"
        : "#ff0000";
    ctx.fillStyle = healthColor;
    ctx.fillRect(barX, barY, barWidth * healthPercent, barHeight);

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.strokeRect(barX, barY, barWidth, barHeight);
  }

  drawWord(ctx) {
    ctx.font = '16px "Press Start 2P"';
    ctx.textAlign = "center";
    ctx.textBaseline = "top";

    // Position word based on where boss is approaching from
    let wordY = this.y + this.size / 2 + 10;
    
    // If boss is above screen center and moving down, put word above
    const centerY = CONFIG.canvas.height / 2;
    if (this.y < centerY && this.dirY > 0) {
      wordY = this.y - this.size / 2 - 30; // Above boss
      ctx.textBaseline = "bottom";
    }
    // If boss is below screen center and moving up, put word below (default)
    // If boss is left/right, word below is fine
    
    let currentX = this.x - (this.currentWord.length * 10) / 2;

    for (let i = 0; i < this.currentWord.length; i++) {
      if (i < this.typedIndex) {
        ctx.shadowColor = "#00ff00";
        ctx.shadowBlur = 10;
        ctx.fillStyle = "#00ff00";
      } else {
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#ffff00";
      }
      ctx.fillText(this.currentWord[i].toUpperCase(), currentX, wordY);
      currentX += 12;
    }
    ctx.shadowBlur = 0;
    ctx.textBaseline = "top"; // Reset
  }

  drawCloneWord(ctx, clone) {
    // Draw word for the physical clone
    ctx.font = '16px "Press Start 2P"';
    ctx.textAlign = "center";
    ctx.textBaseline = "top";

    // Position word based on where clone is approaching from
    let wordY = clone.y + this.size / 2 + 10;
    
    // If clone is above screen center and moving down, put word above
    const centerY = CONFIG.canvas.height / 2;
    if (clone.y < centerY && clone.dirY > 0) {
      wordY = clone.y - this.size / 2 - 30; // Above clone
      ctx.textBaseline = "bottom";
    }
    
    let currentX = clone.x - (clone.word.length * 10) / 2;

    for (let i = 0; i < clone.word.length; i++) {
      if (i < clone.typedIndex) {
        ctx.shadowColor = "#00ff00";
        ctx.shadowBlur = 10;
        ctx.fillStyle = "#00ff00";
      } else {
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#ffff00";
      }
      ctx.fillText(clone.word[i].toUpperCase(), currentX, wordY);
      currentX += 12;
    }
    ctx.shadowBlur = 0;
    ctx.textBaseline = "top"; // Reset
  }

  typeNextLetter(letter) {
    if (
      this.typedIndex < this.currentWord.length &&
      this.currentWord[this.typedIndex].toLowerCase() === letter.toLowerCase()
    ) {
      this.typedIndex++;
      return true;
    }
    return false;
  }

  isWordComplete() {
    return this.typedIndex >= this.currentWord.length;
  }

  nextWord() {
    // Pick a random word from the pool instead of cycling in order
    this.currentWord = this.words[Math.floor(Math.random() * this.words.length)];
    this.typedIndex = 0;
  }

  takeDamage(amount) {
    this.health -= amount;
    return this.health <= 0;
  }

  isNearCenter(centerX, centerY) {
    const dx = this.x - centerX;
    const dy = this.y - centerY;
    return Math.sqrt(dx * dx + dy * dy) < 100;
  }
}

// ========================================
// ENEMY CLASS
// ========================================
class Enemy {
  constructor(word, x, y, speed, type) {
    this.word = word;
    this.typedIndex = 0;
    this.x = x;
    this.y = y;
    this.speed = speed;
    this.type = type;
    this.targeted = false;
    this.size = CONFIG.enemy.size;

    // Calculate direction to center
    const centerX = CONFIG.canvas.width / 2;
    const centerY = CONFIG.canvas.height / 2;
    const dx = centerX - x;
    const dy = centerY - y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    this.dirX = dx / distance;
    this.dirY = dy / distance;

    this.animationFrame = Math.random() * 100;
  }

  update(deltaTime) {
    this.x += (this.dirX * this.speed * deltaTime) / 16;
    this.y += (this.dirY * this.speed * deltaTime) / 16;
    this.animationFrame += deltaTime / 100;
  }

  draw(ctx) {
    // Check if cute or evil mode
    if (window.game && window.game.enemyStyle === "cute") {
      this.drawCute(ctx);
    } else {
      this.drawEvil(ctx);
    }
  }

  drawCute(ctx) {
    const x = this.x - this.size / 2;
    const y = this.y - this.size / 2;

    // Glow effect if targeted
    if (this.targeted) {
      ctx.shadowColor = "#ffff00";
      ctx.shadowBlur = 20;
      const pulseSize = Math.sin(this.animationFrame * 5) * 4 + this.size;
      ctx.fillStyle = this.type.color;
      ctx.beginPath();
      ctx.arc(this.x, this.y, pulseSize / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    // Enemy body - cute blob shape with shiny gradient!
    const radius = this.size / 2;
    const bounce = Math.sin(this.animationFrame * 0.1) * 2;

    // Main body - squished circle for blob effect
    ctx.beginPath();
    ctx.ellipse(
      this.x,
      this.y + bounce,
      radius * 0.9,
      radius * 0.75,
      0,
      0,
      Math.PI * 2
    );

    // Shiny gradient effect (lighter on top-left for 3D look)
    const gradient = ctx.createRadialGradient(
      this.x - radius * 0.3,
      this.y - radius * 0.3 + bounce,
      0,
      this.x,
      this.y + bounce,
      radius
    );
    gradient.addColorStop(0, this.type.color + "dd"); // Bright highlight
    gradient.addColorStop(0.4, this.type.color); // Original color
    gradient.addColorStop(1, this.type.color + "99"); // Darker edge
    ctx.fillStyle = gradient;
    ctx.fill();

    // NO BLACK BORDER - enemies float freely!
    // Add subtle glow outline instead
    if (!this.targeted) {
      ctx.strokeStyle = this.type.color + "88";
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Cute kawaii eyes!
    const eyeOffsetX = radius * 0.35;
    const eyeY = this.y - radius * 0.2 + bounce;

    const eyeBlink = Math.sin(this.animationFrame * 0.05) > 0.95 ? 0 : 1;

    if (eyeBlink > 0) {
      // Left eye
      ctx.fillStyle = "#000000";
      ctx.beginPath();
      ctx.ellipse(
        this.x - eyeOffsetX,
        eyeY,
        radius * 0.18,
        radius * 0.25,
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();

      // Eye shine
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(
        this.x - eyeOffsetX - radius * 0.06,
        eyeY - radius * 0.08,
        radius * 0.08,
        0,
        Math.PI * 2
      );
      ctx.fill();

      // Right eye
      ctx.fillStyle = "#000000";
      ctx.beginPath();
      ctx.ellipse(
        this.x + eyeOffsetX,
        eyeY,
        radius * 0.18,
        radius * 0.25,
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();

      // Eye shine
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(
        this.x + eyeOffsetX - radius * 0.06,
        eyeY - radius * 0.08,
        radius * 0.08,
        0,
        Math.PI * 2
      );
      ctx.fill();
    } else {
      // Blink - simple lines
      ctx.strokeStyle = "#000000";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(this.x - eyeOffsetX - radius * 0.15, eyeY);
      ctx.lineTo(this.x - eyeOffsetX + radius * 0.15, eyeY);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(this.x + eyeOffsetX - radius * 0.15, eyeY);
      ctx.lineTo(this.x + eyeOffsetX + radius * 0.15, eyeY);
      ctx.stroke();
    }

    // Cute small mouth
    const mouthY = this.y + radius * 0.25 + bounce;
    ctx.fillStyle = "#ff69b4";
    ctx.beginPath();
    if (this.type.effect) {
      // Special enemies get surprised 'o' mouth
      ctx.arc(this.x, mouthY, radius * 0.15, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Normal enemies get cute smile
      ctx.arc(this.x, mouthY, radius * 0.25, 0, Math.PI, false);
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#000000";
      ctx.stroke();
    }

    // Cute accessories based on type!
    if (this.type === ENEMY_TYPES.IMP || this.type === ENEMY_TYPES.BOMB) {
      // Cute little antenna with bobbles
      ctx.fillStyle = this.type.color;
      ctx.strokeStyle = this.type.color + "66";
      ctx.lineWidth = 2;

      // Left antenna
      ctx.beginPath();
      ctx.moveTo(this.x - radius * 0.3, this.y - radius * 0.5 + bounce);
      ctx.lineTo(this.x - radius * 0.4, this.y - radius * 0.85 + bounce);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(
        this.x - radius * 0.4,
        this.y - radius * 0.85 + bounce,
        radius * 0.12,
        0,
        Math.PI * 2
      );
      ctx.fill();
      ctx.stroke();

      // Right antenna
      ctx.beginPath();
      ctx.moveTo(this.x + radius * 0.3, this.y - radius * 0.5 + bounce);
      ctx.lineTo(this.x + radius * 0.4, this.y - radius * 0.85 + bounce);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(
        this.x + radius * 0.4,
        this.y - radius * 0.85 + bounce,
        radius * 0.12,
        0,
        Math.PI * 2
      );
      ctx.fill();
      ctx.stroke();
    }

    // Cute cheek blush!
    ctx.fillStyle = "rgba(255, 182, 193, 0.6)";
    ctx.beginPath();
    ctx.ellipse(
      this.x - radius * 0.55,
      this.y + radius * 0.1 + bounce,
      radius * 0.15,
      radius * 0.12,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(
      this.x + radius * 0.55,
      this.y + radius * 0.1 + bounce,
      radius * 0.15,
      radius * 0.12,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Draw word
    this.drawWord(ctx);
  }

  drawEvil(ctx) {
    const x = this.x - this.size / 2;
    const y = this.y - this.size / 2;

    // Glow effect if targeted
    if (this.targeted) {
      ctx.shadowColor = "#ffff00";
      ctx.shadowBlur = 20;
      const pulseSize = Math.sin(this.animationFrame * 5) * 4 + this.size;
      ctx.fillStyle = this.type.color;
      ctx.beginPath();
      ctx.arc(this.x, this.y, pulseSize / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    // Mischievous monster body - slightly spiky but not too scary!
    ctx.fillStyle = this.type.color;
    const radius = this.size / 2;
    const bounce = Math.sin(this.animationFrame * 0.1) * 3;

    // Main body - wavy irregular shape (stylized but not too complex)
    ctx.save();
    ctx.translate(this.x, this.y + bounce);

    // Draw wavy shape
    ctx.beginPath();
    const points = 12;
    for (let i = 0; i < points; i++) {
      const angle = (i * Math.PI * 2) / points;
      const wave = Math.sin(i * 1.5 + this.animationFrame * 0.05) * 0.15;
      const r = radius * (0.9 + wave);
      ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
    }
    ctx.closePath();

    // Gradient for depth - darker, more mysterious
    const gradient = ctx.createRadialGradient(
      0,
      -radius * 0.3,
      radius * 0.2,
      0,
      0,
      radius
    );
    gradient.addColorStop(0, this.type.color + "ee"); // Bright spot
    gradient.addColorStop(0.6, this.type.color); // Original color
    gradient.addColorStop(1, this.type.color + "66"); // Darker edge
    ctx.fillStyle = gradient;
    ctx.fill();

    // NO BLACK BORDER - subtle dark glow instead
    if (!this.targeted) {
      ctx.strokeStyle = this.type.color + "44";
      ctx.lineWidth = 2;
      ctx.stroke();
    } else {
      ctx.strokeStyle = "#ffff00";
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    ctx.restore();

    // Mischievous eyes - orange/yellow instead of red!
    const eyeOffsetX = radius * 0.35;
    const eyeY = this.y - radius * 0.2 + bounce;

    const eyeBlink = Math.sin(this.animationFrame * 0.05) > 0.96 ? 0 : 1;

    if (eyeBlink > 0) {
      // Glowing eyes - orange/yellow (mischievous not evil)
      ctx.save();
      ctx.shadowColor = "#ff8800";
      ctx.shadowBlur = 10;

      // Left eye - round and expressive
      ctx.fillStyle = "#ffaa00";
      ctx.beginPath();
      ctx.arc(this.x - eyeOffsetX, eyeY, radius * 0.22, 0, Math.PI * 2);
      ctx.fill();

      // Pupil - round, not slit (less scary)
      ctx.fillStyle = "#000000";
      ctx.beginPath();
      ctx.arc(
        this.x - eyeOffsetX + radius * 0.05,
        eyeY,
        radius * 0.12,
        0,
        Math.PI * 2
      );
      ctx.fill();

      // Eye shine - playful
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(
        this.x - eyeOffsetX - radius * 0.06,
        eyeY - radius * 0.06,
        radius * 0.06,
        0,
        Math.PI * 2
      );
      ctx.fill();

      // Right eye - round and expressive
      ctx.fillStyle = "#ffaa00";
      ctx.beginPath();
      ctx.arc(this.x + eyeOffsetX, eyeY, radius * 0.22, 0, Math.PI * 2);
      ctx.fill();

      // Pupil - round
      ctx.fillStyle = "#000000";
      ctx.beginPath();
      ctx.arc(
        this.x + eyeOffsetX + radius * 0.05,
        eyeY,
        radius * 0.12,
        0,
        Math.PI * 2
      );
      ctx.fill();

      // Eye shine
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(
        this.x + eyeOffsetX - radius * 0.06,
        eyeY - radius * 0.06,
        radius * 0.06,
        0,
        Math.PI * 2
      );
      ctx.fill();

      ctx.restore();
    } else {
      // Blink - curved lines (playful)
      ctx.strokeStyle = "#000000";
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(
        this.x - eyeOffsetX,
        eyeY,
        radius * 0.15,
        0.3,
        Math.PI - 0.3,
        false
      );
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(
        this.x + eyeOffsetX,
        eyeY,
        radius * 0.15,
        0.3,
        Math.PI - 0.3,
        false
      );
      ctx.stroke();
    }

    // Playful eyebrows (angled but not too angry)
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.beginPath();
    // Left eyebrow - slightly angled
    ctx.moveTo(this.x - eyeOffsetX - radius * 0.25, eyeY - radius * 0.35);
    ctx.lineTo(this.x - eyeOffsetX + radius * 0.15, eyeY - radius * 0.28);
    ctx.stroke();
    // Right eyebrow - slightly angled
    ctx.beginPath();
    ctx.moveTo(this.x + eyeOffsetX + radius * 0.25, eyeY - radius * 0.35);
    ctx.lineTo(this.x + eyeOffsetX - radius * 0.15, eyeY - radius * 0.28);
    ctx.stroke();

    // Mischievous grin - toothy but playful!
    const mouthY = this.y + radius * 0.25 + bounce;

    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";

    // Curved grin
    ctx.beginPath();
    ctx.arc(this.x, mouthY, radius * 0.3, 0.2, Math.PI - 0.2, false);
    ctx.stroke();

    // Small fangs - cute not scary!
    ctx.fillStyle = "#ffffff";
    // Left fang
    ctx.beginPath();
    ctx.moveTo(this.x - radius * 0.15, mouthY + radius * 0.02);
    ctx.lineTo(this.x - radius * 0.12, mouthY + radius * 0.15);
    ctx.lineTo(this.x - radius * 0.09, mouthY + radius * 0.02);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Right fang
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(this.x + radius * 0.09, mouthY + radius * 0.02);
    ctx.lineTo(this.x + radius * 0.12, mouthY + radius * 0.15);
    ctx.lineTo(this.x + radius * 0.15, mouthY + radius * 0.02);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Accessories based on type - softer versions!
    if (this.type === ENEMY_TYPES.IMP || this.type === ENEMY_TYPES.BOMB) {
      // Small rounded horns instead of sharp ones
      ctx.fillStyle = this.type.color;
      ctx.strokeStyle = "#000000";
      ctx.lineWidth = 2;

      // Left horn - rounded nub
      ctx.beginPath();
      ctx.arc(
        this.x - radius * 0.4,
        this.y - radius * 0.7 + bounce,
        radius * 0.15,
        0,
        Math.PI * 2
      );
      ctx.fill();
      ctx.stroke();

      // Horn highlight
      ctx.fillStyle = "rgba(255, 200, 100, 0.6)";
      ctx.beginPath();
      ctx.arc(
        this.x - radius * 0.42,
        this.y - radius * 0.72 + bounce,
        radius * 0.06,
        0,
        Math.PI * 2
      );
      ctx.fill();

      // Right horn - rounded nub
      ctx.fillStyle = this.type.color;
      ctx.beginPath();
      ctx.arc(
        this.x + radius * 0.4,
        this.y - radius * 0.7 + bounce,
        radius * 0.15,
        0,
        Math.PI * 2
      );
      ctx.fill();
      ctx.stroke();

      // Horn highlight
      ctx.fillStyle = "rgba(255, 200, 100, 0.6)";
      ctx.beginPath();
      ctx.arc(
        this.x + radius * 0.42,
        this.y - radius * 0.72 + bounce,
        radius * 0.06,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }

    // Draw word
    this.drawWord(ctx);
  }

  drawWord(ctx) {
    ctx.font = '12px "Press Start 2P"';
    ctx.textAlign = "center";
    ctx.textBaseline = "top";

    const wordY = this.y + this.size / 2 + 8;
    let currentX = this.x - (this.word.length * 8) / 2;

    for (let i = 0; i < this.word.length; i++) {
      if (i < this.typedIndex) {
        // Typed letters (green glow)
        ctx.shadowColor = "#00ff00";
        ctx.shadowBlur = 5;
        ctx.fillStyle = "#00ff00";
      } else {
        // Untyped letters
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#ffffff";
      }

      ctx.fillText(this.word[i].toUpperCase(), currentX, wordY);
      currentX += 10;
    }

    ctx.shadowBlur = 0;
  }

  isHovered(mouseX, mouseY) {
    return (
      mouseX >= this.x - this.size / 2 &&
      mouseX <= this.x + this.size / 2 &&
      mouseY >= this.y - this.size / 2 &&
      mouseY <= this.y + this.size / 2
    );
  }

  typeNextLetter(letter) {
    if (
      this.typedIndex < this.word.length &&
      this.word[this.typedIndex].toLowerCase() === letter.toLowerCase()
    ) {
      this.typedIndex++;
      return true;
    }
    return false;
  }

  isComplete() {
    return this.typedIndex >= this.word.length;
  }

  isNearCenter(centerX, centerY) {
    const dx = this.x - centerX;
    const dy = this.y - centerY;
    return Math.sqrt(dx * dx + dy * dy) < 50;
  }
}

// ========================================
// SPELL EFFECT CLASS
// ========================================
class SpellEffect {
  constructor(type, x, y, targetX, targetY) {
    this.type = type;
    this.x = x;
    this.y = y;
    this.targetX = targetX;
    this.targetY = targetY;
    this.progress = 0;
    this.lifetime = 0;
  }

  update(deltaTime) {
    this.lifetime += deltaTime;

    if (this.type === "projectile") {
      this.progress += 0.08;
      this.x += (this.targetX - this.x) * 0.08;
      this.y += (this.targetY - this.y) * 0.08;
      return this.progress < 1;
    } else if (this.type === "explosion") {
      return this.lifetime < 400;
    } else if (this.type === "fire_rain") {
      return this.lifetime < 1000;
    } else if (this.type === "ice_nova") {
      return this.lifetime < 800;
    } else if (this.type === "arcane_bomb") {
      return this.lifetime < 600;
    }

    return false;
  }

  draw(ctx) {
    if (this.type === "projectile") {
      // Magic missile
      ctx.shadowColor = "#ff00ff";
      ctx.shadowBlur = 10;
      ctx.fillStyle = "#ffff00";
      ctx.fillRect(this.x - 6, this.y - 6, 12, 12);

      // Trail
      ctx.fillStyle = "#ff00ff";
      ctx.fillRect(this.x - 4, this.y - 4, 8, 8);
      ctx.shadowBlur = 0;
    } else if (this.type === "explosion") {
      const scale = this.lifetime / 400;
      const size = 60 * scale;
      const alpha = 1 - scale;

      ctx.globalAlpha = alpha;
      ctx.fillStyle = "#ffff00";
      ctx.fillRect(
        this.targetX - size / 2,
        this.targetY - size / 2,
        size,
        size
      );
      ctx.fillStyle = "#ff6600";
      ctx.fillRect(
        this.targetX - size / 3,
        this.targetY - size / 3,
        (size * 2) / 3,
        (size * 2) / 3
      );
      ctx.globalAlpha = 1;
    } else if (this.type === "fire_rain") {
      // Rain of fire particles
      for (let i = 0; i < 20; i++) {
        const x =
          this.targetX - 100 + i * 10 + Math.sin(this.lifetime / 50 + i) * 20;
        const y = this.targetY - 150 + this.lifetime / 4;
        ctx.fillStyle = i % 2 === 0 ? "#ff6600" : "#ffff00";
        ctx.fillRect(x, y, 6, 12);
      }
    } else if (this.type === "ice_nova") {
      // Expanding ice wave
      const radius = (this.lifetime / 800) * 150;
      const alpha = 1 - this.lifetime / 800;

      ctx.globalAlpha = alpha;
      ctx.strokeStyle = "#00ffff";
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(this.targetX, this.targetY, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    } else if (this.type === "arcane_bomb") {
      // Large explosion
      const scale = this.lifetime / 600;
      const size = 120 * scale;
      const alpha = 1 - scale;

      ctx.globalAlpha = alpha;
      ctx.fillStyle = "#8b00ff";
      ctx.fillRect(
        this.targetX - size / 2,
        this.targetY - size / 2,
        size,
        size
      );
      ctx.fillStyle = "#ff00ff";
      ctx.fillRect(
        this.targetX - size / 3,
        this.targetY - size / 3,
        (size * 2) / 3,
        (size * 2) / 3
      );
      ctx.globalAlpha = 1;
    }
  }
}

// ========================================
// PARTICLE SYSTEM
// ========================================
class Particle {
  constructor(x, y, vx, vy, color) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.color = color;
    this.life = 1;
    this.size = 4;
  }

  update(deltaTime) {
    this.x += (this.vx * deltaTime) / 16;
    this.y += (this.vy * deltaTime) / 16;
    this.life -= deltaTime / 600;
    return this.life > 0;
  }

  draw(ctx) {
    ctx.globalAlpha = this.life;
    ctx.fillStyle = this.color;
    ctx.fillRect(
      this.x - this.size / 2,
      this.y - this.size / 2,
      this.size,
      this.size
    );
    ctx.globalAlpha = 1;
  }
}

// ========================================
// GAME MANAGER
// ========================================
class Game {
  constructor() {
    this.canvas = document.getElementById("game-canvas");
    this.ctx = this.canvas.getContext("2d");
    this.state = "start"; // start, playing, gameover, shop
    this.gameMode = "arcade"; // arcade, endless
    this.difficultyModifier = "easy"; // easy, hard, insane
    this.typingMode = "words"; // words, phrases

    this.score = 0;
    this.wave = 1;
    this.waveCleared = false; // Track if current wave is cleared (for enemy-based progression)
    this.cat = new Cat(CONFIG.canvas.width / 2, CONFIG.canvas.height / 2);
    this.enemies = [];
    this.boss = null;
    this.isBossWave = false;
    this.spellEffects = [];
    this.particles = [];

    this.activeTarget = null;
    this.activeBoss = null;
    this.currentInput = ""; // What the player is currently typing
    this.comboCount = 0;
    this.comboTimer = 0;
    this.waveNotification = null;
    this.rewardNotification = null;

    // Active buffs
    this.shieldActive = false;
    this.shieldDuration = 0;
    this.slowEnemiesActive = false;
    this.slowEnemiesDuration = 0;
    this.freezeActive = false;
    this.freezeDuration = 0;
    this.frozenEnemies = [];

    this.lastSpawnTime = Date.now();
    this.lastTime = 0;
    this.showHelp = false; // Help overlay
    this.helpScrollY = 0; // For scrolling help text
    this.shopScrollY = 0; // For scrolling shop text
    this.cheatMode = false; // Cheat mode toggle
    
    // Name input state for high scores
    this.showNameInput = false;
    this.nameInputText = "";
    this.nameInputCursorBlink = 0;
    
    // Notification system (for cheat mode, etc.)
    this.notification = null;
    this.notificationTimeout = null;

    // WPM tracking - only count completed words
    this.completedWords = []; // Array of {timestamp, wordLength} objects
    this.currentWPM = 0;
    this.totalCorrectChars = 0; // Track total correct characters typed

    // Cat breeds
    this.currentBreed = "orange_tabby"; // Default breed
    this.unlockedBreeds = ["orange_tabby"]; // Start with default unlocked

    // Keyboard skins
    this.currentKeyboard = "default"; // Default keyboard
    this.unlockedKeyboards = ["default"]; // Start with default unlocked

    // Enemy appearance style
    this.enemyStyle = "evil"; // "cute" or "evil"

    // Cosmetics and unlocks
    this.cosmetics = [
      { id: "none", name: "Default", draw: () => {} },
      {
        id: "wizard_hat",
        name: "Wizard Hat",
        draw: (ctx, cat) => {
          const size = CONFIG.cat.size / 60;
          const x = cat.x;
          const y = cat.y - 38 * size;
          const breathe = Math.sin(cat.animationFrame * 0.1) * 2;

          // Magical sparkles around hat!
          const sparkleTime = Date.now() / 200;
          for (let i = 0; i < 4; i++) {
            const angle = sparkleTime + (i * Math.PI * 2) / 4;
            const sparkleX = x + Math.cos(angle) * 25 * size;
            const sparkleY =
              y + 8 * size + Math.sin(angle) * 15 * size + breathe;
            ctx.fillStyle = i % 2 === 0 ? "#ffff00" : "#ff00ff";
            ctx.save();
            ctx.translate(sparkleX, sparkleY);
            ctx.rotate(sparkleTime);
            ctx.fillRect(-2 * size, -2 * size, 4 * size, 4 * size);
            ctx.fillRect(-1 * size, -3 * size, 2 * size, 6 * size);
            ctx.restore();
          }

          // Hat base with shadow
          ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
          ctx.beginPath();
          ctx.moveTo(x, y + 2 * size + breathe);
          ctx.lineTo(x - 22 * size, y + 26 * size + breathe);
          ctx.lineTo(x + 22 * size, y + 26 * size + breathe);
          ctx.closePath();
          ctx.fill();

          // Main hat - deep purple with stars!
          ctx.fillStyle = "#4b0082";
          ctx.beginPath();
          ctx.moveTo(x, y + breathe);
          ctx.lineTo(x - 20 * size, y + 24 * size + breathe);
          ctx.lineTo(x + 20 * size, y + 24 * size + breathe);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = "#6a0dad";
          ctx.lineWidth = 2 * size;
          ctx.stroke();

          // Magical stars on hat!
          ctx.fillStyle = "#ffd700";
          for (let i = 0; i < 3; i++) {
            const starY = y + 8 * size + i * 6 * size + breathe;
            ctx.save();
            ctx.translate(x, starY);
            ctx.rotate((Date.now() / 500 + i) * 0.5);
            ctx.beginPath();
            for (let j = 0; j < 5; j++) {
              const angle = (j * Math.PI * 2) / 5 - Math.PI / 2;
              const r = j % 2 === 0 ? 3 * size : 1.5 * size;
              ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
            }
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }

          // Golden band - with gems!
          ctx.fillStyle = "#ffd700";
          ctx.fillRect(
            x - 22 * size,
            y + 20 * size + breathe,
            44 * size,
            5 * size
          );
          ctx.strokeStyle = "#ff8c00";
          ctx.lineWidth = 1 * size;
          ctx.strokeRect(
            x - 22 * size,
            y + 20 * size + breathe,
            44 * size,
            5 * size
          );

          // Gems on band
          const gemColors = ["#ff0000", "#00ff00", "#0000ff"];
          for (let i = 0; i < 3; i++) {
            ctx.fillStyle = gemColors[i];
            ctx.save();
            ctx.translate(
              x - 12 * size + i * 12 * size,
              y + 22.5 * size + breathe
            );
            ctx.rotate(Math.PI / 4);
            ctx.fillRect(-2 * size, -2 * size, 4 * size, 4 * size);
            ctx.restore();
          }
        },
      },
      {
        id: "glasses",
        name: "Glasses",
        draw: (ctx, cat) => {
          const size = CONFIG.cat.size / 60;
          const cx = cat.x;
          const cy = cat.y - 8 * size;
          const breathe = Math.sin(cat.animationFrame * 0.1) * 2;

          // Cute round glasses with shine!
          ctx.save();

          // Frame shadow for depth
          ctx.strokeStyle = "rgba(0, 0, 0, 0.3)";
          ctx.lineWidth = 4 * size;
          ctx.beginPath();
          ctx.arc(
            cx - 8 * size,
            cy + 1 * size + breathe,
            7 * size,
            0,
            Math.PI * 2
          );
          ctx.arc(
            cx + 8 * size,
            cy + 1 * size + breathe,
            7 * size,
            0,
            Math.PI * 2
          );
          ctx.stroke();

          // Glass lenses - semi-transparent blue
          ctx.fillStyle = "rgba(135, 206, 250, 0.3)";
          ctx.beginPath();
          ctx.arc(cx - 8 * size, cy + breathe, 7 * size, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(cx + 8 * size, cy + breathe, 7 * size, 0, Math.PI * 2);
          ctx.fill();

          // Thick cute frame
          ctx.strokeStyle = "#000000";
          ctx.lineWidth = 3 * size;
          ctx.beginPath();
          ctx.arc(cx - 8 * size, cy + breathe, 7 * size, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(cx + 8 * size, cy + breathe, 7 * size, 0, Math.PI * 2);
          ctx.stroke();

          // Bridge
          ctx.beginPath();
          ctx.moveTo(cx - 1 * size, cy + breathe);
          ctx.lineTo(cx + 1 * size, cy + breathe);
          ctx.stroke();

          // Anime-style lens shine!
          ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
          ctx.beginPath();
          ctx.arc(
            cx - 10 * size,
            cy - 3 * size + breathe,
            2.5 * size,
            0,
            Math.PI * 2
          );
          ctx.fill();
          ctx.beginPath();
          ctx.arc(
            cx + 6 * size,
            cy - 3 * size + breathe,
            2.5 * size,
            0,
            Math.PI * 2
          );
          ctx.fill();

          ctx.restore();
        },
      },
      {
        id: "bow_tie",
        name: "Bow Tie",
        draw: (ctx, cat) => {
          const size = CONFIG.cat.size / 60;
          const x = cat.x;
          const y = cat.y + 8 * size;
          const breathe = Math.sin(cat.animationFrame * 0.1) * 2;
          const bounce =
            cat.animationState === "typing"
              ? Math.sin(cat.animationFrame * 0.3) * 2 * size
              : 0;

          // Shadow
          ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
          ctx.beginPath();
          ctx.moveTo(x - 2 * size, y + 1 * size + breathe + bounce);
          ctx.lineTo(x - 13 * size, y - 3 * size + breathe + bounce);
          ctx.lineTo(x - 13 * size, y + 5 * size + breathe + bounce);
          ctx.closePath();
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(x + 2 * size, y + 1 * size + breathe + bounce);
          ctx.lineTo(x + 13 * size, y - 3 * size + breathe + bounce);
          ctx.lineTo(x + 13 * size, y + 5 * size + breathe + bounce);
          ctx.closePath();
          ctx.fill();

          // Left bow - bright red with pattern!
          ctx.fillStyle = "#ff0000";
          ctx.beginPath();
          ctx.moveTo(x - 2 * size, y + breathe + bounce);
          ctx.lineTo(x - 12 * size, y - 4 * size + breathe + bounce);
          ctx.lineTo(x - 12 * size, y + 4 * size + breathe + bounce);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = "#8b0000";
          ctx.lineWidth = 1.5 * size;
          ctx.stroke();

          // Right bow
          ctx.fillStyle = "#ff0000";
          ctx.beginPath();
          ctx.moveTo(x + 2 * size, y + breathe + bounce);
          ctx.lineTo(x + 12 * size, y - 4 * size + breathe + bounce);
          ctx.lineTo(x + 12 * size, y + 4 * size + breathe + bounce);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = "#8b0000";
          ctx.lineWidth = 1.5 * size;
          ctx.stroke();

          // Polka dots!
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(
            x - 8 * size,
            y - 1 * size + breathe + bounce,
            1.5 * size,
            0,
            Math.PI * 2
          );
          ctx.fill();
          ctx.beginPath();
          ctx.arc(
            x + 8 * size,
            y + 1 * size + breathe + bounce,
            1.5 * size,
            0,
            Math.PI * 2
          );
          ctx.fill();

          // Center knot - darker and 3D
          ctx.fillStyle = "#8b0000";
          ctx.fillRect(
            x - 3 * size,
            y - 3 * size + breathe + bounce,
            6 * size,
            6 * size
          );
          ctx.strokeStyle = "#000000";
          ctx.lineWidth = 1 * size;
          ctx.strokeRect(
            x - 3 * size,
            y - 3 * size + breathe + bounce,
            6 * size,
            6 * size
          );

          // Highlight on knot
          ctx.fillStyle = "#ff4444";
          ctx.fillRect(
            x - 2 * size,
            y - 2 * size + breathe + bounce,
            2 * size,
            2 * size
          );
        },
      },
      {
        id: "crown",
        name: "Crown",
        draw: (ctx, cat) => {
          const size = CONFIG.cat.size / 60;
          const x = cat.x;
          const y = cat.y - 40 * size;
          const breathe = Math.sin(cat.animationFrame * 0.1) * 2;
          const shine = Math.sin(Date.now() / 300) * 0.3 + 0.7;

          // Shadow
          ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
          ctx.fillRect(
            x - 17 * size,
            y + 14 * size + breathe,
            34 * size,
            6 * size
          );

          // Crown base - shiny gold!
          const gradient = ctx.createLinearGradient(
            x,
            y + 12 * size,
            x,
            y + 17 * size
          );
          gradient.addColorStop(0, "#ffed4e");
          gradient.addColorStop(0.5, "#ffd700");
          gradient.addColorStop(1, "#ff8c00");
          ctx.fillStyle = gradient;
          ctx.fillRect(
            x - 16 * size,
            y + 12 * size + breathe,
            32 * size,
            6 * size
          );
          ctx.strokeStyle = "#ff8c00";
          ctx.lineWidth = 2 * size;
          ctx.strokeRect(
            x - 16 * size,
            y + 12 * size + breathe,
            32 * size,
            6 * size
          );

          // Crown points - royal style!
          ctx.fillStyle = "#ffd700";
          for (let i = 0; i < 3; i++) {
            const pointX = x - 12 * size + i * 12 * size;
            ctx.save();
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.moveTo(pointX - 6 * size, y + 12 * size + breathe);
            ctx.lineTo(pointX, y + breathe);
            ctx.lineTo(pointX + 6 * size, y + 12 * size + breathe);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = "#ff8c00";
            ctx.lineWidth = 1.5 * size;
            ctx.stroke();
            ctx.restore();
          }

          // Precious gems - colorful and shiny!
          const gemColors = [
            { color: "#ff0000", shine: "#ff6b6b" },
            { color: "#00ff00", shine: "#90ff90" },
            { color: "#0000ff", shine: "#6b6bff" },
          ];
          for (let i = 0; i < 3; i++) {
            const gemX = x - 12 * size + i * 12 * size;
            const gemY = y + 4 * size + breathe;

            // Gem glow
            ctx.save();
            ctx.shadowColor = gemColors[i].color;
            ctx.shadowBlur = 10 * size * shine;

            // Gem shape - diamond!
            ctx.fillStyle = gemColors[i].color;
            ctx.save();
            ctx.translate(gemX, gemY);
            ctx.rotate(Math.PI / 4);
            ctx.fillRect(-3 * size, -3 * size, 6 * size, 6 * size);
            ctx.restore();

            // Gem shine
            ctx.fillStyle = gemColors[i].shine;
            ctx.save();
            ctx.translate(gemX - 1 * size, gemY - 1 * size);
            ctx.rotate(Math.PI / 4);
            ctx.fillRect(-1 * size, -1 * size, 2 * size, 2 * size);
            ctx.restore();

            ctx.restore();
          }

          // Extra decorative details
          ctx.fillStyle = "#ff8c00";
          for (let i = 0; i < 4; i++) {
            ctx.beginPath();
            ctx.arc(
              x - 14 * size + i * 9.3 * size,
              y + 15 * size + breathe,
              1.5 * size,
              0,
              Math.PI * 2
            );
            ctx.fill();
          }
        },
      },
      {
        id: "scarf",
        name: "Scarf",
        draw: (ctx, cat) => {
          const size = CONFIG.cat.size / 60;
          const x = cat.x;
          const y = cat.y + 6 * size;
          const breathe = Math.sin(cat.animationFrame * 0.1) * 2;
          const sway = Math.sin(Date.now() / 400) * 3 * size;

          // Main scarf - cozy and soft!
          ctx.fillStyle = "#ff6b6b";
          ctx.fillRect(x - 18 * size, y + breathe, 36 * size, 10 * size);

          // Border for depth
          ctx.strokeStyle = "#cc5555";
          ctx.lineWidth = 2 * size;
          ctx.strokeRect(x - 18 * size, y + breathe, 36 * size, 10 * size);

          // Cute stripes!
          ctx.fillStyle = "#ffffff";
          for (let i = 0; i < 5; i++) {
            ctx.fillRect(
              x - 16 * size + i * 8 * size,
              y + breathe,
              2.5 * size,
              10 * size
            );
          }

          // Hanging part with sway
          ctx.fillStyle = "#ff6b6b";
          ctx.fillRect(
            x + 12 * size + sway,
            y + 10 * size + breathe,
            7 * size,
            14 * size
          );
          ctx.strokeStyle = "#cc5555";
          ctx.lineWidth = 1.5 * size;
          ctx.strokeRect(
            x + 12 * size + sway,
            y + 10 * size + breathe,
            7 * size,
            14 * size
          );

          // Stripe on hanging part
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(
            x + 12 * size + sway,
            y + 12 * size + breathe,
            7 * size,
            2.5 * size
          );
          ctx.fillRect(
            x + 12 * size + sway,
            y + 18 * size + breathe,
            7 * size,
            2.5 * size
          );

          // Fringe - cute tassels!
          for (let i = 0; i < 3; i++) {
            const tassel = Math.sin(Date.now() / 200 + i) * 1.5 * size;
            ctx.fillStyle = i % 2 === 0 ? "#ff6b6b" : "#ffffff";
            ctx.fillRect(
              x + 12.5 * size + i * 2.2 * size + sway,
              y + 24 * size + breathe + tassel,
              2 * size,
              4 * size
            );
          }
        },
      },
      {
        id: "angel_wings",
        name: "Angel Wings",
        drawBehind: (ctx, cat) => {
          const size = CONFIG.cat.size / 60;
          const x = cat.x;
          const y = cat.y;
          const breathe = Math.sin(cat.animationFrame * 0.1) * 2;
          const flutter = Math.sin(Date.now() / 150) * 3 * size;
          const glow = Math.sin(Date.now() / 300) * 0.3 + 0.7;

          ctx.save();

          // Heavenly glow
          ctx.shadowColor = "#ffffff";
          ctx.shadowBlur = 15 * size * glow;

          // Left wing - smaller and more proportional!
          ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
          ctx.strokeStyle = "#ffd700";
          ctx.lineWidth = 1.5 * size;

          // Main wing shape
          ctx.beginPath();
          ctx.ellipse(
            x - 16 * size,
            y - flutter + breathe,
            10 * size,
            18 * size,
            -0.3,
            0,
            Math.PI * 2
          );
          ctx.fill();
          ctx.stroke();

          // Feather details
          ctx.strokeStyle = "rgba(255, 215, 0, 0.4)";
          ctx.lineWidth = 1 * size;
          for (let i = 0; i < 4; i++) {
            ctx.beginPath();
            ctx.moveTo(
              x - 16 * size,
              y - 14 * size + i * 7 * size - flutter + breathe
            );
            ctx.quadraticCurveTo(
              x - 21 * size,
              y - 11 * size + i * 7 * size - flutter + breathe,
              x - 23 * size,
              y - 9 * size + i * 7 * size - flutter + breathe
            );
            ctx.stroke();
          }

          // Right wing - smaller and more proportional!
          ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
          ctx.strokeStyle = "#ffd700";
          ctx.lineWidth = 1.5 * size;

          ctx.beginPath();
          ctx.ellipse(
            x + 16 * size,
            y + flutter + breathe,
            10 * size,
            18 * size,
            0.3,
            0,
            Math.PI * 2
          );
          ctx.fill();
          ctx.stroke();

          // Feather details
          ctx.strokeStyle = "rgba(255, 215, 0, 0.4)";
          ctx.lineWidth = 1 * size;
          for (let i = 0; i < 4; i++) {
            ctx.beginPath();
            ctx.moveTo(
              x + 16 * size,
              y - 14 * size + i * 7 * size + flutter + breathe
            );
            ctx.quadraticCurveTo(
              x + 21 * size,
              y - 11 * size + i * 7 * size + flutter + breathe,
              x + 23 * size,
              y - 9 * size + i * 7 * size + flutter + breathe
            );
            ctx.stroke();
          }

          // Smaller sparkles around wings!
          ctx.fillStyle = "#ffffff";
          for (let i = 0; i < 5; i++) {
            const angle = (i * Math.PI * 2) / 5 + Date.now() / 500;
            const sparkleX = x + Math.cos(angle) * 24 * size;
            const sparkleY = y + Math.sin(angle) * 16 * size + breathe;
            const sparkleSize =
              Math.sin(Date.now() / 200 + i) * 0.8 * size + 1.2 * size;

            ctx.save();
            ctx.translate(sparkleX, sparkleY);
            ctx.rotate(angle);
            ctx.fillRect(
              -sparkleSize / 2,
              -sparkleSize / 2,
              sparkleSize,
              sparkleSize
            );
            ctx.fillRect(
              -sparkleSize / 4,
              -sparkleSize,
              sparkleSize / 2,
              sparkleSize * 2
            );
            ctx.restore();
          }

          ctx.restore();
        },
        draw: (ctx, cat) => {
          // Halo draws on top!
          const size = CONFIG.cat.size / 60;
          const x = cat.x;
          const y = cat.y;
          const breathe = Math.sin(cat.animationFrame * 0.1) * 2;

          ctx.save();

          // Halo!
          ctx.strokeStyle = "#ffd700";
          ctx.lineWidth = 2.5 * size;
          ctx.beginPath();
          ctx.arc(x, y - 42 * size + breathe, 10 * size, 0, Math.PI * 2);
          ctx.stroke();

          // Halo inner glow
          ctx.strokeStyle = "rgba(255, 255, 0, 0.5)";
          ctx.lineWidth = 1.2 * size;
          ctx.beginPath();
          ctx.arc(x, y - 42 * size + breathe, 8.5 * size, 0, Math.PI * 2);
          ctx.stroke();

          ctx.restore();
        },
      },
    ];
    this.currentCosmetic = 0; // index in cosmetics array

    // Load persistent player state (coins, unlocked cosmetics, equipped skin)
    this.loadState && this.loadState();

    this.setupEventListeners();
    this.showStartScreen();
  }

  updateCoinsDisplay() {
    const coins = this.coins;
    let display;
    if (coins >= 1000000) {
      display = (coins / 1000000).toFixed(1) + "M";
    } else if (coins >= 1000) {
      display = (coins / 1000).toFixed(1) + "K";
    } else {
      display = coins;
    }
    document.getElementById("coins").textContent = display;
  }

  // Add coins and persist state
  addCoins(amount) {
    this.coins = (this.coins || 0) + amount;
    if (this.coins < 0) this.coins = 0;
    this.updateCoinsDisplay();
    this.saveState && this.saveState();
  }

  // Persist important player state (coins, unlocked cosmetics, equipped)
  saveState() {
    try {
      const state = {
        coins: this.coins || 0,
        unlockedCosmetics: this.unlockedCosmetics || ["none"],
        currentCosmeticId:
          this.cosmetics && this.cosmetics[this.currentCosmetic]
            ? this.cosmetics[this.currentCosmetic].id
            : "none",
        powerUpInventory: this.powerUpInventory || {},
        currentBreed: this.currentBreed || "orange_tabby",
        unlockedBreeds: this.unlockedBreeds || ["orange_tabby"],
        currentKeyboard: this.currentKeyboard || "default",
        unlockedKeyboards: this.unlockedKeyboards || ["default"],
        enemyStyle: this.enemyStyle || "evil",
      };
      localStorage.setItem("typeacat_state_v1", JSON.stringify(state));
    } catch (e) {
      console.warn("Could not save state to localStorage", e);
    }
  }

  // Save high score to leaderboard
  saveHighScore(score, wave, playerName = null) {
    try {
      let scores = this.loadHighScores();

      // Use provided name or default to Anonymous
      if (!playerName || playerName.trim() === "") {
        playerName = "Anonymous";
      }
      playerName = playerName.trim().substring(0, 15); // Max 15 characters

      // Add new score
      scores.push({
        score: score,
        wave: wave,
        name: playerName,
        date: new Date().toLocaleDateString(),
        mode: this.gameMode || "normal",
      });

      // Sort by score descending
      scores.sort((a, b) => b.score - a.score);

      // Keep only top 10
      scores = scores.slice(0, 10);

      localStorage.setItem("typeacat_highscores", JSON.stringify(scores));

      // Check if this is a new high score
      return scores[0].score === score;
    } catch (e) {
      console.warn("Could not save high score", e);
      return false;
    }
  }

  loadHighScores() {
    try {
      const raw = localStorage.getItem("typeacat_highscores");
      if (!raw) return [];
      return JSON.parse(raw);
    } catch (e) {
      console.warn("Could not load high scores", e);
      return [];
    }
  }

  loadState() {
    try {
      const raw = localStorage.getItem("typeacat_state_v1");
      if (!raw) {
        // Default starting state
        this.coins = this.coins || 500;
        this.unlockedCosmetics = ["none", "wizard_hat", "glasses"];
        this.unlockedBreeds = ["orange_tabby"];
        this.currentBreed = "orange_tabby";
        this.unlockedKeyboards = ["default"];
        this.currentKeyboard = "default";
        this.currentCosmetic = 0;
        this.updateCoinsDisplay();
        return;
      }
      const state = JSON.parse(raw);
      this.coins = typeof state.coins === "number" ? state.coins : 500;
      this.unlockedCosmetics = Array.isArray(state.unlockedCosmetics)
        ? state.unlockedCosmetics
        : ["none", "wizard_hat", "glasses"];
      this.powerUpInventory =
        typeof state.powerUpInventory === "object"
          ? state.powerUpInventory
          : {};
      this.currentBreed = state.currentBreed || "orange_tabby";
      this.unlockedBreeds = Array.isArray(state.unlockedBreeds)
        ? state.unlockedBreeds
        : ["orange_tabby"];
      this.currentKeyboard = state.currentKeyboard || "default";
      this.unlockedKeyboards = Array.isArray(state.unlockedKeyboards)
        ? state.unlockedKeyboards
        : ["default"];
      this.enemyStyle = state.enemyStyle || "evil";

      // Restore equipped cosmetic by id if possible
      if (state.currentCosmeticId && this.cosmetics) {
        const idx = this.cosmetics.findIndex(
          (c) => c.id === state.currentCosmeticId
        );
        if (idx >= 0) this.currentCosmetic = idx;
      }
      this.updateCoinsDisplay();
    } catch (e) {
      console.warn("Could not load state from localStorage", e);
      this.coins = this.coins || 500;
      this.unlockedCosmetics = ["none", "wizard_hat", "glasses"];
      this.unlockedBreeds = ["orange_tabby"];
      this.currentBreed = "orange_tabby";
      this.unlockedKeyboards = ["default"];
      this.currentKeyboard = "default";
      this.powerUpInventory = {};
      this.currentCosmetic = 0;
      this.updateCoinsDisplay();
    }
  }

  isCosmeticUnlocked(id) {
    return (this.unlockedCosmetics || []).includes(id);
  }

  unlockCosmetic(id) {
    if (!this.unlockedCosmetics) this.unlockedCosmetics = ["none"];
    if (!this.unlockedCosmetics.includes(id)) {
      this.unlockedCosmetics.push(id);
      this.saveState();
      return true;
    }
    return false;
  }

  cycleCosmetic() {
    // Cycle to the next unlocked cosmetic
    if (!this.unlockedCosmetics) this.unlockedCosmetics = ["none"];
    const len = this.cosmetics.length;
    for (let i = 1; i <= len; i++) {
      const candidate = (this.currentCosmetic + i) % len;
      const id = this.cosmetics[candidate].id;
      if (this.unlockedCosmetics.includes(id)) {
        this.currentCosmetic = candidate;
        // Persist equipped cosmetic
        this.saveState();
        break;
      }
    }
  }

  cycleBreed() {
    // Cycle to the next unlocked cat breed
    if (!this.unlockedBreeds) this.unlockedBreeds = ["orange_tabby"];
    const len = SHOP_ITEMS.breeds.length;
    const currentIndex = SHOP_ITEMS.breeds.findIndex(
      (b) => b.id === this.currentBreed
    );

    for (let i = 1; i <= len; i++) {
      const candidate = (currentIndex + i) % len;
      const id = SHOP_ITEMS.breeds[candidate].id;
      if (this.unlockedBreeds.includes(id)) {
        this.currentBreed = id;
        this.saveState();
        console.log(`Switched to breed: ${SHOP_ITEMS.breeds[candidate].name}`);
        break;
      }
    }
  }

  cycleKeyboard() {
    // Cycle to the next unlocked keyboard skin
    if (!this.unlockedKeyboards) this.unlockedKeyboards = ["default"];
    const len = SHOP_ITEMS.keyboards.length;
    const currentIndex = SHOP_ITEMS.keyboards.findIndex(
      (k) => k.id === this.currentKeyboard
    );

    for (let i = 1; i <= len; i++) {
      const candidate = (currentIndex + i) % len;
      const id = SHOP_ITEMS.keyboards[candidate].id;
      if (this.unlockedKeyboards.includes(id)) {
        this.currentKeyboard = id;
        this.saveState();
        console.log(
          `Switched to keyboard: ${SHOP_ITEMS.keyboards[candidate].name}`
        );
        break;
      }
    }
  }

  setupEventListeners() {
    document.addEventListener("keydown", (e) => {
      // Cheat mode toggle: press 'Ctrl+Shift+=' to enable/disable cheat mode
      if ((e.key === "=" || e.key === "+") && e.ctrlKey && e.shiftKey) {
        e.preventDefault();
        this.cheatMode = !this.cheatMode;
        console.log(`Cheat mode: ${this.cheatMode ? "ON" : "OFF"}`);
        this.showNotification(`Cheat mode: ${this.cheatMode ? "ON" : "OFF"}`, this.cheatMode ? "#00ff00" : "#ff0000");
        return;
      }

      // Boss test mode: press 'Ctrl+Shift+[' to skip to next boss wave (cheat mode only)
      if ((e.key === "[" || e.key === "{") && e.ctrlKey && e.shiftKey && this.cheatMode && this.state === "playing") {
        e.preventDefault();
        
        // Clear current boss if any
        if (this.boss) {
          this.boss = null;
          this.isBossWave = false;
        }
        
        // Jump to the next boss wave (always increment to the next one)
        const currentBossNumber = Math.floor(this.wave / CONFIG.boss.spawnEveryWaves);
        const nextBossWave = (currentBossNumber + 1) * CONFIG.boss.spawnEveryWaves;
        this.wave = nextBossWave;
        document.getElementById("wave").textContent = this.wave;
        this.enemies = [];
        this.spawnBoss();
        console.log(`Skipped to boss wave ${this.wave}`);
        this.showNotification(`Skipped to boss wave ${this.wave}`, "#ffff00");
        return;
      }

      // Help key: . only
      if (e.key === ".") {
        e.preventDefault();
        this.showHelp = !this.showHelp;
        // Redraw when not playing to show help overlay
        if (this.state !== "playing") {
          if (this.state === "start") {
            this.showStartScreen();
            if (this.showHelp) this.drawHelpOverlay();
          } else if (this.state === "gameover") {
            this.showGameOverScreen();
            if (this.showHelp) this.drawHelpOverlay();
          }
        }
        return;
      }

      // Mute toggle with - key (works in any state)
      if (e.key === "-" || e.key === "_") {
        e.preventDefault();
        if (isMusicPlaying) {
          BackgroundMusic.stop();
          // Also mute sound effects by disconnecting master volume
          masterVolume.disconnect();
        } else {
          BackgroundMusic.start();
          // Reconnect sound effects
          masterVolume.connect(audioContext.destination);
        }
        return;
      }

      if (this.state === "playing" || this.state === "paused") {
        if (e.key === "Escape") {
          e.preventDefault();
          this.togglePause();
          return;
        }
      }

      if (this.state === "playing") {
        // Number keys for powerups (1: shield, 2: apocalypse, 3: heal, 4: freeze)
        if (e.key === "1" || e.key === "2" || e.key === "3" || e.key === "4") {
          e.preventDefault();
          this.usePowerUpBySlot(parseInt(e.key));
          return;
        }

        // Typing letters
        if (e.key.length === 1 && /[a-zA-Z]/.test(e.key)) {
          e.preventDefault();
          this.handleTyping(e.key);
        } else if (e.key === " " && this.typingMode === "phrases") {
          // Allow space in phrase mode
          e.preventDefault();
          this.handleTyping(" ");
        } else if (e.key === "Backspace") {
          // Clear current input / cancel targeting
          e.preventDefault();
          if (this.activeTarget) {
            this.activeTarget.targeted = false;
            this.activeTarget.typedIndex = 0;
          }
          this.currentInput = "";
          this.activeTarget = null;
        } else if (e.key === "ArrowRight") {
          // Cycle cosmetics
          e.preventDefault();
          this.cycleCosmetic();
        } else if (e.key === "9") {
          // Cycle cat breeds
          e.preventDefault();
          this.cycleBreed();
        } else if (e.key === "0") {
          // Cycle keyboard skins
          e.preventDefault();
          this.cycleKeyboard();
        } else if (e.key === "`") {
          e.preventDefault();
          this.enterShop();
        }
      } else if (this.state === "shop") {
        if (e.key === "Escape" || e.key === "`") {
          e.preventDefault();
          this.exitShop();
        }
      } else if (this.state === "start" || this.state === "gameover") {
        // Handle name input for high scores
        if (this.state === "gameover" && this.showNameInput) {
          if (e.key === "Enter") {
            // Submit name and save high score
            e.preventDefault();
            this.isNewHighScore = this.saveHighScore(this.score, this.wave, this.nameInputText || "Anonymous");
            this.showNameInput = false;
            this.nameInputText = "";
          } else if (e.key === "Escape") {
            // Skip name input, use Anonymous
            e.preventDefault();
            this.isNewHighScore = this.saveHighScore(this.score, this.wave, "Anonymous");
            this.showNameInput = false;
            this.nameInputText = "";
          } else if (e.key === "Backspace") {
            // Delete last character
            e.preventDefault();
            this.nameInputText = this.nameInputText.slice(0, -1);
          } else if (e.key.length === 1 && this.nameInputText.length < 15) {
            // Add character (alphanumeric and some symbols only)
            if (/^[a-zA-Z0-9 _\-]$/.test(e.key)) {
              e.preventDefault();
              this.nameInputText += e.key;
            }
          }
          return; // Don't process other keys while name input is active
        }
        
        if (e.key === "Enter" || e.key === " ") {
          this.startGame();
        } else if (e.key === "Escape" && this.state === "gameover") {
          e.preventDefault();
          this.state = "start";
        } else if (e.key === "`") {
          e.preventDefault();
          this.enterShop();
        } else if (e.key === "Tab") {
          e.preventDefault();
          this.state = "leaderboard";
          this.showLeaderboard();
        }
      } else if (this.state === "leaderboard") {
        if (e.key === "Escape" || e.key === "Tab") {
          e.preventDefault();
          this.state = "start";
          this.showStartScreen();
        }
      }
    });

    this.canvas.addEventListener("click", (e) => {
      if (this.state === "shop") {
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        // Adjust y coordinate for scroll position
        const adjustedY = y + this.shopScrollY;

        console.log(
          `Shop click at y=${y}, adjustedY=${adjustedY}, scrollY=${this.shopScrollY}`
        );

        // Cat breeds purchasing - text drawn at y, clickable area from y-15 to y+5
        let itemY = 155; // Starting y position (130 header + 25 offset)
        SHOP_ITEMS.breeds.forEach((item) => {
          if (adjustedY >= itemY - 15 && adjustedY <= itemY + 5) {
            console.log(`Purchasing breed: ${item.id}`);
            this.purchaseItem(item.id, "breed");
          }
          itemY += 20;
        });

        // Keyboards purchasing
        itemY = 155 + SHOP_ITEMS.breeds.length * 20 + 40; // +15 gap + 25 header
        SHOP_ITEMS.keyboards.forEach((item) => {
          if (adjustedY >= itemY - 15 && adjustedY <= itemY + 5) {
            console.log(`Purchasing keyboard: ${item.id}`);
            this.purchaseItem(item.id, "keyboard");
          }
          itemY += 20;
        });

        // Cosmetics purchasing
        itemY =
          155 +
          SHOP_ITEMS.breeds.length * 20 +
          SHOP_ITEMS.keyboards.length * 20 +
          80;
        SHOP_ITEMS.cosmetics.forEach((item) => {
          if (adjustedY >= itemY - 15 && adjustedY <= itemY + 5) {
            console.log(`Purchasing cosmetic: ${item.id}`);
            this.purchaseItem(item.id, "cosmetic");
          }
          itemY += 20;
        });

        // Power-ups purchasing - these have 35px spacing instead of 20px
        itemY =
          155 +
          SHOP_ITEMS.breeds.length * 20 +
          SHOP_ITEMS.keyboards.length * 20 +
          SHOP_ITEMS.cosmetics.length * 20 +
          120;
        SHOP_ITEMS.powerUps.forEach((item) => {
          if (adjustedY >= itemY - 15 && adjustedY <= itemY + 20) {
            // Larger hitbox for powerups
            console.log(`Purchasing powerup: ${item.id}`);
            this.purchaseItem(item.id, "powerup");
          }
          itemY += 35; // Powerups use 35px spacing
        });

        this.drawShop();
      }
    });

    // Mouse wheel for help scrolling
    this.canvas.addEventListener("wheel", (e) => {
      if (this.showHelp) {
        e.preventDefault();
        this.helpScrollY += e.deltaY * 0.5;
        // Clamp scroll position using calculated max from drawHelpOverlay
        this.helpScrollY = Math.max(0, this.helpScrollY);
        this.helpScrollY = Math.min(this.helpMaxScrollY || 0, this.helpScrollY);

        // Redraw the appropriate screen with the help overlay
        if (this.state === "start") {
          this.showStartScreen();
          if (this.showHelp) this.drawHelpOverlay();
        } else if (this.state === "gameover") {
          this.showGameOverScreen();
          if (this.showHelp) this.drawHelpOverlay();
        } else {
          // During 'playing' or 'paused', the game loop handles drawing
        }
      } else if (this.state === "shop") {
        // Shop scrolling
        e.preventDefault();
        this.shopScrollY += e.deltaY * 0.5;
        // Clamp scroll position using calculated max from drawShop
        this.shopScrollY = Math.max(0, this.shopScrollY);
        this.shopScrollY = Math.min(this.shopMaxScrollY || 0, this.shopScrollY);
        this.drawShop();
      }
    });

    // Canvas click to start or toggle mode
    this.canvas.addEventListener("click", (e) => {
      if (this.state === "start") {
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        // Check for game mode toggle clicks (y=250)
        if (y > 235 && y < 265) {
          if (
            x > CONFIG.canvas.width / 2 - 120 &&
            x < CONFIG.canvas.width / 2 - 40
          ) {
            this.gameMode = "arcade";
            this.showStartScreen();
            return;
          }
          if (
            x > CONFIG.canvas.width / 2 + 40 &&
            x < CONFIG.canvas.width / 2 + 120
          ) {
            this.gameMode = "endless";
            this.showStartScreen();
            return;
          }
        }

        // Check for difficulty modifier clicks (y=290)
        if (this.gameMode === "endless" && y > 275 && y < 305) {
          if (
            x > CONFIG.canvas.width / 2 - 160 &&
            x < CONFIG.canvas.width / 2 - 80
          ) {
            this.difficultyModifier = "easy";
            this.showStartScreen();
            return;
          }
          if (
            x > CONFIG.canvas.width / 2 - 40 &&
            x < CONFIG.canvas.width / 2 + 40
          ) {
            this.difficultyModifier = "hard";
            this.showStartScreen();
            return;
          }
          if (
            x > CONFIG.canvas.width / 2 + 80 &&
            x < CONFIG.canvas.width / 2 + 160
          ) {
            this.difficultyModifier = "insane";
            this.showStartScreen();
            return;
          }
        }

        // Check for typing mode clicks (y=320)
        if (this.gameMode === "endless" && y > 305 && y < 335) {
          if (
            x > CONFIG.canvas.width / 2 - 100 &&
            x < CONFIG.canvas.width / 2 - 20
          ) {
            this.typingMode = "words";
            this.showStartScreen();
            return;
          }
          if (
            x > CONFIG.canvas.width / 2 + 20 &&
            x < CONFIG.canvas.width / 2 + 100
          ) {
            this.typingMode = "phrases";
            this.showStartScreen();
            return;
          }
        }

        // Check for enemy style toggle (y=580)
        if (y > 565 && y < 595) {
          if (
            x > CONFIG.canvas.width / 2 - 80 &&
            x < CONFIG.canvas.width / 2 - 20
          ) {
            this.enemyStyle = "cute";
            this.saveState();
            this.showStartScreen();
            return;
          }
          if (
            x > CONFIG.canvas.width / 2 + 20 &&
            x < CONFIG.canvas.width / 2 + 80
          ) {
            this.enemyStyle = "evil";
            this.saveState();
            this.showStartScreen();
            return;
          }
        }
      }

      if (this.state === "start" || this.state === "gameover") {
        // Initialize audio context on first user interaction
        initAudio();
        this.startGame();
      }
    });
  }

  showStartScreen() {
    this.ctx.fillStyle = "rgba(0, 0, 0, 0.95)";
    this.ctx.fillRect(0, 0, CONFIG.canvas.width, CONFIG.canvas.height);

    this.ctx.font = '36px "Press Start 2P"';
    this.ctx.fillStyle = "#ff00ff";
    this.ctx.textAlign = "center";
    this.ctx.shadowColor = "#ff00ff";
    this.ctx.shadowBlur = 15;
    this.ctx.fillText("CaType", CONFIG.canvas.width / 2, 145);
    this.ctx.shadowBlur = 0;

    // Game Mode Toggle
    this.ctx.font = '16px "Press Start 2P"';
    this.ctx.fillStyle = this.gameMode === "arcade" ? "#ffff00" : "#666666";
    this.ctx.fillText("Arcade", CONFIG.canvas.width / 2 - 80, 250);
    this.ctx.fillStyle = this.gameMode === "endless" ? "#ffff00" : "#666666";
    this.ctx.fillText("Endless", CONFIG.canvas.width / 2 + 80, 250);

    // Difficulty Modifiers (only for Endless mode)
    if (this.gameMode === "endless") {
      this.ctx.font = '12px "Press Start 2P"';
      this.ctx.fillStyle =
        this.difficultyModifier === "easy" ? "#00ff00" : "#555555";
      this.ctx.fillText("Easy", CONFIG.canvas.width / 2 - 120, 290);
      this.ctx.fillStyle =
        this.difficultyModifier === "hard" ? "#ffaa00" : "#555555";
      this.ctx.fillText("Hard", CONFIG.canvas.width / 2, 290);
      this.ctx.fillStyle =
        this.difficultyModifier === "insane" ? "#ff0000" : "#555555";
      this.ctx.fillText("Insane", CONFIG.canvas.width / 2 + 120, 290);

      this.ctx.font = '10px "Press Start 2P"';
      this.ctx.fillStyle = this.typingMode === "words" ? "#00ffff" : "#555555";
      this.ctx.fillText("Words", CONFIG.canvas.width / 2 - 60, 320);
      this.ctx.fillStyle =
        this.typingMode === "phrases" ? "#00ffff" : "#555555";
      this.ctx.fillText("Phrases", CONFIG.canvas.width / 2 + 60, 320);
    }

    // Simplified instructions
    this.ctx.font = '14px "Press Start 2P"';
    this.ctx.fillStyle = "#ffffff";
    this.ctx.fillText("START TYPING TO BEGIN", CONFIG.canvas.width / 2, 400);

    this.ctx.font = '10px "Press Start 2P"';
    this.ctx.fillStyle = "#00ffff";
    this.ctx.fillText("Press . for HELP", CONFIG.canvas.width / 2, 440);
    this.ctx.fillText(
      "Press TAB for LEADERBOARD",
      CONFIG.canvas.width / 2,
      460
    );

    // Blinking start indicator
    this.ctx.font = '18px "Press Start 2P"';
    this.ctx.fillStyle = "#00ff00";
    const blink = Math.floor(Date.now() / 500) % 2;
    if (blink) {
      this.ctx.fillText(">>> CLICK TO START <<<", CONFIG.canvas.width / 2, 520);
    }

    // Bottom hints
    this.ctx.font = '8px "Press Start 2P"';
    this.ctx.fillStyle = "#666666";
    this.ctx.fillText("` (backtick) = Shop", CONFIG.canvas.width / 2, 600);
    this.ctx.fillText(
      "Earn coins defeat enemies",
      CONFIG.canvas.width / 2,
      620
    );

    // Enemy style toggle
    this.ctx.font = '10px "Press Start 2P"';
    this.ctx.fillStyle = "#888888";
    this.ctx.fillText("Enemy Style:", CONFIG.canvas.width / 2, 560);
    this.ctx.fillStyle = this.enemyStyle === "cute" ? "#ff69b4" : "#666666";
    this.ctx.fillText("Cute", CONFIG.canvas.width / 2 - 50, 580);
    this.ctx.fillStyle = this.enemyStyle === "evil" ? "#ff0000" : "#666666";
    this.ctx.fillText("Evil", CONFIG.canvas.width / 2 + 50, 580);
  }

  showGameOverScreen() {
    // Minecraft-style death screen
    const gradient = this.ctx.createLinearGradient(
      0,
      0,
      0,
      CONFIG.canvas.height
    );
    gradient.addColorStop(0, "rgba(128, 0, 0, 0.8)");
    gradient.addColorStop(0.5, "rgba(64, 0, 0, 0.9)");
    gradient.addColorStop(1, "rgba(0, 0, 0, 0.95)");
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, CONFIG.canvas.width, CONFIG.canvas.height);

    this.ctx.font = '48px "Press Start 2P"';
    this.ctx.fillStyle = "#ff0000";
    this.ctx.textAlign = "center";
    this.ctx.shadowColor = "#000000";
    this.ctx.shadowBlur = 8;
    this.ctx.fillText("You Died!", CONFIG.canvas.width / 2, 100);
    this.ctx.shadowBlur = 0;

    this.ctx.font = '20px "Press Start 2P"';
    this.ctx.fillStyle = "#ffffff";
    this.ctx.fillText(`Score: ${this.score}`, CONFIG.canvas.width / 2, 170);

    // New high score notification
    if (this.isNewHighScore) {
      this.ctx.font = '16px "Press Start 2P"';
      this.ctx.fillStyle = "#ffff00";
      const blink = Math.floor(Date.now() / 300) % 2;
      if (blink) {
        this.ctx.fillText("★ NEW HIGH SCORE! ★", CONFIG.canvas.width / 2, 210);
      }
    }

    // Draw leaderboard
    this.ctx.font = '14px "Press Start 2P"';
    this.ctx.fillStyle = "#ffaa00";
    this.ctx.fillText("━━ LEADERBOARD ━━", CONFIG.canvas.width / 2, 260);

    const scores = this.loadHighScores();
    this.ctx.font = '10px "Press Start 2P"';

    for (let i = 0; i < Math.min(5, scores.length); i++) {
      const yPos = 290 + i * 35;
      const isCurrentScore =
        scores[i].score === this.score && i === 0 && this.isNewHighScore;

      // Rank
      this.ctx.textAlign = "right";
      this.ctx.fillStyle = isCurrentScore ? "#ffff00" : "#888888";
      this.ctx.fillText(`${i + 1}.`, 140, yPos);

      // Name
      this.ctx.textAlign = "left";
      this.ctx.fillStyle = isCurrentScore ? "#ffff00" : "#00ffff";
      this.ctx.fillText(scores[i].name || "Player", 150, yPos);

      // Score
      this.ctx.fillStyle = isCurrentScore ? "#ffff00" : "#ffffff";
      this.ctx.fillText(scores[i].score.toString(), 320, yPos);

      // Wave
      this.ctx.fillStyle = isCurrentScore ? "#ffaa00" : "#aaaaaa";
      this.ctx.fillText(`W${scores[i].wave}`, 420, yPos);

      // Date
      this.ctx.textAlign = "right";
      this.ctx.fillStyle = isCurrentScore ? "#ffaa00" : "#666666";
      this.ctx.fillText(scores[i].date, 720, yPos + 7);
    }

    if (scores.length === 0) {
      this.ctx.textAlign = "center";
      this.ctx.fillStyle = "#666666";
      this.ctx.fillText("No scores yet!", CONFIG.canvas.width / 2, 320);
    }

    this.ctx.textAlign = "center";
    this.ctx.font = '14px "Press Start 2P"';
    this.ctx.fillStyle = "#ffff00";
    const blink = Math.floor(Date.now() / 500) % 2;
    if (blink) {
      this.ctx.fillText("Click to Respawn", CONFIG.canvas.width / 2, 530);
    }

    // Add option to return to menu
    this.ctx.font = '10px "Press Start 2P"';
    this.ctx.fillStyle = "#888888";
    this.ctx.fillText("Press ESC for Main Menu", CONFIG.canvas.width / 2, 560);
    
    // Name input overlay (if active)
    if (this.showNameInput) {
      // Dark overlay
      this.ctx.fillStyle = "rgba(0, 0, 0, 0.85)";
      this.ctx.fillRect(0, 0, CONFIG.canvas.width, CONFIG.canvas.height);
      
      // Input box background
      const boxWidth = 500;
      const boxHeight = 200;
      const boxX = (CONFIG.canvas.width - boxWidth) / 2;
      const boxY = (CONFIG.canvas.height - boxHeight) / 2;
      
      this.ctx.fillStyle = "#1a1a1a";
      this.ctx.fillRect(boxX, boxY, boxWidth, boxHeight);
      this.ctx.strokeStyle = "#ffaa00";
      this.ctx.lineWidth = 3;
      this.ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);
      
      // Title
      this.ctx.font = '16px "Press Start 2P"';
      this.ctx.fillStyle = "#ffff00";
      this.ctx.textAlign = "center";
      this.ctx.fillText("NEW HIGH SCORE!", CONFIG.canvas.width / 2, boxY + 40);
      
      // Prompt
      this.ctx.font = '10px "Press Start 2P"';
      this.ctx.fillStyle = "#ffffff";
      this.ctx.fillText("Enter your name (optional):", CONFIG.canvas.width / 2, boxY + 75);
      
      // Input field background
      const inputWidth = 400;
      const inputHeight = 40;
      const inputX = (CONFIG.canvas.width - inputWidth) / 2;
      const inputY = boxY + 90;
      
      this.ctx.fillStyle = "#000000";
      this.ctx.fillRect(inputX, inputY, inputWidth, inputHeight);
      this.ctx.strokeStyle = "#00ffff";
      this.ctx.lineWidth = 2;
      this.ctx.strokeRect(inputX, inputY, inputWidth, inputHeight);
      
      // Input text
      this.ctx.font = '14px "Press Start 2P"';
      this.ctx.fillStyle = "#00ffff";
      this.ctx.textAlign = "left";
      const displayText = this.nameInputText || "";
      this.ctx.fillText(displayText, inputX + 10, inputY + 27);
      
      // Blinking cursor
      this.nameInputCursorBlink = (this.nameInputCursorBlink + 1) % 60;
      if (this.nameInputCursorBlink < 30) {
        const textWidth = this.ctx.measureText(displayText).width;
        this.ctx.fillStyle = "#00ffff";
        this.ctx.fillRect(inputX + 10 + textWidth, inputY + 10, 2, 20);
      }
      
      // Instructions
      this.ctx.font = '8px "Press Start 2P"';
      this.ctx.fillStyle = "#aaaaaa";
      this.ctx.textAlign = "center";
      this.ctx.fillText("Press ENTER to submit or ESC to skip", CONFIG.canvas.width / 2, boxY + 160);
      this.ctx.fillText("(max 15 characters: letters, numbers, spaces, - and _)", CONFIG.canvas.width / 2, boxY + 178);
    }
  }

  showLeaderboard() {
    this.ctx.fillStyle = "rgba(0, 0, 0, 0.95)";
    this.ctx.fillRect(0, 0, CONFIG.canvas.width, CONFIG.canvas.height);

    // Title
    this.ctx.font = '36px "Press Start 2P"';
    this.ctx.fillStyle = "#ff00ff";
    this.ctx.textAlign = "center";
    this.ctx.shadowColor = "#ff00ff";
    this.ctx.shadowBlur = 15;
    this.ctx.fillText("LEADERBOARD", CONFIG.canvas.width / 2, 80);
    this.ctx.shadowBlur = 0;

    // Load scores
    const scores = this.loadHighScores();

    // Column headers
    this.ctx.font = '10px "Press Start 2P"';
    this.ctx.fillStyle = "#888888";
    this.ctx.textAlign = "right";
    this.ctx.fillText("#", 140, 140);
    this.ctx.textAlign = "left";
    this.ctx.fillText("NAME", 150, 140);
    this.ctx.fillText("SCORE", 320, 140);
    this.ctx.fillText("WAVE", 420, 140);
    this.ctx.fillText("MODE", 500, 140);
    this.ctx.textAlign = "right";
    this.ctx.fillText("DATE", 750, 140);

    // Draw all scores (top 10)
    for (let i = 0; i < Math.min(10, scores.length); i++) {
      const yPos = 180 + i * 40;

      // Rank
      this.ctx.textAlign = "right";
      this.ctx.fillStyle = i < 3 ? "#ffaa00" : "#888888";
      this.ctx.fillText(`${i + 1}.`, 140, yPos);

      // Name
      this.ctx.textAlign = "left";
      this.ctx.fillStyle = i < 3 ? "#00ffff" : "#aaaaaa";
      this.ctx.fillText(scores[i].name || "Player", 150, yPos);

      // Score
      this.ctx.fillStyle = i < 3 ? "#ffff00" : "#ffffff";
      this.ctx.fillText(scores[i].score.toString(), 320, yPos);

      // Wave
      this.ctx.fillStyle = i < 3 ? "#ff69b4" : "#aaaaaa";
      this.ctx.fillText(`W${scores[i].wave}`, 420, yPos);

      // Mode
      this.ctx.fillStyle = "#888888";
      const modeText = scores[i].mode === "arcade" ? "ARC" : "END";
      this.ctx.fillText(modeText, 500, yPos);

      // Date
      this.ctx.textAlign = "right";
      this.ctx.fillStyle = "#666666";
      this.ctx.fillText(scores[i].date, 750, yPos);
    }

    if (scores.length === 0) {
      this.ctx.textAlign = "center";
      this.ctx.fillStyle = "#666666";
      this.ctx.font = '14px "Press Start 2P"';
      this.ctx.fillText("No scores yet!", CONFIG.canvas.width / 2, 300);
      this.ctx.font = '10px "Press Start 2P"';
      this.ctx.fillText("Be the first to play!", CONFIG.canvas.width / 2, 330);
    }

    // Instructions
    this.ctx.textAlign = "center";
    this.ctx.font = '12px "Press Start 2P"';
    this.ctx.fillStyle = "#00ff00";
    const blink = Math.floor(Date.now() / 500) % 2;
    if (blink) {
      this.ctx.fillText(
        "Press ESC or TAB to Return",
        CONFIG.canvas.width / 2,
        640
      );
    }
  }

  startGame() {
    this.state = "playing";
    this.score = 0;
    // Preserve coins from saved state; ensure numeric
    this.coins = typeof this.coins === "number" ? this.coins : 0;
    this.wave = 1;
    this.waveCleared = false; // Reset wave clear flag
    this.enemiesSpawnedThisWave = 0; // Track enemies spawned in current wave
    this.maxEnemiesThisWave = 8; // Start with 8 enemies in wave 1 (easier)
    this.cat = new Cat(CONFIG.canvas.width / 2, CONFIG.canvas.height / 2);
    this.enemies = [];
    this.boss = null;
    this.isBossWave = false;
    this.spellEffects = [];
    this.particles = [];
    this.activeTarget = null;
    this.activeBoss = null;
    this.currentInput = "";
    this.comboCount = 0;
    this.comboTimer = 0;
    this.waveNotification = null;
    this.rewardNotification = null;
    this.shieldActive = false;
    this.shieldDuration = 0;
    this.slowEnemiesActive = false;
    this.slowEnemiesDuration = 0;
    this.freezeActive = false;
    this.freezeDuration = 0;
    this.frozenEnemies = [];

    // Clear apocalypse countdown if active
    if (this.apocalypseCountdownInterval) {
      clearInterval(this.apocalypseCountdownInterval);
      this.apocalypseCountdownInterval = null;
    }
    this.apocalypseCountdown = 0;
    // Don't reset powerUpInventory - it's persistent!
    this.lastSpawnTime = Date.now();
  // Powerup cooldown tracking
  this.powerupCooldownMs = 3000; // 3 seconds between uses
  this.lastPowerupUsedAt = 0;

    document.getElementById("score").textContent = "0";
    document.getElementById("wave").textContent = "1";
    this.updateCoinsDisplay();
    document.getElementById("health-bar").style.width = "100%";

    // Hide wave display in endless mode
    const waveDisplay = document.getElementById("wave-display");
    if (this.gameMode === "endless") {
      waveDisplay.style.display = "none";
    } else {
      waveDisplay.style.display = "block";
    }

    // Start background music
    BackgroundMusic.start();

    // Don't spawn initial enemies - let the wave system handle it
    console.log(
      `=== WAVE 1 START - ${this.maxEnemiesThisWave} enemies total ===`
    );

    this.lastTime = performance.now();
    this.gameLoop(this.lastTime);
  }

  enterShop() {
    if (this.state === "shop") return;
    this.previousState = this.state;
    this.state = "shop";
    this.shopScrollY = 0; // Reset scroll when entering shop
    BackgroundMusic.stop();
    this.drawShop();
  }

  exitShop() {
    if (this.state !== "shop") return;
    this.state = this.previousState;
    this.shopScrollY = 0; // Reset scroll when exiting
    if (this.state === "start") {
      this.showStartScreen();
    } else if (this.state === "gameover") {
      this.showGameOverScreen();
    }
  }

  purchaseItem(itemId, itemType) {
    console.log(
      `purchaseItem called with: itemId="${itemId}", itemType="${itemType}"`
    );

    let item;
    if (itemType === "breed") {
      item = SHOP_ITEMS.breeds.find((b) => b.id === itemId);
    } else if (itemType === "cosmetic") {
      item = SHOP_ITEMS.cosmetics.find((c) => c.id === itemId);
    } else if (itemType === "keyboard") {
      item = SHOP_ITEMS.keyboards.find((k) => k.id === itemId);
    } else if (itemType === "powerup") {
      item = SHOP_ITEMS.powerUps.find((p) => p.id === itemId);
    }

    if (!item) {
      console.log("Item not found!");
      return;
    }

    console.log(`Found item: ${item.name}, cost: ${item.cost}`);

    // If cheat mode is ON, make everything free
    const finalCost = this.cheatMode ? 0 : item.cost;

    if (itemType === "breed") {
      if (this.unlockedBreeds.includes(item.id)) {
        // Already unlocked - just equip it (free)
        this.currentBreed = item.id;
        this.saveState();
        SoundFX.correctType();
        console.log(`Equipped breed: ${item.name}`);
        return;
      }
      if (this.coins >= finalCost) {
        this.addCoins(-finalCost);
        this.unlockedBreeds.push(item.id);
        this.currentBreed = item.id; // Auto-equip new breed
        this.saveState();
        SoundFX.rewardGranted();
        console.log(`Purchased breed: ${item.name}`);
      } else {
        SoundFX.wrongType();
      }
    } else if (itemType === "keyboard") {
      if (this.unlockedKeyboards.includes(item.id)) {
        // Already unlocked - just equip it (free)
        this.currentKeyboard = item.id;
        this.saveState();
        SoundFX.correctType();
        console.log(`Equipped keyboard: ${item.name}`);
        return;
      }
      if (this.coins >= finalCost) {
        this.addCoins(-finalCost);
        this.unlockedKeyboards.push(item.id);
        this.currentKeyboard = item.id; // Auto-equip new keyboard
        this.saveState();
        SoundFX.rewardGranted();
        console.log(`Purchased keyboard: ${item.name}`);
      } else {
        SoundFX.wrongType();
      }
    } else if (itemType === "cosmetic") {
      if (this.isCosmeticUnlocked(item.id)) {
        // Already unlocked - equip it (free)
        const cosmeticIndex = this.cosmetics.findIndex(c => c.id === item.id);
        if (cosmeticIndex !== -1) {
          this.currentCosmetic = cosmeticIndex;
          this.saveState();
          SoundFX.correctType();
          console.log(`Equipped cosmetic: ${item.name}`);
        }
        return;
      }
      if (this.coins >= finalCost) {
        this.addCoins(-finalCost);
        this.unlockCosmetic(item.id);
        // Auto-equip newly purchased cosmetic
        const cosmeticIndex = this.cosmetics.findIndex(c => c.id === item.id);
        if (cosmeticIndex !== -1) {
          this.currentCosmetic = cosmeticIndex;
        }
        SoundFX.rewardGranted();
        console.log(`Purchased cosmetic: ${item.name}`);
      } else {
        SoundFX.wrongType();
      }
    } else if (itemType === "powerup") {
      if (this.coins >= finalCost) {
        // Powerup - add to inventory count
        this.addCoins(-finalCost);
        if (!this.powerUpInventory) this.powerUpInventory = {};
        this.powerUpInventory[item.id] =
          (this.powerUpInventory[item.id] || 0) + 1;
        this.saveState();
        SoundFX.rewardGranted();
        console.log(
          `Added powerup ${item.id}. Inventory:`,
          this.powerUpInventory
        );
      } else {
        SoundFX.wrongType();
      }
    }
  }

  drawShop() {
    this.ctx.fillStyle = "rgba(0, 0, 0, 0.9)";
    this.ctx.fillRect(0, 0, CONFIG.canvas.width, CONFIG.canvas.height);

    this.ctx.font = '20px "Press Start 2P"';
    this.ctx.fillStyle = "#ffff00";
    this.ctx.textAlign = "center";
    this.ctx.fillText("SHOP", CONFIG.canvas.width / 2, 60);

    this.ctx.font = '11px "Press Start 2P"';
    this.ctx.fillStyle = "#ffffff";
    this.ctx.fillText(`Your Coins: ${this.coins}`, CONFIG.canvas.width / 2, 90);

    // Scroll hint
    this.ctx.font = '8px "Press Start 2P"';
    this.ctx.fillStyle = "#666666";
    this.ctx.fillText("Scroll with mouse wheel", CONFIG.canvas.width / 2, 110);

    // Calculate total content height
    const headerHeight = 130;
    const footerHeight = 50; // Space for exit instructions
    const breedsHeight = 25 + SHOP_ITEMS.breeds.length * 20 + 15;
    const keyboardsHeight = 25 + SHOP_ITEMS.keyboards.length * 20 + 15;
    const cosmeticsHeight = 25 + SHOP_ITEMS.cosmetics.length * 20 + 15;
    const powerUpsHeight = 25 + SHOP_ITEMS.powerUps.length * 35 + 15;
    const totalContentHeight =
      headerHeight +
      breedsHeight +
      keyboardsHeight +
      cosmeticsHeight +
      powerUpsHeight;
    const maxScrollY = Math.max(
      0,
      totalContentHeight - CONFIG.canvas.height + footerHeight
    );

    // Apply scroll offset to content
    this.ctx.save();
    this.ctx.translate(0, -this.shopScrollY);

    let y = 130;
    this.ctx.textAlign = "left";

    // Cat Breeds Section
    this.ctx.font = '12px "Press Start 2P"';
    this.ctx.fillStyle = "#ffa500";
    this.ctx.fillText("Cat Breeds", 100, y);
    y += 25;

    this.ctx.font = '10px "Press Start 2P"';
    SHOP_ITEMS.breeds.forEach((item) => {
      const isUnlocked = this.unlockedBreeds.includes(item.id);
      const isCurrent = this.currentBreed === item.id;
      this.ctx.fillStyle = isUnlocked
        ? isCurrent
          ? "#00ff00"
          : "#888888"
        : "#ffffff";
      const costText = this.cheatMode ? "FREE" : (isUnlocked ? (isCurrent ? "Equipped" : "Click to Equip") : `${item.cost} coins`);
      const text = `${item.name} - ${costText}`;
      this.ctx.fillText(text, 120, y);
      y += 20;
    });

    // Keyboard Skins Section
    y += 15;
    this.ctx.font = '12px "Press Start 2P"';
    this.ctx.fillStyle = "#00ff88";
    this.ctx.fillText("Keyboard Skins", 100, y);
    y += 25;

    this.ctx.font = '10px "Press Start 2P"';
    SHOP_ITEMS.keyboards.forEach((item) => {
      const isUnlocked = this.unlockedKeyboards.includes(item.id);
      const isCurrent = this.currentKeyboard === item.id;
      this.ctx.fillStyle = isUnlocked
        ? isCurrent
          ? "#00ff00"
          : "#888888"
        : "#ffffff";
      const costText = this.cheatMode ? "FREE" : (isUnlocked ? (isCurrent ? "Equipped" : "Click to Equip") : `${item.cost} coins`);
      const text = `${item.name} - ${costText}`;
      this.ctx.fillText(text, 120, y);
      y += 20;
    });

    // Cosmetics Section
    y += 15;
    this.ctx.font = '12px "Press Start 2P"';
    this.ctx.fillStyle = "#ffb3e6";
    this.ctx.fillText("Cosmetics", 100, y);
    y += 25;

    this.ctx.font = '10px "Press Start 2P"';
    SHOP_ITEMS.cosmetics.forEach((item) => {
      const isUnlocked = this.isCosmeticUnlocked(item.id);
      const cosmeticIndex = this.cosmetics.findIndex(c => c.id === item.id);
      const isCurrent = this.currentCosmetic === cosmeticIndex;
      this.ctx.fillStyle = isUnlocked 
        ? isCurrent 
          ? "#00ff00"
          : "#888888" 
        : "#ffffff";
      const costText = this.cheatMode ? "FREE" : (isUnlocked ? (isCurrent ? "Equipped" : "Click to Equip") : `${item.cost} coins`);
      const text = `${item.name} - ${costText}`;
      this.ctx.fillText(text, 120, y);
      y += 20;
    });

    // Power-ups Section
    y += 15;
    this.ctx.font = '12px "Press Start 2P"';
    this.ctx.fillStyle = "#00ffff";
    this.ctx.fillText("Power-ups", 100, y);
    y += 25;

    this.ctx.font = '10px "Press Start 2P"';
    SHOP_ITEMS.powerUps.forEach((item) => {
      this.ctx.fillStyle = "#ffffff";
      const ownedCount =
        this.powerUpInventory && this.powerUpInventory[item.id]
          ? this.powerUpInventory[item.id]
          : 0;
      const costText = this.cheatMode ? "FREE" : `${item.cost} coins`;
      const text = `${item.name} - ${costText} ${
        ownedCount > 0 ? `(Owned: ${ownedCount})` : ""
      }`;
      this.ctx.fillText(text, 120, y);

      // Description
      this.ctx.font = '7px "Press Start 2P"';
      this.ctx.fillStyle = "#888888";
      this.ctx.fillText(item.description, 140, y + 12);
      this.ctx.font = '10px "Press Start 2P"';
      y += 35;
    });

    this.ctx.restore(); // Restore translation

    // Draw scrollbar if content exceeds viewport
    if (maxScrollY > 0) {
      const scrollbarX = CONFIG.canvas.width - 15;
      const scrollbarY = 120;
      const scrollbarHeight = CONFIG.canvas.height - 170;
      const scrollbarWidth = 8;

      // Scrollbar track
      this.ctx.fillStyle = "#333333";
      this.ctx.fillRect(
        scrollbarX,
        scrollbarY,
        scrollbarWidth,
        scrollbarHeight
      );

      // Scrollbar thumb
      const thumbHeight = Math.max(
        30,
        scrollbarHeight * (CONFIG.canvas.height / totalContentHeight)
      );
      const thumbY =
        scrollbarY +
        (this.shopScrollY / maxScrollY) * (scrollbarHeight - thumbHeight);
      this.ctx.fillStyle = "#888888";
      this.ctx.fillRect(scrollbarX, thumbY, scrollbarWidth, thumbHeight);
    }

    // Instructions (fixed at bottom, not scrolling)
    this.ctx.font = '10px "Press Start 2P"';
    this.ctx.fillStyle = "#888888";
    this.ctx.textAlign = "center";
    this.ctx.fillText(
      "Press ESC or ` to exit shop",
      CONFIG.canvas.width / 2,
      CONFIG.canvas.height - 30
    );

    // Store maxScrollY for use in scroll event
    this.shopMaxScrollY = maxScrollY;
  }

  getWordDifficulty() {
    // In endless mode, use the difficulty modifier
    if (this.gameMode === "endless") {
      switch (this.difficultyModifier) {
        case "easy":
          return "l1_easy";
        case "hard":
          return "l6_hard";
        case "insane":
          return "l8_extreme";
        default:
          return "l4_medium";
      }
    }

    // In arcade mode, use 8-step progression to smooth difficulty
    // Waves: 1-2, 3-4, 5-6, 7-8, 9-10, 11-12, 13-16, 17+
    if (this.wave <= 2) return "l1_easy";
    if (this.wave <= 4) return "l2_easyPlus";
    if (this.wave <= 6) return "l3_normal";
    if (this.wave <= 8) return "l4_medium";
    if (this.wave <= 10) return "l5_mediumPlus";
    if (this.wave <= 12) return "l6_hard";
    if (this.wave <= 16) return "l7_veryHard";
    return "l8_extreme";
  }

  getRandomWord() {
    // Handle phrases mode
    if (this.typingMode === "phrases") {
      return PHRASES[Math.floor(Math.random() * PHRASES.length)];
    }

    // Handle words mode - mixed difficulty with chances
    const rand = Math.random();
    const wave = this.wave;
    
    // Waves 1-3: Mostly easy words, chance for medium
    if (wave <= 3) {
      if (rand < 0.7) return this.getWordFromPool("l1_easy");
      if (rand < 0.9) return this.getWordFromPool("l2_easyPlus");
      return this.getWordFromPool("l3_normal");
    }
    
    // Waves 4-6: Mix of easy+ and medium, chance for hard
    if (wave <= 6) {
      if (rand < 0.1) return this.getWordFromPool("l1_easy"); // 10% easy
      if (rand < 0.4) return this.getWordFromPool("l2_easyPlus"); // 30% easy+
      if (rand < 0.8) return this.getWordFromPool("l3_normal"); // 40% normal
      return this.getWordFromPool("l4_medium"); // 20% medium
    }
    
    // Waves 7-9: Mix of medium difficulty, rare easy
    if (wave <= 9) {
      if (rand < 0.05) return this.getWordFromPool("l1_easy"); // 5% easy
      if (rand < 0.15) return this.getWordFromPool("l2_easyPlus"); // 10% easy+
      if (rand < 0.35) return this.getWordFromPool("l3_normal"); // 20% normal
      if (rand < 0.7) return this.getWordFromPool("l4_medium"); // 35% medium
      return this.getWordFromPool("l5_mediumPlus"); // 30% medium+
    }
    
    // Waves 10-12: Harder words, occasional breathers
    if (wave <= 12) {
      if (rand < 0.05) return this.getWordFromPool("l2_easyPlus"); // 5% easy+
      if (rand < 0.15) return this.getWordFromPool("l3_normal"); // 10% normal
      if (rand < 0.35) return this.getWordFromPool("l4_medium"); // 20% medium
      if (rand < 0.65) return this.getWordFromPool("l5_mediumPlus"); // 30% medium+
      return this.getWordFromPool("l6_hard"); // 35% hard
    }
    
    // Waves 13-16: Very hard, but with breaks
    if (wave <= 16) {
      if (rand < 0.05) return this.getWordFromPool("l2_easyPlus"); // 5% easy+
      if (rand < 0.15) return this.getWordFromPool("l4_medium"); // 10% medium
      if (rand < 0.35) return this.getWordFromPool("l5_mediumPlus"); // 20% medium+
      if (rand < 0.65) return this.getWordFromPool("l6_hard"); // 30% hard
      return this.getWordFromPool("l7_veryHard"); // 35% very hard
    }
    
    // Wave 17+: Extreme difficulty, occasional breaks
    if (rand < 0.05) return this.getWordFromPool("l3_normal"); // 5% normal
    if (rand < 0.15) return this.getWordFromPool("l5_mediumPlus"); // 10% medium+
    if (rand < 0.35) return this.getWordFromPool("l6_hard"); // 20% hard
    if (rand < 0.6) return this.getWordFromPool("l7_veryHard"); // 25% very hard
    return this.getWordFromPool("l8_extreme"); // 40% extreme
  }
  
  getWordFromPool(difficulty) {
    const pool = WORD_POOLS[difficulty];
    return pool[Math.floor(Math.random() * pool.length)];
  }

  getEnemyType() {
    const rand = Math.random();
    const waveBonus = this.wave / 20;

    // Higher waves = more special enemies
    if (rand < 0.05 + waveBonus) return ENEMY_TYPES.HEAL;
    if (rand < 0.15 + waveBonus) return ENEMY_TYPES.BOMB;
    if (rand < 0.25 + waveBonus) return ENEMY_TYPES.ICE;
    if (rand < 0.35 + waveBonus) return ENEMY_TYPES.FIRE;
    if (rand < 0.55) return ENEMY_TYPES.GHOST;
    if (rand < 0.75) return ENEMY_TYPES.IMP;
    return ENEMY_TYPES.BASIC;
  }

  spawnEnemy() {
    const side = Math.floor(Math.random() * 4);
    let x, y;

    // Spawn enemies from edges with buffer zone
    const buffer = 60; // Spawn further out to ensure visibility
    switch (side) {
      case 0: // Top
        x = Math.random() * CONFIG.canvas.width;
        y = -buffer;
        break;
      case 1: // Right
        x = CONFIG.canvas.width + buffer;
        y = Math.random() * CONFIG.canvas.height;
        break;
      case 2: // Bottom
        x = Math.random() * CONFIG.canvas.width;
        y = CONFIG.canvas.height + buffer;
        break;
      case 3: // Left
        x = -buffer;
        y = Math.random() * CONFIG.canvas.height;
        break;
    }

    const word = this.getRandomWord();
    // Increased speed scaling per wave
    let speed = CONFIG.enemy.baseSpeed * (1 + this.wave * 0.25);

    if (this.gameMode === "endless") {
      if (this.difficultyModifier === "hard") {
        speed *= 1.25;
      } else if (this.difficultyModifier === "insane") {
        speed *= 1.6;
      }
    }

    // Apply slow effect if active (50% speed)
    if (this.slowEnemiesActive) {
      speed *= 0.5;
    }

    const type = this.getEnemyType();
    const enemy = new Enemy(word, x, y, speed, type);
    this.enemies.push(enemy);

    console.log(
      `Spawned enemy at (${x}, ${y}) with word "${word}" and speed ${speed}`
    );
  }

  updateActiveTarget() {
    // Auto-target based on current input
    if (this.currentInput === "") {
      // No input, clear target
      if (this.activeTarget) {
        this.activeTarget.targeted = false;
        this.activeTarget.typedIndex = 0;
        this.activeTarget = null;
      }
      return;
    }

    // If we have a target and it still matches, update typed index and keep it
    if (
      this.activeTarget &&
      this.activeTarget.word
        .toLowerCase()
        .startsWith(this.currentInput.toLowerCase())
    ) {
      this.activeTarget.typedIndex = this.currentInput.length;
      return;
    }

    // Find new target that matches current input
    let newTarget = null;
    for (let enemy of this.enemies) {
      if (
        enemy.word.toLowerCase().startsWith(this.currentInput.toLowerCase())
      ) {
        newTarget = enemy;
        break;
      }
    }

    if (this.activeTarget !== newTarget) {
      if (this.activeTarget) {
        this.activeTarget.targeted = false;
        this.activeTarget.typedIndex = 0;
      }
      if (newTarget) {
        newTarget.targeted = true;
        newTarget.typedIndex = this.currentInput.length;
      }
      this.activeTarget = newTarget;
    }
  }

  handleTyping(key) {
    // WPM tracking moved to only count CORRECT keypresses
    // This happens later when we confirm the key is correct
    
    // Add to current input
    this.currentInput += key;

    // Check for movement commands during Word Demon boss fight (boss index 2)
    if (this.boss && this.boss.bossIndex === 2) {
      const moveSpeed = 25;
      const input = this.currentInput.toLowerCase();

      if (input === "up") {
        this.cat.y = Math.max(CONFIG.cat.size, this.cat.y - moveSpeed);
        this.currentInput = "";
        this.createParticles(this.cat.x, this.cat.y, "#00ffff");
        SoundFX.correctType();
        return;
      } else if (input === "down") {
        this.cat.y = Math.min(
          CONFIG.canvas.height - CONFIG.cat.size,
          this.cat.y + moveSpeed
        );
        this.currentInput = "";
        this.createParticles(this.cat.x, this.cat.y, "#00ffff");
        SoundFX.correctType();
        return;
      } else if (input === "left") {
        this.cat.x = Math.max(CONFIG.cat.size, this.cat.x - moveSpeed);
        this.currentInput = "";
        this.createParticles(this.cat.x, this.cat.y, "#00ffff");
        SoundFX.correctType();
        return;
      } else if (input === "right") {
        this.cat.x = Math.min(
          CONFIG.canvas.width - CONFIG.cat.size,
          this.cat.x + moveSpeed
        );
        this.currentInput = "";
        this.createParticles(this.cat.x, this.cat.y, "#00ffff");
        SoundFX.correctType();
        return;
      }
    }

    console.log(`Typed: "${key}" | Current input: "${this.currentInput}"`);

    // Priority: Boss typing if boss exists
    if (
      this.boss &&
      this.boss.currentWord
        .toLowerCase()
        .startsWith(this.currentInput.toLowerCase())
    ) {
      this.boss.typedIndex = this.currentInput.length;
      this.boss.targeted = true;
      SoundFX.correctType();
      this.cat.setTyping(true);
      this.createParticles(this.boss.x, this.boss.y, "#ffff00");

      if (this.boss.isWordComplete()) {
        // Boss word complete - check for shields (Boss 3)
        if (this.boss.bossIndex === 2 && this.boss.shields.length > 0) {
          // Cannot damage boss while shields are active!
          SoundFX.wrongType();
          this.createParticles(this.boss.x, this.boss.y, "#ff00ff");
          this.showNotification("Destroy shields first!", "#ff00ff", 1500);
          this.boss.nextWord();
          this.boss.typedIndex = 0;
          this.currentInput = "";
          return;
        }
        
        // Boss word complete - damage boss!
        // Update WPM for boss word
        this.updateWPM(this.boss.currentWord.length);
        
        const defeated = this.boss.takeDamage(25);
        SoundFX.comboHit(5);
        this.createParticles(this.boss.x, this.boss.y, "#ff0000");

        if (defeated) {
          this.defeatBoss();
        } else {
          // Boss 4: Typing real boss correctly removes clone and spawns new wave
          if (this.boss.bossIndex === 3 && this.boss.physicalClone) {
            this.boss.physicalClone = null; // Remove clone
            this.boss.clonesDefeated++;
            this.showNotification("CORRECT! Next wave...", "#00ff00", 2000);
            // Mark for respawn after a short delay
            setTimeout(() => {
              if (this.boss && this.boss.bossIndex === 3) {
                this.boss.needsInitialSpawn = true;
              }
            }, 1000);
          }
          
          this.boss.nextWord();
        }
        this.currentInput = "";
      }

      setTimeout(() => this.cat.setTyping(false), 100);
      return;
    }

    // Check if we're targeting a minion or rocket (Boss 2 & 3 special abilities)
    if (this.boss) {
      // Check minions (Boss 2)
      if (this.boss.minions && this.boss.minions.length > 0) {
        const minion = this.boss.minions.find((m) =>
          m.word.toLowerCase().startsWith(this.currentInput.toLowerCase())
        );

        if (minion) {
          minion.typedIndex = this.currentInput.length;
          minion.targeted = true;
          SoundFX.correctType();
          this.cat.setTyping(true);
          this.createParticles(minion.x, minion.y, "#00ff00");

          if (minion.typedIndex >= minion.word.length) {
            // Minion defeated!
            this.updateWPM(minion.word.length); // Track WPM
            minion.health = 0;
            SoundFX.comboHit(2);
            this.createParticles(minion.x, minion.y, "#9370db");
            this.score += 50;
            this.currentInput = "";
            document.getElementById("score").textContent = Math.floor(
              this.score
            );
          }

          setTimeout(() => this.cat.setTyping(false), 100);
          return;
        }
      }

      // Check shields (Boss 3) - Must be destroyed before boss can be damaged
      if (this.boss.shields && this.boss.shields.length > 0) {
        const shield = this.boss.shields.find((s) =>
          s.word.toLowerCase().startsWith(this.currentInput.toLowerCase())
        );

        if (shield) {
          shield.typedIndex = this.currentInput.length;
          shield.targeted = true;
          SoundFX.correctType();
          this.cat.setTyping(true);
          this.createParticles(shield.x, shield.y, "#00ff00");

          if (shield.typedIndex >= shield.word.length) {
            // Shield destroyed!
            this.updateWPM(shield.word.length); // Track WPM
            shield.health = 0;
            SoundFX.comboHit(2);
            this.createParticles(shield.x, shield.y, "#ff00ff");
            this.score += 75;
            this.currentInput = "";
            document.getElementById("score").textContent = Math.floor(
              this.score
            );
          }

          setTimeout(() => this.cat.setTyping(false), 100);
          return;
        }
      }

      // Check physical clone (Boss 4) - Typing clone gives penalty!
      if (this.boss.physicalClone) {
        const clone = this.boss.physicalClone;
        if (clone.word.toLowerCase().startsWith(this.currentInput.toLowerCase())) {
          clone.typedIndex = this.currentInput.length;
          clone.targeted = true;
          SoundFX.correctType();
          this.cat.setTyping(true);
          this.createParticles(clone.x, clone.y, "#ffff00");

          if (clone.typedIndex >= clone.word.length) {
            // Typed the CLONE - it's the wrong one! Penalty!
            SoundFX.wrongType();
            this.createParticles(clone.x, clone.y, "#ff0000");
            this.showNotification("THAT'S THE CLONE!", "#ff0000", 2000);
            
            // Take damage for typing the wrong one
            const blocked = !this.cat.tryTakeDamage(15, this.shieldActive);
            if (!blocked) {
              this.updateHealthBar();
            } else {
              this.createParticles(this.cat.x, this.cat.y, "#00ffff");
              SoundFX.shieldBlock();
            }

            // Reset both boss and clone
            this.boss.typedIndex = 0;
            this.boss.targeted = false;
            clone.typedIndex = 0;
            clone.targeted = false;
            this.currentInput = "";
          }

          setTimeout(() => this.cat.setTyping(false), 100);
          return;
        }
      }
    }

    // Update target based on new input
    this.updateActiveTarget();

    if (!this.activeTarget) {
      // No matching enemy - miss!
      console.log(`MISS! No enemy matches "${this.currentInput}"`);
      this.currentInput = ""; // Reset input
      const blocked = !this.cat.tryTakeDamage(
        CONFIG.game.missHealthPenalty,
        this.shieldActive
      );
      if (!blocked) {
        this.createParticles(this.cat.x, this.cat.y, "#ff0000");
        this.updateHealthBar();
        SoundFX.wrongType();
        
        // Check for game over
        if (this.cat.health <= 0) {
          this.gameOver();
          return;
        }
      } else {
        this.createParticles(this.cat.x, this.cat.y, "#00ffff");
        SoundFX.shieldBlock();
      }
      this.comboCount = 0; // Break combo
      return;
    }

    // Success - typing correct letter
    console.log(
      `HIT! Typing "${this.activeTarget.word}" (${this.activeTarget.typedIndex}/${this.activeTarget.word.length})`
    );
    this.cat.setTyping(true);
    this.createParticles(this.activeTarget.x, this.activeTarget.y, "#00ff00");

    // Play typing sound
    SoundFX.correctType();

    if (this.activeTarget.isComplete()) {
      // Word complete!
      console.log(`COMPLETE! Defeated "${this.activeTarget.word}"`);

      // Check if enemy is frozen - mark for death instead of defeating immediately
      if (this.freezeActive && this.activeTarget.frozen) {
        const frozenEntry = this.frozenEnemies.find(
          (f) => f.enemy === this.activeTarget
        );
        if (frozenEntry) {
          frozenEntry.wasTyped = true; // Mark as typed - will die when freeze ends
          this.createParticles(
            this.activeTarget.x,
            this.activeTarget.y,
            "#00ffff"
          );
          console.log(
            `Frozen enemy "${this.activeTarget.word}" marked for death!`
          );
          this.currentInput = "";
          this.activeTarget = null;
          setTimeout(() => this.cat.setTyping(false), 100);
          return;
        }
      }

      // Check for combo opportunities (same word enemies)
      const sameWordEnemies = this.enemies.filter(
        (e) =>
          e !== this.activeTarget &&
          e.word.toLowerCase() === this.activeTarget.word.toLowerCase()
      );

      this.defeatEnemy(this.activeTarget);
      this.comboCount++;
      this.comboTimer = 2000; // 2 seconds to show combo

      // Play combo sound if count > 1
      if (this.comboCount > 1) {
        SoundFX.comboHit(this.comboCount);
        // Get HAPPY on combos!
        if (this.comboCount > 3) {
          this.cat.setEmotion("happy");
        }
      }

      // Chain kill same-word enemies
      if (sameWordEnemies.length > 0) {
        console.log(
          `COMBO! ${sameWordEnemies.length} more enemies with same word!`
        );
        sameWordEnemies.forEach((enemy, index) => {
          setTimeout(() => {
            if (this.enemies.includes(enemy)) {
              this.defeatEnemy(enemy);
              this.comboCount++;
              SoundFX.comboHit(this.comboCount);
            }
          }, 100 * (index + 1));
        });
      }

      this.currentInput = ""; // Reset for next word
      this.activeTarget = null;
    }

    setTimeout(() => this.cat.setTyping(false), 100);
  }

  defeatBoss() {
    console.log(`🎉 BOSS DEFEATED: ${this.boss.name}! 🎉`);

    const wasBoss2 = this.boss.bossIndex === 2; // Track if it was Word Demon

    // Massive explosion
    for (let i = 0; i < 12; i++) {
      setTimeout(() => {
        const angle = (Math.PI * 2 * i) / 12;
        const x = this.boss.x + Math.cos(angle) * 40;
        const y = this.boss.y + Math.sin(angle) * 40;
        const explosion = new SpellEffect("explosion", 0, 0, x, y);
        this.spellEffects.push(explosion);
        this.createParticles(this.boss.x, this.boss.y, "#ffff00");
      }, i * 50);
    }

    // Award big points & coins
    this.score += CONFIG.game.bossPoints;
    this.addCoins(5 + Math.floor(this.wave / 2)); // Reduced coin reward
    document.getElementById("score").textContent = Math.floor(this.score);

    // Heal player
    this.cat.heal(50);
    this.updateHealthBar();

    // Cat is SUPER HAPPY!
    this.cat.setEmotion("happy");
    setTimeout(() => {
      if (this.cat.emotion === "happy") {
        this.cat.setEmotion("confident");
      }
    }, 3000);

    // Return cat to center after boss 2 (Word Demon) fight
    if (wasBoss2) {
      this.cat.x = CONFIG.canvas.width / 2;
      this.cat.y = CONFIG.canvas.height / 2;
    }

    // Clear boss
    this.boss = null;
    this.isBossWave = false;

    // Progress to next wave after boss defeat
    this.wave++;
    document.getElementById("wave").textContent = this.wave;

    // Switch back to normal music
    BackgroundMusic.switchToNormalMusic();

    // Show victory notification
    this.rewardNotification = {
      name: "BOSS DEFEATED!",
      emoji: "👑",
      color: "#ffd700",
      alpha: 1,
      time: 0,
      duration: 4000,
    };

    SoundFX.waveComplete();
    this.currentInput = "";

    // Unlock a customization
    const unlockedItem = unlockRandomCustomization();
    if (unlockedItem) {
      this.rewardNotification = {
        name: `UNLOCKED: ${unlockedItem.name}!`,
        emoji: "🎁",
        color: "#00ffff",
        alpha: 1,
        time: 0,
        duration: 5000,
      };
    }
  }

  defeatEnemy(enemy) {
    // Update WPM based on completed word
    this.updateWPM(enemy.word.length);
    
    // Create projectile
    const projectile = new SpellEffect(
      "projectile",
      this.cat.x,
      this.cat.y,
      enemy.x,
      enemy.y
    );
    this.spellEffects.push(projectile);

    // Cat gets focused/confident
    this.cat.setEmotion("focused");

    // Play defeat sound
    SoundFX.enemyDefeat();

    // Create explosion after delay
    setTimeout(() => {
      const explosion = new SpellEffect("explosion", 0, 0, enemy.x, enemy.y);
      this.spellEffects.push(explosion);

      // Special effects
      if (enemy.type.effect === "fire_rain") {
        const fireRain = new SpellEffect("fire_rain", 0, 0, enemy.x, enemy.y);
        this.spellEffects.push(fireRain);
        this.damageNearbyEnemies(enemy.x, enemy.y, 120); // Increased radius and damage
      } else if (enemy.type.effect === "ice_nova") {
        const iceNova = new SpellEffect("ice_nova", 0, 0, enemy.x, enemy.y);
        this.spellEffects.push(iceNova);
        this.slowNearbyEnemies(enemy.x, enemy.y, 150); // Increased radius
      } else if (enemy.type.effect === "arcane_bomb") {
        const bomb = new SpellEffect("arcane_bomb", 0, 0, enemy.x, enemy.y);
        this.spellEffects.push(bomb);
        this.damageNearbyEnemies(enemy.x, enemy.y, 180); // Increased radius
      } else if (enemy.type.effect === "heal") {
        this.cat.heal(10); // Reduced from 20 to 10 (healing enemies too strong)
        this.updateHealthBar();
      }
    }, 200);

    // Update score with combo multiplier
    const comboMultiplier = Math.min(this.comboCount, 10);
    let scoreGained = CONFIG.game.pointsPerEnemy * (1 + comboMultiplier * 0.2);
    let coinGained = 0;

    if (this.gameMode === "endless") {
      if (this.difficultyModifier === "hard") {
        scoreGained *= 1.1;
      } else if (this.difficultyModifier === "insane") {
        scoreGained *= 1.25;
      }
    }
    this.score += scoreGained;
    document.getElementById("score").textContent = Math.floor(this.score);

    // Award coins (rarer)
    const coinsFromCombo = Math.floor(this.comboCount / 8);
    if (coinsFromCombo > 0) {
      coinGained += coinsFromCombo;
    } else if (Math.random() < 0.05) {
      // 5% chance for a single coin on a regular kill
      coinGained += 1;
    }

    if (this.gameMode === "endless") {
      if (this.difficultyModifier === "hard") {
        coinGained *= 1.05;
      } else if (this.difficultyModifier === "insane") {
        coinGained *= 1.15;
      }
    }
    this.addCoins(coinGained);

    // Remove enemy
    const index = this.enemies.indexOf(enemy);
    if (index > -1) this.enemies.splice(index, 1);

    if (this.activeTarget === enemy) {
      this.activeTarget = null;
    }

    this.createParticles(enemy.x, enemy.y, enemy.type.color);
  }

  damageNearbyEnemies(x, y, radius) {
    // Remove enemies in radius (simplified - instant defeat)
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const enemy = this.enemies[i];
      const dx = enemy.x - x;
      const dy = enemy.y - y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < radius) {
        this.score += CONFIG.game.pointsPerEnemy / 2;
        this.enemies.splice(i, 1);
        this.createParticles(enemy.x, enemy.y, enemy.type.color);
      }
    }
    document.getElementById("score").textContent = this.score;
  }

  slowNearbyEnemies(x, y, radius) {
    for (let enemy of this.enemies) {
      const dx = enemy.x - x;
      const dy = enemy.y - y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < radius) {
        enemy.speed *= 0.5;
      }
    }
  }

  usePowerUpBySlot(slotNumber) {
    if (!this.powerUpInventory) {
      this.powerUpInventory = {};
      return;
    }

    // Direct mapping: 1 -> shield, 2 -> apocalypse, 3 -> heal, 4 -> freeze
    const mapping = { 1: "shield", 2: "apocalypse", 3: "heal", 4: "freeze" };
    const powerUpId = mapping[slotNumber];
    if (!powerUpId) return;

    // Check inventory
    if (!this.powerUpInventory[powerUpId] || this.powerUpInventory[powerUpId] <= 0) {
      console.log(`No ${powerUpId} in inventory`);
      return;
    }

    // Global cooldown (5 seconds)
    const now = Date.now();
    if (now - (this.lastPowerupUsedAt || 0) < 5000) {
      console.log("Powerup on cooldown");
      return;
    }

    // Prevent stacking live effects
    if (this.shieldActive || this.freezeActive || this.apocalypseCountdownInterval) {
      console.log("Another powerup is active");
      return;
    }

    // Use it
    this.powerUpInventory[powerUpId]--;
    
    // Set cooldown IMMEDIATELY for all powerups
    this.lastPowerupUsedAt = now;
    this.powerupCooldownMs = 5000; // 5 second cooldown
    
    this.activatePowerUp(powerUpId);
    this.saveState();
    console.log(`Used powerup ${powerUpId} (key ${slotNumber}). Remaining:`, this.powerUpInventory[powerUpId]);
  }

  updateWPM(wordLength) {
    // Track completed word for WPM calculation
    const now = Date.now();
    this.completedWords.push({ timestamp: now, wordLength: wordLength });
    this.totalCorrectChars += wordLength;

    // Keep only last 10 seconds of data for more responsive WPM
    this.completedWords = this.completedWords.filter(
      (entry) => now - entry.timestamp < 10000
    );

    // Calculate WPM based on completed words in last 10 seconds
    if (this.completedWords.length > 0) {
      const timeSpan = (now - this.completedWords[0].timestamp) / 1000 / 60; // minutes
      
      // Sum up all word lengths (actual character count)
      const totalChars = this.completedWords.reduce((sum, entry) => sum + entry.wordLength, 0);
      
      // Standard WPM: characters / 5 (average word length) per minute
      // But we're using actual word lengths for more accuracy
      if (timeSpan > 0) {
        this.currentWPM = Math.round((totalChars / 5) / timeSpan);
      }
    } else {
      this.currentWPM = 0;
    }
  }

  createParticles(x, y, color) {
    for (let i = 0; i < 8; i++) {
      const angle = (Math.PI * 2 * i) / 8;
      const speed = 2 + Math.random() * 2;
      const vx = Math.cos(angle) * speed;
      const vy = Math.sin(angle) * speed;
      this.particles.push(new Particle(x, y, vx, vy, color));
    }
  }

  updateHealthBar() {
    const percentage = (this.cat.health / CONFIG.cat.maxHealth) * 100;
    document.getElementById("health-bar").style.width = `${percentage}%`;
  }

  updateWave() {
    // In arcade mode, waves advance when all enemies are defeated (not score-based)
    // Boss waves are handled separately in defeatBoss()
    // This function is now mainly just for endless mode score tracking
    if (this.gameMode === "endless") {
      // In endless mode, the wave is just the score divided by a constant
      const newWave = Math.floor(this.score / 500) + 1;
      if (newWave > this.wave) {
        this.wave = newWave;
        document.getElementById("wave").textContent = this.wave;
        this.showWaveNotification(this.wave);
        SoundFX.waveComplete();
      }
      return;
    }
    // Arcade mode now uses checkWaveAdvancement() instead
  }

  checkWaveAdvancement() {
    // Only advance wave in arcade mode when all enemies are cleared
    if (this.gameMode !== "arcade") return;
    if (this.isBossWave || this.boss) return; // Don't advance during boss fight

    // Check if all enemies have been defeated AND we've spawned all enemies for this wave
    if (
      this.enemies.length === 0 &&
      this.enemiesSpawnedThisWave >= this.maxEnemiesThisWave &&
      !this.waveCleared
    ) {
      this.waveCleared = true; // Mark as cleared

      // Small delay before advancing to next wave
      setTimeout(() => {
        this.wave++;
        document.getElementById("wave").textContent = this.wave;
        this.waveCleared = false; // Reset flag

        // Calculate enemies for next wave: 8, 10, 12, 14, 16, 18 (capped at 18) - easier progression
        this.maxEnemiesThisWave = Math.min(8 + (this.wave - 1) * 2, 18);
        this.enemiesSpawnedThisWave = 0; // Reset spawn counter

        // Check if next wave is a boss wave
        if (this.wave % CONFIG.boss.spawnEveryWaves === 0) {
          this.spawnBoss();
        } else {
          // Show wave notification
          this.showWaveNotification(this.wave);

          // Grant wave reward
          this.grantWaveReward();

          // Play wave complete sound
          SoundFX.waveComplete();
        }

        console.log(
          `=== WAVE ${this.wave} START - ${this.maxEnemiesThisWave} enemies total ===`
        );
      }, 500); // 0.5 second delay between waves (faster pace)
    }
  }

  spawnBoss() {
    // Determine which boss based on wave
    const bossIndex = Math.min(
      Math.floor(this.wave / CONFIG.boss.spawnEveryWaves - 1),
      BOSS_TYPES.length - 1
    );
    const bossType = BOSS_TYPES[bossIndex];

    this.boss = new Boss(bossType, this.wave, bossIndex);
    this.isBossWave = true;

    // Clear all enemies for boss fight
    this.enemies.forEach((e) => (e.destroy ? e.destroy() : null));
    this.enemies = [];

    // Cat gets SUPER FOCUSED for boss!
    this.cat.setEmotion("focused");

    // Switch to boss music!
    BackgroundMusic.switchToBossMusic();

    // Show boss intro
    this.showBossIntro(bossType);

    console.log(`🔥 BOSS SPAWNED: ${bossType.name} 🔥`);
  }

  activatePowerUp(powerUpId) {
    console.log(`ACTIVATING POWER-UP: ${powerUpId}`);
    switch (powerUpId) {
      case "shield":
        this.shieldActive = true;
        this.shieldDuration = 8000; // 8 seconds (reduced from 10)
        SoundFX.shieldActivate();
        break;
      case "apocalypse":
  // Show countdown notification
  this.apocalypseCountdown = 3; // 3 seconds
        this.apocalypseCountdownInterval = setInterval(() => {
          this.apocalypseCountdown--;
          if (this.apocalypseCountdown <= 0) {
            clearInterval(this.apocalypseCountdownInterval);
            this.apocalypseCountdownInterval = null;

            // Now trigger the apocalypse
            SoundFX.apocalypse();
            const enemiesCopy = [...this.enemies];
            enemiesCopy.forEach((enemy, index) => {
              setTimeout(() => {
                if (this.enemies.includes(enemy)) {
                  this.createParticles(enemy.x, enemy.y, enemy.type.color);
                  const explosion = new SpellEffect(
                    "explosion",
                    0,
                    0,
                    enemy.x,
                    enemy.y
                  );
                  this.spellEffects.push(explosion);
                  const idx = this.enemies.indexOf(enemy);
                  if (idx > -1) {
                    this.enemies.splice(idx, 1);
                  }
                }
              }, index * 50);
            });
          }
        }, 1000);
        break;
      case "heal":
        this.cat.heal(20); // Reduced from 30 to 20
        this.updateHealthBar();
        this.createParticles(this.cat.x, this.cat.y, "#00ff00");
        SoundFX.heal();
        break;
      case "freeze":
        this.freezeActive = true;
        this.freezeDuration = 5000; // 5 seconds (increased from 3)
        this.frozenEnemies = [];

        // Freeze all enemies in place
        this.enemies.forEach((enemy) => {
          this.frozenEnemies.push({
            enemy: enemy,
            originalSpeed: enemy.speed,
            originalX: enemy.x,
            originalY: enemy.y,
            wasTyped: false,
          });
          enemy.speed = 0; // Completely freeze
          enemy.frozen = true;
        });

        SoundFX.timeFreeze();
        console.log(
          `Froze ${this.frozenEnemies.length} enemies! Type them to mark for death.`
        );
        break;
    }
  }

  showBossIntro(bossType) {
    this.waveNotification = {
      wave: `BOSS: ${bossType.name}`,
      alpha: 1,
      time: 0,
      duration: 3000,
    };

    // Show hint after 1 second
    setTimeout(() => {
      if (this.boss) {
        this.showNotification("Type the word below the boss!", "#00ffff", 2500);
      }
    }, 1000);

    SoundFX.apocalypse(); // Dramatic sound
  }

  grantWaveReward() {
    // 10% chance to get a powerup added to inventory
    if (Math.random() < 0.1) {
      // Pick random powerup to add to inventory
      const powerUpTypes = ["shield", "apocalypse", "heal", "freeze"];
      const chosenPowerUp =
        powerUpTypes[Math.floor(Math.random() * powerUpTypes.length)];

      // Add to inventory
      if (!this.powerUpInventory) {
        this.powerUpInventory = {};
      }
      this.powerUpInventory[chosenPowerUp] =
        (this.powerUpInventory[chosenPowerUp] || 0) + 1;

      // Find powerup info for display
      const powerUpItem = SHOP_ITEMS.powerUps.find(
        (p) => p.id === chosenPowerUp
      );

      // Show reward notification
      this.rewardNotification = {
        name: `${powerUpItem.name} +1`,
        emoji: "🎁",
        color: "#00ff00",
        alpha: 1,
        time: 0,
        duration: 3000,
      };

      console.log(`WAVE REWARD: ${powerUpItem.name} added to inventory!`);
      SoundFX.rewardGranted();
    } else {
      // No reward this wave
      console.log("No powerup reward this wave");
    }
  }

  showWaveNotification(wave) {
    // Store notification for rendering in main draw loop
    this.waveNotification = {
      wave: wave,
      alpha: 1,
      time: 0,
      duration: 2500,
    };
  }

  showNotification(message, color = "#ffff00", duration = 2000) {
    // Clear existing timeout if any
    if (this.notificationTimeout) {
      clearTimeout(this.notificationTimeout);
    }
    
    // Set notification
    this.notification = {
      message: message,
      color: color,
      alpha: 1,
      time: 0,
      duration: duration,
    };
    
    // Auto-clear after duration
    this.notificationTimeout = setTimeout(() => {
      this.notification = null;
      this.notificationTimeout = null;
    }, duration);
  }

  checkCollisions() {
    const centerX = CONFIG.canvas.width / 2;
    const centerY = CONFIG.canvas.height / 2;

    // Check boss collision (body contact only)
    if (this.boss && this.boss.isNearCenter(centerX, centerY)) {
      const blocked = !this.cat.tryTakeDamage(20, this.shieldActive); // Boss hits harder!
      if (!blocked) {
        this.updateHealthBar();
        SoundFX.damage();
      } else {
        this.createParticles(this.cat.x, this.cat.y, "#00ffff");
        SoundFX.shieldBlock();
      }

      // Boss doesn't disappear on hit, just bounces back
      this.boss.x -= this.boss.dirX * 50;
      this.boss.y -= this.boss.dirY * 50;

      if (this.cat.health <= 0) {
        this.gameOver();
      }
    }

    // Check Boss 3 (Word Demon) proximity damage - continuous damage when near
    if (this.boss && this.boss.bossIndex === 2) {
      const dx = this.boss.x - centerX;
      const dy = this.boss.y - centerY;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      // Deal damage if player is within 150 pixels of boss
      if (distance < 150) {
        // Damage every 1 second (using lastProximityDamage timestamp)
        const now = Date.now();
        if (!this.boss.lastProximityDamage) this.boss.lastProximityDamage = 0;
        
        if (now - this.boss.lastProximityDamage > 1000) {
          const blocked = !this.cat.tryTakeDamage(8, this.shieldActive);
          if (!blocked) {
            this.updateHealthBar();
            SoundFX.damage();
          } else {
            this.createParticles(this.cat.x, this.cat.y, "#00ffff");
            SoundFX.shieldBlock();
          }
          
          this.boss.lastProximityDamage = now;
          
          if (this.cat.health <= 0) {
            this.gameOver();
          }
        }
      }
    }

    // Check Boss 3 shield collisions
    if (this.boss && this.boss.shields) {
      for (let i = this.boss.shields.length - 1; i >= 0; i--) {
        const shield = this.boss.shields[i];
        const dx = shield.x - centerX;
        const dy = shield.y - centerY;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 40) { // Shield collision radius
          const blocked = !this.cat.tryTakeDamage(10, this.shieldActive);
          if (!blocked) {
            this.updateHealthBar();
            SoundFX.damage();
          } else {
            this.createParticles(this.cat.x, this.cat.y, "#00ffff");
            SoundFX.shieldBlock();
          }

          // Shields don't get destroyed on collision with player
          
          if (this.cat.health <= 0) {
            this.gameOver();
          }
        }
      }
    }

    // Check Boss 4 physical clone collision
    if (this.boss && this.boss.physicalClone) {
      const clone = this.boss.physicalClone;
      const dx = clone.x - centerX;
      const dy = clone.y - centerY;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < this.boss.size / 2 + 30) {
        const blocked = !this.cat.tryTakeDamage(15, this.shieldActive);
        if (!blocked) {
          this.updateHealthBar();
          SoundFX.damage();
        } else {
          this.createParticles(this.cat.x, this.cat.y, "#00ffff");
          SoundFX.shieldBlock();
        }

        // Clone bounces back
        clone.x -= clone.dirX * 50;
        clone.y -= clone.dirY * 50;

        if (this.cat.health <= 0) {
          this.gameOver();
        }
      }
    }

    // Check minion collisions (Boss 2)
    if (this.boss && this.boss.minions) {
      for (let i = this.boss.minions.length - 1; i >= 0; i--) {
        const minion = this.boss.minions[i];
        const dx = minion.x - centerX;
        const dy = minion.y - centerY;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < minion.size + 30) {
          const blocked = !this.cat.tryTakeDamage(5, this.shieldActive);
          if (!blocked) {
            this.updateHealthBar();
            SoundFX.damage();
          } else {
            this.createParticles(this.cat.x, this.cat.y, "#00ffff");
            SoundFX.shieldBlock();
          }

          // Remove minion
          this.boss.minions.splice(i, 1);

          if (this.cat.health <= 0) {
            this.gameOver();
          }
        }
      }
    }

    // Check enemy collisions
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      if (this.enemies[i].isNearCenter(centerX, centerY)) {
        const collidedEnemy = this.enemies[i];
        const blocked = !this.cat.tryTakeDamage(10, this.shieldActive);
        if (!blocked) {
          this.updateHealthBar();
          SoundFX.damage();
        } else {
          this.createParticles(this.cat.x, this.cat.y, "#00ffff");
          SoundFX.shieldBlock();
        }

        // Handle typing progress on collision
        // If this colliding enemy is the one we're actively typing, reset progress
        if (this.activeTarget === collidedEnemy) {
          // Check if there's another enemy with the same word to transfer progress to
          const sameWordEnemy = this.enemies.find(
            (e) =>
              e !== collidedEnemy &&
              e.word.toLowerCase() === collidedEnemy.word.toLowerCase()
          );

          if (sameWordEnemy) {
            // Transfer progress to the other enemy with the same word
            sameWordEnemy.typedIndex = collidedEnemy.typedIndex;
            sameWordEnemy.targeted = true;
            this.activeTarget = sameWordEnemy;
            console.log(
              `Progress transferred to another "${sameWordEnemy.word}"`
            );
          } else {
            // No other enemy with same word, reset typing progress
            this.currentInput = "";
            this.activeTarget = null;
            console.log(
              `Typing progress reset - "${collidedEnemy.word}" collided`
            );
          }
        }
        // If a different enemy collided (not the one we're typing), keep progress

        this.enemies.splice(i, 1);

        if (this.cat.health <= 0) {
          this.gameOver();
        }
      }
    }
  }

  gameOver() {
    this.state = "gameover";
    this.cat.setEmotion("defeated"); // X_X
    BackgroundMusic.stop();
    SoundFX.gameOver();

    // Clear apocalypse countdown if active
    if (this.apocalypseCountdownInterval) {
      clearInterval(this.apocalypseCountdownInterval);
      this.apocalypseCountdownInterval = null;
    }
    this.apocalypseCountdown = 0;

    // Check if this qualifies for leaderboard (top 10)
    const scores = this.loadHighScores();
    const wouldMakeLeaderboard = scores.length < 10 || this.score > scores[scores.length - 1].score;
    
    if (wouldMakeLeaderboard) {
      // Show name input for high score
      this.showNameInput = true;
      this.nameInputText = "";
    } else {
      // Not a high score, save with default name
      this.isNewHighScore = false;
    }

    this.showGameOverScreen();
  }

  togglePause() {
    if (this.state === "playing") {
      this.state = "paused";
      BackgroundMusic.stop();
    } else if (this.state === "paused") {
      this.state = "playing";
      BackgroundMusic.start();
      // To avoid a large deltaTime jump, reset lastTime
      this.lastTime = performance.now();
    }
  }

  update(deltaTime) {
    // Only spawn normal enemies if not boss wave AND freeze is not active
    if (!this.isBossWave && !this.freezeActive) {
      // Arcade mode: spawn a set number of enemies per wave
      if (this.gameMode === "arcade") {
        const spawnRate = CONFIG.enemy.spawnInterval / (1 + this.wave * 0.1);
        const currentTime = Date.now();

        // Only spawn if we haven't reached the max for this wave
        if (
          this.enemiesSpawnedThisWave < this.maxEnemiesThisWave &&
          currentTime - this.lastSpawnTime > spawnRate
        ) {
          this.spawnEnemy();
          this.enemiesSpawnedThisWave++;
          this.lastSpawnTime = currentTime;
          console.log(
            `Spawned enemy ${this.enemiesSpawnedThisWave}/${this.maxEnemiesThisWave} for wave ${this.wave}`
          );
        }
      } else {
        // Endless mode: keep spawning continuously
        const spawnRate = CONFIG.enemy.spawnInterval / (1 + this.wave * 0.15);
        const currentTime = Date.now();

        if (currentTime - this.lastSpawnTime > spawnRate) {
          this.spawnEnemy();
          this.lastSpawnTime = currentTime;
        }
      }
    }

    // Update cat
    this.cat.update(deltaTime);

    // Update boss
    if (this.boss) {
      this.boss.update(deltaTime);
    }

    // Update enemies
    for (let enemy of this.enemies) {
      enemy.update(deltaTime);
    }

    // Update spell effects
    for (let i = this.spellEffects.length - 1; i >= 0; i--) {
      if (!this.spellEffects[i].update(deltaTime)) {
        this.spellEffects.splice(i, 1);
      }
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      if (!this.particles[i].update(deltaTime)) {
        this.particles.splice(i, 1);
      }
    }

    // Update combo timer
    if (this.comboTimer > 0) {
      this.comboTimer -= deltaTime;
      if (this.comboTimer <= 0) {
        this.comboCount = 0;
      }
    }

    // Update wave notification
    if (this.waveNotification) {
      this.waveNotification.time += deltaTime;
      this.waveNotification.alpha =
        1 - this.waveNotification.time / this.waveNotification.duration;
      if (this.waveNotification.time >= this.waveNotification.duration) {
        this.waveNotification = null;
      }
    }

    // Update general notification
    if (this.notification) {
      this.notification.time += deltaTime;
      this.notification.alpha =
        1 - this.notification.time / this.notification.duration;
      if (this.notification.time >= this.notification.duration) {
        this.notification = null;
      }
    }

    // Update reward notification
    if (this.rewardNotification) {
      this.rewardNotification.time += deltaTime;
      this.rewardNotification.alpha =
        1 - this.rewardNotification.time / this.rewardNotification.duration;
      if (this.rewardNotification.time >= this.rewardNotification.duration) {
        this.rewardNotification = null;
      }
    }

    // Update shield buff
    if (this.shieldActive) {
      this.shieldDuration -= deltaTime;
      if (this.shieldDuration <= 0) {
        this.shieldActive = false;
        // Start cooldown timer when shield expires
        this.lastPowerupUsedAt = Date.now();
        console.log("Shield expired - cooldown started");
      }
    }

    // Update slow enemies buff
    if (this.slowEnemiesActive) {
      this.slowEnemiesDuration -= deltaTime;
      if (this.slowEnemiesDuration <= 0) {
        this.slowEnemiesActive = false;
        // Restore normal speed to existing enemies
        this.enemies.forEach((enemy) => {
          enemy.speed /= 0.5;
        });
        console.log("Slow enemies effect expired");
      }
    }

    // Update freeze buff
    if (this.freezeActive) {
      this.freezeDuration -= deltaTime;
      if (this.freezeDuration <= 0) {
        this.freezeActive = false;

        // When freeze ends, kill all typed enemies and unfreeze the rest
        this.frozenEnemies.forEach((frozenEntry) => {
          const enemy = frozenEntry.enemy;
          if (this.enemies.includes(enemy)) {
            if (frozenEntry.wasTyped) {
              // Kill this enemy (was typed during freeze)
              this.defeatEnemy(enemy);
            } else {
              // Restore speed (wasn't typed)
              enemy.speed = frozenEntry.originalSpeed;
              enemy.frozen = false;
            }
          }
        });

        this.frozenEnemies = [];
        console.log("Freeze effect expired - typed enemies destroyed!");
      }
    }

    // Check collisions
    this.checkCollisions();

    // Update wave (endless mode only uses score-based progression)
    this.updateWave();

    // Check wave advancement (arcade mode uses enemy-clear-based progression)
    this.checkWaveAdvancement();
  }

  drawPowerUpInventory() {
    if (
      !this.powerUpInventory ||
      Object.keys(this.powerUpInventory).length === 0
    ) {
      return;
    }

    // Position in bottom-right corner
    const iconSize = 32; // Smaller icons
    const padding = 8;
    const startX = CONFIG.canvas.width - 160; // Right edge
    const startY = CONFIG.canvas.height - 60; // Bottom edge

    this.ctx.save();

    // Show all 4 powerup types with key hints
    const powerUps = [
      { id: "shield", symbol: "⬢", color: "#00bfff", key: "1" },
      { id: "apocalypse", symbol: "✦", color: "#ff0000", key: "2" },
      { id: "heal", symbol: "♥", color: "#00ff00", key: "3" },
      { id: "freeze", symbol: "❄", color: "#aaddff", key: "4" },
    ];

    let xOffset = 0;
    const now = Date.now();
    const cooldownRemaining = Math.max(0, (this.powerupCooldownMs || 0) - (now - (this.lastPowerupUsedAt || 0)));
    const cooldownPercent = cooldownRemaining / (this.powerupCooldownMs || 1);

    powerUps.forEach((powerUp) => {
      const count = this.powerUpInventory[powerUp.id] || 0;
      const x = startX + xOffset;
      const y = startY;

      // Draw icon background
      this.ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
      this.ctx.fillRect(x, y, iconSize, iconSize);

      // Draw icon
      this.ctx.font = `${iconSize}px Arial`;
      this.ctx.fillStyle = powerUp.color;
      this.ctx.textAlign = "center";
      this.ctx.textBaseline = "middle";
      this.ctx.fillText(powerUp.symbol, x + iconSize / 2, y + iconSize / 2);

      // Draw cooldown overlay (translucent dark shade from top to bottom)
      if (cooldownRemaining > 0) {
        const overlayHeight = iconSize * cooldownPercent;
        this.ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
        this.ctx.fillRect(x, y, iconSize, overlayHeight);
      }

      // Draw count in bottom-right of icon (if > 0)
      if (count > 0) {
        this.ctx.font = '10px "Press Start 2P"';
        this.ctx.fillStyle = "#ffffff";
        this.ctx.strokeStyle = "#000000";
        this.ctx.lineWidth = 3;
        this.ctx.textAlign = "right";
        this.ctx.textBaseline = "bottom";
        this.ctx.strokeText(count.toString(), x + iconSize, y + iconSize);
        this.ctx.fillText(count.toString(), x + iconSize, y + iconSize);
      }

      // Draw key hint below icon
      this.ctx.font = '8px "Press Start 2P"';
      this.ctx.fillStyle = "#888888";
      this.ctx.textAlign = "center";
      this.ctx.textBaseline = "top";
      this.ctx.fillText(powerUp.key, x + iconSize / 2, y + iconSize + 2);

      xOffset += iconSize + padding;
    });

    this.ctx.restore();
  }

  draw() {
    // Clear canvas completely
    this.ctx.clearRect(0, 0, CONFIG.canvas.width, CONFIG.canvas.height);

    // Draw background - darker for boss fights
    this.ctx.fillStyle = this.isBossWave ? "#0a0a1e" : "#1a1a2e";
    this.ctx.fillRect(0, 0, CONFIG.canvas.width, CONFIG.canvas.height);

    // Draw spell effects (below enemies)
    for (let effect of this.spellEffects) {
      effect.draw(this.ctx);
    }

    // Draw particles
    for (let particle of this.particles) {
      particle.draw(this.ctx);
    }

    // Draw boss (if exists)
    if (this.boss) {
      this.boss.draw(this.ctx);
    }

    // Draw enemies
    for (let enemy of this.enemies) {
      enemy.draw(this.ctx);
    }

    // Draw cat (always on top)
    this.cat.draw(this.ctx);

    // Draw shield effect if active
    if (this.shieldActive) {
      const pulse = Math.sin(Date.now() / 150) * 5;
      this.ctx.save();
      this.ctx.strokeStyle = "#00ffff";
      this.ctx.lineWidth = 4;
      this.ctx.shadowColor = "#00ffff";
      this.ctx.shadowBlur = 20;
      this.ctx.beginPath();
      this.ctx.arc(this.cat.x, this.cat.y, 50 + pulse, 0, Math.PI * 2);
      this.ctx.stroke();

      // Inner shield ring
      this.ctx.lineWidth = 2;
      this.ctx.shadowBlur = 10;
      this.ctx.beginPath();
      this.ctx.arc(this.cat.x, this.cat.y, 42 - pulse, 0, Math.PI * 2);
      this.ctx.stroke();
      this.ctx.restore();
    }

    // Draw current input on the cat's body (orange part)
    if (this.currentInput) {
      this.ctx.font = '16px "Press Start 2P"';
      this.ctx.textAlign = "center";
      this.ctx.textBaseline = "middle";
      this.ctx.fillStyle = "#ffffff";
      this.ctx.strokeStyle = "#000000";
      this.ctx.lineWidth = 3;
      this.ctx.strokeText(
        this.currentInput.toUpperCase(),
        this.cat.x,
        this.cat.y + 50
      );
      this.ctx.fillText(
        this.currentInput.toUpperCase(),
        this.cat.x,
        this.cat.y + 50
      );
    }

    // Draw combo counter
    if (this.comboCount > 1) {
      this.ctx.font = '20px "Press Start 2P"';
      this.ctx.textAlign = "center";
      this.ctx.fillStyle = "#ffff00";
      this.ctx.shadowColor = "#ff00ff";
      this.ctx.shadowBlur = 10;
      this.ctx.fillText(
        `COMBO x${this.comboCount}!`,
        CONFIG.canvas.width / 2,
        100
      );
      this.ctx.shadowBlur = 0;
    }

    // Draw wave notification
    if (this.waveNotification) {
      this.ctx.save();
      this.ctx.globalAlpha = this.waveNotification.alpha;
      this.ctx.font = '36px "Press Start 2P"';
      this.ctx.textAlign = "center";
      this.ctx.fillStyle = "#ff00ff";
      this.ctx.shadowColor = "#ff00ff";
      this.ctx.shadowBlur = 20;

      const yPos = 150 + (1 - this.waveNotification.alpha) * 30;
      this.ctx.fillText(
        `WAVE ${this.waveNotification.wave}`,
        CONFIG.canvas.width / 2,
        yPos
      );

      this.ctx.shadowBlur = 0;
      this.ctx.restore();
    }

    // Draw general notification
    if (this.notification) {
      this.ctx.save();
      this.ctx.globalAlpha = this.notification.alpha;
      this.ctx.font = '16px "Press Start 2P"';
      this.ctx.textAlign = "center";
      this.ctx.fillStyle = this.notification.color;
      this.ctx.shadowColor = this.notification.color;
      this.ctx.shadowBlur = 10;

      const yPos = 100 + (1 - this.notification.alpha) * 20;
      this.ctx.fillText(
        this.notification.message,
        CONFIG.canvas.width / 2,
        yPos
      );

      this.ctx.shadowBlur = 0;
      this.ctx.restore();
    }

    // Draw apocalypse countdown (below cat)
    if (this.apocalypseCountdown && this.apocalypseCountdown > 0) {
      this.ctx.save();
      this.ctx.font = '36px "Press Start 2P"';
      this.ctx.textAlign = "center";
      this.ctx.fillStyle = "#ff0000";
      this.ctx.shadowColor = "#ff0000";
      this.ctx.shadowBlur = 30;

      this.ctx.fillText(
        `APOCALYPSE IN ${this.apocalypseCountdown}`,
        this.cat.x,
        this.cat.y + 80
      );

      this.ctx.shadowBlur = 0;
      this.ctx.restore();
    }

    // Draw reward notification
    if (this.rewardNotification) {
      this.ctx.save();
      this.ctx.globalAlpha = this.rewardNotification.alpha;

      const yBase = 230;
      const yOffset = (1 - this.rewardNotification.alpha) * 20;

      // Emoji
      this.ctx.font = "40px Arial";
      this.ctx.textAlign = "center";
      this.ctx.fillText(
        this.rewardNotification.emoji,
        CONFIG.canvas.width / 2,
        yBase + yOffset
      );

      // Reward name
      this.ctx.font = '18px "Press Start 2P"';
      this.ctx.fillStyle = this.rewardNotification.color;
      this.ctx.shadowColor = this.rewardNotification.color;
      this.ctx.shadowBlur = 15;
      this.ctx.fillText(
        this.rewardNotification.name,
        CONFIG.canvas.width / 2,
        yBase + yOffset + 45
      );

      this.ctx.shadowBlur = 0;
      this.ctx.restore();
    }

    // Draw active buffs
    let buffX = CONFIG.canvas.width - 20;
    const buffY = 60;
    this.ctx.font = "24px Arial";
    this.ctx.textAlign = "right";

    if (this.shieldActive) {
      const timeLeft = Math.ceil(this.shieldDuration / 1000);
      this.ctx.shadowColor = "#00ffff";
      this.ctx.shadowBlur = 10;
      this.ctx.fillText("🛡️", buffX, buffY);
      this.ctx.font = '10px "Press Start 2P"';
      this.ctx.fillStyle = "#00ffff";
      this.ctx.fillText(`${timeLeft}s`, buffX, buffY + 15);
      this.ctx.font = "24px Arial";
      buffX -= 50;
    }

    if (this.slowEnemiesActive) {
      const timeLeft = Math.ceil(this.slowEnemiesDuration / 1000);
      this.ctx.shadowColor = "#9370db";
      this.ctx.shadowBlur = 10;
      this.ctx.fillText("⏰", buffX, buffY);
      this.ctx.font = '10px "Press Start 2P"';
      this.ctx.fillStyle = "#9370db";
      this.ctx.fillText(`${timeLeft}s`, buffX, buffY + 15);
      this.ctx.font = "24px Arial";
      buffX -= 50;
    }

    if (this.freezeActive) {
      const timeLeft = Math.ceil(this.freezeDuration / 1000);
      this.ctx.shadowColor = "#00ffff";
      this.ctx.shadowBlur = 10;
      this.ctx.fillText("❄️", buffX, buffY);
      this.ctx.font = '10px "Press Start 2P"';
      this.ctx.fillStyle = "#00ffff";
      this.ctx.fillText(`${timeLeft}s`, buffX, buffY + 15);
      this.ctx.font = "24px Arial";
      buffX -= 50;
    }

    this.ctx.shadowBlur = 0;

    // Powerup Inventory Display (bottom right)
    this.drawPowerUpInventory();

    // WPM Counter
    this.ctx.font = '11px "Press Start 2P"';
    this.ctx.fillStyle = "#ffaa00";
    this.ctx.textAlign = "left";
    this.ctx.fillText(`WPM: ${this.currentWPM}`, 10, 70);

    // Music indicator - moved lower to not conflict with coins
    const musicBounce = Math.sin(Date.now() / 100) * 3;
    this.ctx.font = "20px Arial";
    this.ctx.fillStyle = this.isBossWave ? "#ff0000" : "#00ff00";
    this.ctx.textAlign = "left";
    this.ctx.fillText("♪", 10, 90 + musicBounce);

    // Debug info
    this.ctx.font = '10px "Press Start 2P"';
    this.ctx.fillStyle = "#888888";
    this.ctx.textAlign = "left";
    this.ctx.fillText(
      `Enemies: ${this.enemies.length}`,
      10,
      CONFIG.canvas.height - 10
    );
    this.ctx.fillText(
      `Speed: ${(CONFIG.enemy.baseSpeed * (1 + this.wave * 0.25)).toFixed(2)}`,
      10,
      CONFIG.canvas.height - 25
    );

    // Help overlay (press H)
    if (this.showHelp) {
      this.drawHelpOverlay();
    }

    // Paused overlay (but not if help is showing)
    if (this.state === "paused" && !this.showHelp) {
      this.drawPaused();
    }
  }

  drawHelpOverlay() {
    this.ctx.save();
    this.ctx.fillStyle = "rgba(0, 0, 0, 0.9)";
    this.ctx.fillRect(0, 0, CONFIG.canvas.width, CONFIG.canvas.height);

    // Apply scrolling transformation
    this.ctx.translate(0, -this.helpScrollY);

    this.ctx.font = '28px "Press Start 2P"';
    this.ctx.fillStyle = "#ffff00";
    this.ctx.textAlign = "center";
    this.ctx.fillText("CATYPE HELP", CONFIG.canvas.width / 2, 80);

    this.ctx.font = '8px "Press Start 2P"';
    this.ctx.fillStyle = "#888888";
    this.ctx.fillText(
      "Use mouse wheel to scroll",
      CONFIG.canvas.width / 2,
      105
    );

    this.ctx.textAlign = "left";
    let y = 150;
    const lineHeight = 25;
    const sectionGap = 15;

    // ===== GENERAL SECTION =====
    this.ctx.font = '14px "Press Start 2P"';
    this.ctx.fillStyle = "#00ffff";
    this.ctx.fillText("=== GENERAL ===", 100, y);
    y += lineHeight + 5;

    this.ctx.font = '10px "Press Start 2P"';
    this.ctx.fillStyle = "#ffffff";
    this.ctx.fillText("Type enemy words to defeat them", 120, y);
    y += lineHeight;
    this.ctx.fillText("Match combos for bonus points", 120, y);
    y += lineHeight;
    this.ctx.fillText("Survive waves and defeat bosses", 120, y);
    y += lineHeight;
    this.ctx.fillText("Earn coins to buy power-ups in shop", 120, y);
    y += lineHeight + sectionGap;

    // ===== CONTROLS SECTION =====
    this.ctx.font = '14px "Press Start 2P"';
    this.ctx.fillStyle = "#00ffff";
    this.ctx.fillText("=== CONTROLS ===", 100, y);
    y += lineHeight + 5;

    this.ctx.font = '10px "Press Start 2P"';
    this.ctx.fillStyle = "#ffff00";
    this.ctx.fillText("A-Z", 120, y);
    this.ctx.fillStyle = "#ffffff";
    this.ctx.fillText("Type to attack enemies", 250, y);
    y += lineHeight;

    this.ctx.fillStyle = "#ffff00";
    this.ctx.fillText("SPACE", 120, y);
    this.ctx.fillStyle = "#ffffff";
    this.ctx.fillText("Used in Phrase Mode only", 250, y);
    y += lineHeight;

    this.ctx.fillStyle = "#ffff00";
    this.ctx.fillText("BACKSPACE", 120, y);
    this.ctx.fillStyle = "#ffffff";
    this.ctx.fillText("Clear current input", 250, y);
    y += lineHeight;

    this.ctx.fillStyle = "#ffff00";
    this.ctx.fillText("` (backtick)", 120, y);
    this.ctx.fillStyle = "#ffffff";
    this.ctx.fillText("Open/Close Shop", 250, y);
    y += lineHeight;

    this.ctx.fillStyle = "#ffff00";
    this.ctx.fillText("ESC", 120, y);
    this.ctx.fillStyle = "#ffffff";
    this.ctx.fillText("Pause/Resume game", 250, y);
    y += lineHeight;

    this.ctx.fillStyle = "#ffff00";
    this.ctx.fillText(".", 120, y);
    this.ctx.fillStyle = "#ffffff";
    this.ctx.fillText("Toggle this help", 250, y);
    y += lineHeight;

    this.ctx.fillStyle = "#ffff00";
    this.ctx.fillText("- (minus)", 120, y);
    this.ctx.fillStyle = "#ffffff";
    this.ctx.fillText("Mute/Unmute music & sounds", 250, y);
    y += lineHeight;

    this.ctx.fillStyle = "#ffff00";
    this.ctx.fillText("Arrow Right", 120, y);
    this.ctx.fillStyle = "#ffffff";
    this.ctx.fillText("Cycle cosmetics", 250, y);
    y += lineHeight;

    this.ctx.fillStyle = "#ffff00";
    this.ctx.fillText("9", 120, y);
    this.ctx.fillStyle = "#ffffff";
    this.ctx.fillText("Cycle cat breeds", 250, y);
    y += lineHeight;

    this.ctx.fillStyle = "#ffff00";
    this.ctx.fillText("0", 120, y);
    this.ctx.fillStyle = "#ffffff";
    this.ctx.fillText("Cycle keyboard skins", 250, y);
    y += lineHeight + sectionGap;

    // ===== POWER-UPS SECTION =====
    this.ctx.font = '14px "Press Start 2P"';
    this.ctx.fillStyle = "#00ffff";
    this.ctx.fillText("=== POWER-UPS ===", 100, y);
    y += lineHeight + 5;

    this.ctx.font = '10px "Press Start 2P"';
    this.ctx.fillStyle = "#ffffff";
    this.ctx.fillText("Buy from shop or earn from waves (10% chance)", 120, y);
    y += lineHeight;
    this.ctx.fillText("Keys 1-4 to use (3s cooldown between uses)", 120, y);
    y += lineHeight;
    this.ctx.fillStyle = "#ff6666";
    this.ctx.fillText("Cannot stack - one active at a time!", 120, y);
    y += lineHeight + 5;

    this.ctx.fillStyle = "#00ff00";
    this.ctx.fillText("SHIELD (key 1)", 140, y);
    this.ctx.fillStyle = "#ffffff";
    this.ctx.fillText("- Blocks next damage (10s)", 140, y + lineHeight - 5);
    y += lineHeight * 2;

    this.ctx.fillStyle = "#ff0000";
    this.ctx.fillText("APOCALYPSE (key 2)", 140, y);
    this.ctx.fillStyle = "#ffffff";
    this.ctx.fillText(
      "- 3s countdown, then clears all enemies",
      140,
      y + lineHeight - 5
    );
    y += lineHeight * 2;

    this.ctx.fillStyle = "#00ff00";
    this.ctx.fillText("HEAL (key 3)", 140, y);
    this.ctx.fillStyle = "#ffffff";
    this.ctx.fillText(
      "- Restores 30 health instantly",
      140,
      y + lineHeight - 5
    );
    y += lineHeight * 2;

    this.ctx.fillStyle = "#00bfff";
    this.ctx.fillText("FREEZE (key 4)", 140, y);
    this.ctx.fillStyle = "#ffffff";
    this.ctx.fillText(
      "- Freeze enemies for 3s, stops spawning",
      140,
      y + lineHeight - 5
    );
    y += lineHeight * 2;

    y += sectionGap;

    // ===== GAME MODES SECTION =====
    this.ctx.font = '14px "Press Start 2P"';
    this.ctx.fillStyle = "#00ffff";
    this.ctx.fillText("=== GAME MODES ===", 100, y);
    y += lineHeight + 5;

    this.ctx.font = '10px "Press Start 2P"';
    this.ctx.fillStyle = "#ffff00";
    this.ctx.fillText("ARCADE MODE", 120, y);
    y += lineHeight - 5;
    this.ctx.fillStyle = "#ffffff";
    this.ctx.fillText("Wave-based progression", 140, y);
    y += lineHeight - 5;
    this.ctx.fillText("Difficulty scales with waves", 140, y);
    y += lineHeight - 5;
    this.ctx.fillText("Boss every 4 waves", 140, y);
    y += lineHeight + 5;

    this.ctx.fillStyle = "#ffff00";
    this.ctx.fillText("ENDLESS MODE", 120, y);
    y += lineHeight - 5;
    this.ctx.fillStyle = "#ffffff";
    this.ctx.fillText("Continuous gameplay", 140, y);
    y += lineHeight - 5;
    this.ctx.fillText("Choose difficulty: Easy, Hard, Insane", 140, y);
    y += lineHeight - 5;
    this.ctx.fillText("Choose typing mode: Words or Phrases", 140, y);
    y += lineHeight + sectionGap;

    // ===== ENEMY TYPES SECTION =====
    this.ctx.font = '14px "Press Start 2P"';
    this.ctx.fillStyle = "#00ffff";
    this.ctx.fillText("=== ENEMY TYPES ===", 100, y);
    y += lineHeight + 5;

    this.ctx.font = '9px "Press Start 2P"';
    for (const key in ENEMY_TYPES) {
      const e = ENEMY_TYPES[key];
      this.ctx.fillStyle = e.color || "#ffffff";
      const name = key.charAt(0) + key.slice(1).toLowerCase();
      this.ctx.fillText(`${e.emoji} ${name}`, 120, y);
      this.ctx.fillStyle = "#cccccc";
      this.ctx.fillText(`${e.description}`, 120, y + lineHeight - 8);
      y += lineHeight * 2 - 5;
    }
    y += sectionGap;

    // ===== BOSSES SECTION =====
    this.ctx.font = '14px "Press Start 2P"';
    this.ctx.fillStyle = "#00ffff";
    this.ctx.fillText("=== BOSSES ===", 100, y);
    y += lineHeight + 5;

    this.ctx.font = '9px "Press Start 2P"';
    
    // Boss 1
    this.ctx.fillStyle = "#8b0000";
    this.ctx.fillText(`👹 SHADOW TYPER`, 120, y);
    this.ctx.fillStyle = "#cccccc";
    this.ctx.fillText(`Approaches you - type words to defeat`, 120, y + lineHeight - 8);
    y += lineHeight * 2 - 5;
    
    // Boss 2
    this.ctx.fillStyle = "#4b0082";
    this.ctx.fillText(`🧙‍♂️ SPELL WEAVER`, 120, y);
    this.ctx.fillStyle = "#cccccc";
    this.ctx.fillText(`Teleports and spawns minions to distract you`, 120, y + lineHeight - 8);
    y += lineHeight * 2 - 5;
    
    // Boss 3
    this.ctx.fillStyle = "#ff0000";
    this.ctx.fillText(`👿 WORD DEMON`, 120, y);
    this.ctx.fillStyle = "#cccccc";
    this.ctx.fillText(`Teleports around, spawns shields - destroy shields first!`, 120, y + lineHeight - 8);
    y += lineHeight * 2 - 5;
    
    // Boss 4
    this.ctx.fillStyle = "#000000";
    this.ctx.fillText(`🤖 ULTIMATE BOSS`, 120, y);
    this.ctx.fillStyle = "#cccccc";
    this.ctx.fillText(`Spawns fake words - type the boss word, not clones!`, 120, y + lineHeight - 8);
    y += lineHeight * 2 - 5;

    // Calculate total content height and max scroll
    const totalContentHeight = y + 50; // Add padding at bottom
    const maxScroll = Math.max(
      0,
      totalContentHeight - CONFIG.canvas.height + 100
    );

    // Fixed footer
    this.ctx.restore();
    this.ctx.save();

    this.ctx.font = '10px "Press Start 2P"';
    this.ctx.fillStyle = "#ffff00";
    this.ctx.textAlign = "center";
    this.ctx.fillText(
      "Press . to close",
      CONFIG.canvas.width / 2,
      CONFIG.canvas.height - 40
    );

    // Scroll indicator
    if (maxScroll > 0) {
      const scrollBarHeight = CONFIG.canvas.height - 150;
      const scrollBarY = 120;
      const thumbHeight = Math.max(
        30,
        scrollBarHeight * (CONFIG.canvas.height / totalContentHeight)
      );
      const thumbY =
        scrollBarY +
        (this.helpScrollY / maxScroll) * (scrollBarHeight - thumbHeight);

      this.ctx.fillStyle = "#333333";
      this.ctx.fillRect(
        CONFIG.canvas.width - 20,
        scrollBarY,
        10,
        scrollBarHeight
      );
      this.ctx.fillStyle = "#888888";
      this.ctx.fillRect(CONFIG.canvas.width - 20, thumbY, 10, thumbHeight);
    }

    this.ctx.restore();

    // Store maxScroll for use in scroll event
    this.helpMaxScrollY = maxScroll;
  }

  drawPaused() {
    this.ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
    this.ctx.fillRect(0, 0, CONFIG.canvas.width, CONFIG.canvas.height);
    this.ctx.fillStyle = "#ffffff";
    this.ctx.font = 'bold 48px "Courier New", monospace';
    this.ctx.textAlign = "center";
    this.ctx.fillText(
      "PAUSED",
      CONFIG.canvas.width / 2,
      CONFIG.canvas.height / 2
    );
    this.ctx.font = '24px "Courier New", monospace';
    this.ctx.fillText(
      "Press ESC to resume",
      CONFIG.canvas.width / 2,
      CONFIG.canvas.height / 2 + 50
    );
  }

  gameLoop(timestamp) {
    // Handle shop state - keep redrawing shop screen
    if (this.state === "shop") {
      this.drawShop();
      if (this.showHelp) {
        this.drawHelpOverlay();
      }
      requestAnimationFrame((t) => this.gameLoop(t));
      return;
    }

    // Handle leaderboard state
    if (this.state === "leaderboard") {
      this.showLeaderboard();
      requestAnimationFrame((t) => this.gameLoop(t));
      return;
    }

    // Handle start/gameover states
    if (this.state === "start") {
      this.showStartScreen();
      if (this.showHelp) {
        this.drawHelpOverlay();
      }
      requestAnimationFrame((t) => this.gameLoop(t));
      return;
    }

    if (this.state === "gameover") {
      this.showGameOverScreen();
      if (this.showHelp) {
        this.drawHelpOverlay();
      }
      requestAnimationFrame((t) => this.gameLoop(t));
      return;
    }

    // Handle paused state - draw but don't update
    if (this.state === "paused") {
      this.draw(); // This will show pause overlay automatically
      requestAnimationFrame((t) => this.gameLoop(t));
      return;
    }

    // Handle help overlay during gameplay - pause game updates
    if (this.showHelp && this.state === "playing") {
      this.draw();
      this.drawHelpOverlay();
      requestAnimationFrame((t) => this.gameLoop(t));
      return;
    }

    const deltaTime = timestamp - this.lastTime;
    this.lastTime = timestamp;

    this.update(deltaTime);
    this.draw();

    requestAnimationFrame((t) => this.gameLoop(t));
  }
}

// ========================================
// INITIALIZE GAME
// ========================================
// Unlock a random cosmetic (used after boss rewards)
function unlockRandomCustomization() {
  try {
    const g = window.game;
    if (!g || !g.cosmetics) return null;

    // Find cosmetics that are not unlocked yet
    const allIds = g.cosmetics.map((c) => c.id);
    const unlocked = g.unlockedCosmetics || ["none"];
    const locked = allIds.filter((id) => !unlocked.includes(id));

    if (locked.length === 0) return null;

    const choiceId = locked[Math.floor(Math.random() * locked.length)];
    const unlockedSuccess = g.unlockCosmetic(choiceId);
    if (!unlockedSuccess) return null;

    // Return the cosmetic object if found
    const item = g.cosmetics.find((c) => c.id === choiceId);
    return item || { id: choiceId, name: choiceId };
  } catch (e) {
    console.warn("unlockRandomCustomization failed", e);
    return null;
  }
}

window.addEventListener("load", () => {
  const game = new Game();
  // Expose to window for cosmetic drawing and debugging
  window.game = game;
  // Start the game loop using requestAnimationFrame (handles paused state internally)
  requestAnimationFrame((t) => game.gameLoop(t));
});
