/* =====================================================================
   SNAKE PARADISE — Configuration & Game Data
   ===================================================================== */
(function () {
  const SP = (window.SnakeParadise = window.SnakeParadise || {});

  SP.DIFFICULTIES = {
    easy: {
      id: "easy",
      label: "Easy",
      short: "Easy",
      baseSpeed: 5.4,       // cells per second
      speedStep: 0.28,      // added per level
      maxSpeed: 10.5,
      scoreMult: 1,
      levelEveryFruits: 6,
      goldenChance: 0.16,
      powerUpChance: 0.14
    },
    medium: {
      id: "medium",
      label: "Medium",
      short: "Med",
      baseSpeed: 7.4,
      speedStep: 0.42,
      maxSpeed: 14.5,
      scoreMult: 1.25,
      levelEveryFruits: 5,
      goldenChance: 0.14,
      powerUpChance: 0.13
    },
    hard: {
      id: "hard",
      label: "Hard",
      short: "Hard",
      baseSpeed: 9.8,
      speedStep: 0.56,
      maxSpeed: 18.0,
      scoreMult: 1.6,
      levelEveryFruits: 4,
      goldenChance: 0.13,
      powerUpChance: 0.12
    }
  };

  SP.MODES = {
    classic: {
      id: "classic",
      label: "Classic",
      desc: "Watch out for walls and your tail!"
    },
    endless: {
      id: "endless",
      label: "Endless",
      desc: "Pass smoothly through the walls!"
    }
  };

  SP.FRUITS = [
    { id: "cherry",     name: "Cherry",     points: 10, color: "#ff2e55", splash: "#ff5c7c", weight: 22 },
    { id: "strawberry", name: "Strawberry", points: 15, color: "#ff4757", splash: "#ff6b81", weight: 20 },
    { id: "apple",      name: "Apple",      points: 20, color: "#e63946", splash: "#ff758f", weight: 18 },
    { id: "grapes",     name: "Grapes",     points: 25, color: "#8e44ad", splash: "#c084fc", weight: 15 },
    { id: "watermelon", name: "Watermelon", points: 30, color: "#2ecc71", splash: "#ff5c77", weight: 11 },
    { id: "mango",      name: "Mango",      points: 40, color: "#ff9f1c", splash: "#ffd166", weight: 8 },
    { id: "pineapple",  name: "Pineapple",  points: 50, color: "#f1c40f", splash: "#ffe66d", weight: 6 }
  ];

  SP.POWERUPS = {
    double: {
      id: "double",
      name: "2× Score",
      emoji: "2×",
      duration: 8.5,
      color: "#ffd43b",
      glow: "rgba(255, 212, 59, 0.75)"
    },
    slow: {
      id: "slow",
      name: "Slow-Mo",
      emoji: "🐢",
      duration: 7.0,
      color: "#56d8ff",
      glow: "rgba(86, 216, 255, 0.75)"
    },
    shield: {
      id: "shield",
      name: "Bubble Shield",
      emoji: "🛡️",
      duration: 18.0, // stays until hit or timer ends
      color: "#7eff8c",
      glow: "rgba(126, 255, 140, 0.75)"
    }
  };

  SP.SKINS = [
    {
      id: "emerald",
      name: "Emerald Sprout",
      desc: "Lively cartoon jungle snake with sunny belly.",
      headTop: "#7df25a",
      headBot: "#2aa83f",
      bodyA: "#58da4e",
      bodyB: "#2a9d3d",
      belly: "#f4f29f",
      pattern: "#b9ff8d",
      patternType: "diamond",
      outline: "#155122",
      cheek: "#ff7e9b",
      tongue: "#ff335a",
      swatch: "linear-gradient(135deg, #8bf562, #258e39)",
      unlock: { type: "free", label: "Unlocked" }
    },
    {
      id: "coral",
      name: "Coral Viper",
      desc: "Tropical sunset scales with cream chevrons.",
      headTop: "#ff9b6a",
      headBot: "#e04838",
      bodyA: "#ff7855",
      bodyB: "#d6453b",
      belly: "#ffecc2",
      pattern: "#ffe08a",
      patternType: "chevron",
      outline: "#6e1b18",
      cheek: "#ffccd5",
      tongue: "#ff2d55",
      swatch: "linear-gradient(135deg, #ffa06d, #d93f3b)",
      unlock: { type: "totalFruits", target: 15, label: "Collect 15 fruits" }
    },
    {
      id: "ocean",
      name: "Ocean Splash",
      desc: "Cool turquoise diver with shimmering wave rings.",
      headTop: "#6fffe9",
      headBot: "#0088c7",
      bodyA: "#38d9e8",
      bodyB: "#0074b7",
      belly: "#d4fbff",
      pattern: "#a8f9ff",
      patternType: "stripe",
      outline: "#083a5e",
      cheek: "#ff8fab",
      tongue: "#ff477e",
      swatch: "linear-gradient(135deg, #6fffe9, #0074b7)",
      unlock: { type: "bestScore", target: 200, label: "Score 200+ in a run" }
    },
    {
      id: "amethyst",
      name: "Royal Amethyst",
      desc: "Regal violet serpent adorned with golden diamonds.",
      headTop: "#c88bff",
      headBot: "#6b21a8",
      bodyA: "#a855f7",
      bodyB: "#5b21b6",
      belly: "#f3e8ff",
      pattern: "#ffe066",
      patternType: "diamond",
      outline: "#2e1065",
      cheek: "#ff9ecd",
      tongue: "#ff3d7f",
      swatch: "linear-gradient(135deg, #c084fc, #5b21b6)",
      unlock: { type: "maxLevel", target: 5, label: "Reach Level 5" }
    },
    {
      id: "golden",
      name: "Golden Dragon",
      desc: "Sun-forged champion with radiant sparkles.",
      headTop: "#fff07c",
      headBot: "#e68a00",
      bodyA: "#ffd43b",
      bodyB: "#d97706",
      belly: "#fffbeb",
      pattern: "#ff5c00",
      patternType: "chevron",
      outline: "#78350f",
      cheek: "#ff6b6b",
      tongue: "#ff2a55",
      swatch: "linear-gradient(135deg, #fff07c, #d97706)",
      sparkle: true,
      unlock: { type: "goldenFruits", target: 3, label: "Eat 3 Golden Fruits" }
    },
    {
      id: "cyber",
      name: "Cyber Neon",
      desc: "Midnight synthwave racer glowing with electric pulses.",
      headTop: "#243b6b",
      headBot: "#121036",
      bodyA: "#1b2852",
      bodyB: "#100c2d",
      belly: "#38bdf8",
      pattern: "#00f5d4",
      patternType: "neon",
      outline: "#00f5d4",
      cheek: "#ff2e97",
      tongue: "#ff2e97",
      swatch: "linear-gradient(135deg, #00f5d4, #ff2e97)",
      glow: "#00f5d4",
      unlock: { type: "bestScore", target: 450, label: "Score 450+ in a run" }
    }
  ];

  SP.ENVIRONMENTS = [
    {
      id: "jungle",
      name: "Jungle",
      emoji: "🌴",
      desc: "Lush grass, tropical leaves, blooming flowers & butterflies.",
      tileA: "#45ad4b",
      tileB: "#3b9d42",
      tileStroke: "rgba(255,255,255,0.06)",
      swatch: "linear-gradient(135deg, #63d471, #1e6b32)",
      themeColor: "#1e5f34",
      unlock: { type: "free", label: "Unlocked" }
    },
    {
      id: "desert",
      name: "Desert",
      emoji: "🏜️",
      desc: "Golden sunlit dunes, blooming cacti & warm drifting dust.",
      tileA: "#e9b96e",
      tileB: "#dca85c",
      tileStroke: "rgba(120, 62, 14, 0.09)",
      swatch: "linear-gradient(135deg, #ffd166, #c96828)",
      themeColor: "#8b4513",
      unlock: { type: "totalFruits", target: 12, label: "Collect 12 fruits" }
    },
    {
      id: "neon",
      name: "Neon City",
      emoji: "🌆",
      desc: "Synthwave skyline, glowing grid lines & midnight pulse.",
      tileA: "#161139",
      tileB: "#1c1547",
      tileStroke: "rgba(0, 245, 212, 0.14)",
      swatch: "linear-gradient(135deg, #ff2e97, #220b55 60%, #00f5d4)",
      themeColor: "#12092e",
      unlock: { type: "bestScore", target: 250, label: "Score 250+ in a run" }
    },
    {
      id: "snow",
      name: "Snow World",
      emoji: "❄️",
      desc: "Crisp alpine frost, pine trees, snowflakes & soft aurora.",
      tileA: "#d8f0fc",
      tileB: "#c5e4f5",
      tileStroke: "rgba(32, 92, 134, 0.08)",
      swatch: "linear-gradient(135deg, #ffffff, #4aa3d8)",
      themeColor: "#1e4b73",
      unlock: { type: "totalFruits", target: 40, label: "Collect 40 fruits" }
    }
  ];

  SP.MUSIC_TRACKS = [
    { id: "original",         name: "Original Paradise",   category: "Original",  emoji: "🌴", desc: "Classic adaptive tune that shifts with each world." },
    { id: "acoustic_ballad",  name: "Golden Acoustic",     category: "Acoustic",  emoji: "🎸", desc: "Warm, gentle fingerpicked ballad mood." },
    { id: "starlight_plucks", name: "Starlight Memory",    category: "Acoustic",  emoji: "🌙", desc: "Soft dreamy plucked chords for late-night runs." },
    { id: "himalayan_breeze", name: "Himalayan Breeze",    category: "Himalayan", emoji: "🏔️", desc: "Original folk-acoustic melody with airy flute." },
    { id: "mountain_twilight",name: "Mountain Twilight",   category: "Himalayan", emoji: "🌄", desc: "Mellow indie-acoustic chill inspired by valley sunsets." },
    { id: "monsoon_flute",    name: "Monsoon Flute",       category: "Himalayan", emoji: "🌧️", desc: "Peaceful pentatonic flute & soft acoustic rhythm." },
    { id: "lotus_dusk",       name: "Lotus Dusk",          category: "Himalayan", emoji: "🪷", desc: "Tender slow-tempo evening melody with warm pads." },
    { id: "bollywood_bounce", name: "Monsoon Celebration", category: "Desi",      emoji: "🥁", desc: "Upbeat original South Asian groove & bright plucks." },
    { id: "sitar_sunrise",    name: "Sitar Sunrise",       category: "Desi",      emoji: "🌅", desc: "Calm raga-inspired morning tones & soft drone." },
    { id: "dhol_fiesta",      name: "Festive Dhol Beat",   category: "Desi",      emoji: "🎉", desc: "Energetic arcade dance rhythm for high-score runs." },
    { id: "midnight_lofi",    name: "Midnight Chai Lo-Fi", category: "Desi",      emoji: "☕", desc: "Cozy downtempo Hindi-chill inspired vibe." }
  ];

  SP.ACHIEVEMENTS = [
    { id: "first_bite",   icon: "🍒", title: "First Bite",      desc: "Eat your very first fruit.",              check: (s) => s.totalFruits >= 1 },
    { id: "fruit_lover",  icon: "🍓", title: "Fruit Lover",     desc: "Collect 25 fruits across games.",         check: (s) => s.totalFruits >= 25 },
    { id: "feast_master", icon: "🍍", title: "Feast Master",    desc: "Collect 100 fruits across games.",        check: (s) => s.totalFruits >= 100 },
    { id: "score_100",    icon: "⭐", title: "Rising Star",     desc: "Reach 100 points in a single game.",      check: (s) => s.bestScore >= 100 },
    { id: "score_300",    icon: "🌟", title: "Paradise Pro",    desc: "Reach 300 points in a single game.",      check: (s) => s.bestScore >= 300 },
    { id: "score_600",    icon: "👑", title: "Snake Legend",    desc: "Reach 600 points in a single game.",      check: (s) => s.bestScore >= 600 },
    { id: "golden_rush",  icon: "✨", title: "Golden Rush",     desc: "Eat a shimmering Golden Fruit.",          check: (s) => s.goldenFruits >= 1 },
    { id: "long_snake",   icon: "🐍", title: "Big Noodle",      desc: "Grow your snake to length 20.",           check: (s) => s.maxLength >= 20 },
    { id: "level_5",      icon: "🚀", title: "Speed Demon",     desc: "Reach Level 5 in any mode.",              check: (s) => s.maxLevel >= 5 },
    { id: "hard_survivor",icon: "🔥", title: "Hardcore Hero",   desc: "Score 150+ on Hard difficulty.",          check: (s) => s.bestByKey.classic_hard >= 150 || s.bestByKey.endless_hard >= 150 }
  ];

  SP.getUnlockProgress = function (unlock, stats) {
    if (!unlock || unlock.type === "free") return { unlocked: true, current: 1, target: 1, pct: 100 };
    const current = stats[unlock.type] || 0;
    const target = unlock.target || 1;
    return {
      unlocked: current >= target,
      current: Math.min(current, target),
      target,
      pct: Math.min(100, Math.round((current / target) * 100))
    };
  };
})();
