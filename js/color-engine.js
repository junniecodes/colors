/**
 * Color Engine - Generates palettes based on mood, daily goals, and yearly goals.
 *
 * Uses color psychology principles to map emotional states and intentions
 * to harmonious color palettes.
 */

window.ColorEngine = (() => {
  // --- Color Psychology Mappings ---
  // Each mood maps to a set of base hues (HSL hue degrees), saturation ranges, and lightness ranges.
  const MOOD_PROFILES = {
    happy: {
      hues: [45, 50, 35, 30, 60],        // warm yellows, golds
      saturation: [70, 95],
      lightness: [55, 75],
      label: "Happy",
      icon: "\u2600\uFE0F"
    },
    calm: {
      hues: [200, 180, 160, 220, 170],    // cool blues, teals
      saturation: [30, 60],
      lightness: [60, 80],
      label: "Calm",
      icon: "\uD83C\uDF0A"
    },
    energetic: {
      hues: [0, 15, 350, 25, 40],         // reds, oranges
      saturation: [80, 100],
      lightness: [50, 65],
      label: "Energetic",
      icon: "\u26A1"
    },
    focused: {
      hues: [220, 230, 240, 210, 250],    // deep blues, indigos
      saturation: [50, 80],
      lightness: [35, 55],
      label: "Focused",
      icon: "\uD83C\uDFAF"
    },
    creative: {
      hues: [280, 300, 320, 260, 340],    // purples, magentas
      saturation: [60, 90],
      lightness: [45, 70],
      label: "Creative",
      icon: "\uD83C\uDFA8"
    },
    melancholy: {
      hues: [220, 240, 200, 260, 210],    // muted blues, grays
      saturation: [15, 35],
      lightness: [40, 60],
      label: "Melancholy",
      icon: "\uD83C\uDF27\uFE0F"
    },
    anxious: {
      hues: [170, 160, 180, 150, 190],    // soothing greens (therapeutic counter)
      saturation: [30, 55],
      lightness: [55, 75],
      label: "Anxious",
      icon: "\uD83C\uDF00"
    },
    hopeful: {
      hues: [140, 120, 80, 160, 50],      // greens, spring tones
      saturation: [50, 80],
      lightness: [50, 70],
      label: "Hopeful",
      icon: "\uD83C\uDF31"
    },
    romantic: {
      hues: [340, 350, 330, 0, 320],      // pinks, roses
      saturation: [50, 80],
      lightness: [60, 78],
      label: "Romantic",
      icon: "\uD83D\uDC96"
    },
    confident: {
      hues: [0, 350, 15, 45, 30],         // bold reds, warm golds
      saturation: [70, 95],
      lightness: [40, 58],
      label: "Confident",
      icon: "\uD83D\uDC51"
    }
  };

  // Goal influences shift hue/saturation/lightness of the generated palette
  const DAILY_GOAL_MODIFIERS = {
    productivity: { hueShift: -10, satBoost: 10, lightShift: -5, label: "Productivity", icon: "\uD83D\uDCCA" },
    creativity:   { hueShift: 30,  satBoost: 15, lightShift: 5,  label: "Creativity",   icon: "\uD83D\uDCA1" },
    relaxation:   { hueShift: 10,  satBoost: -20, lightShift: 10, label: "Relaxation",   icon: "\uD83E\uDDD8" },
    social:       { hueShift: -20, satBoost: 10, lightShift: 8,  label: "Social",       icon: "\uD83E\uDD1D" },
    fitness:      { hueShift: -30, satBoost: 20, lightShift: -3, label: "Fitness",      icon: "\uD83C\uDFCB\uFE0F" },
    learning:     { hueShift: 15,  satBoost: 5,  lightShift: 0,  label: "Learning",     icon: "\uD83D\uDCDA" },
    mindfulness:  { hueShift: 20,  satBoost: -15, lightShift: 12, label: "Mindfulness",  icon: "\uD83D\uDD4A\uFE0F" },
    adventure:    { hueShift: -15, satBoost: 25, lightShift: -2, label: "Adventure",    icon: "\uD83C\uDF0D" }
  };

  const YEARLY_GOAL_THEMES = {
    growth:       { hueShift: 5,   satBoost: 5,   lightShift: 3,  label: "Personal Growth", icon: "\uD83C\uDF33" },
    health:       { hueShift: -10, satBoost: -5,  lightShift: 5,  label: "Health & Wellness", icon: "\uD83D\uDC9A" },
    career:       { hueShift: -5,  satBoost: 10,  lightShift: -5, label: "Career Advancement", icon: "\uD83D\uDE80" },
    relationships:{ hueShift: 15,  satBoost: 5,   lightShift: 5,  label: "Relationships",  icon: "\uD83D\uDC9E" },
    financial:    { hueShift: -15, satBoost: 8,   lightShift: -3, label: "Financial Goals", icon: "\uD83D\uDCB0" },
    creativity_yr:{ hueShift: 25,  satBoost: 12,  lightShift: 3,  label: "Creative Pursuits", icon: "\u2728" },
    education:    { hueShift: 10,  satBoost: 5,   lightShift: 0,  label: "Education",      icon: "\uD83C\uDF93" },
    balance:      { hueShift: 0,   satBoost: -10, lightShift: 8,  label: "Life Balance",   icon: "\u2696\uFE0F" }
  };

  // --- Utility Functions ---

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function hslToHex(h, s, l) {
    h = ((h % 360) + 360) % 360;
    s = clamp(s, 0, 100) / 100;
    l = clamp(l, 0, 100) / 100;

    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs((h / 60) % 2 - 1));
    const m = l - c / 2;

    let r, g, b;
    if (h < 60)       { r = c; g = x; b = 0; }
    else if (h < 120) { r = x; g = c; b = 0; }
    else if (h < 180) { r = 0; g = c; b = x; }
    else if (h < 240) { r = 0; g = x; b = c; }
    else if (h < 300) { r = x; g = 0; b = c; }
    else              { r = c; g = 0; b = x; }

    const toHex = (v) => {
      const hex = Math.round((v + m) * 255).toString(16);
      return hex.length === 1 ? "0" + hex : hex;
    };

    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  }

  function hexToHSL(hex) {
    hex = hex.replace("#", "");
    const r = parseInt(hex.substring(0, 2), 16) / 255;
    const g = parseInt(hex.substring(2, 4), 16) / 255;
    const b = parseInt(hex.substring(4, 6), 16) / 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const l = (max + min) / 2;
    let h, s;

    if (max === min) {
      h = s = 0;
    } else {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
      else if (max === g) h = ((b - r) / d + 2) / 6;
      else h = ((r - g) / d + 4) / 6;
    }

    return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
  }

  // Seeded random for reproducible daily palettes
  function seededRandom(seed) {
    let state = seed;
    return function () {
      state = (state * 1664525 + 1013904223) & 0xffffffff;
      return (state >>> 0) / 0xffffffff;
    };
  }

  function dateSeed() {
    const d = new Date();
    return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
  }

  function randomInRange(rng, min, max) {
    return min + rng() * (max - min);
  }

  // --- Palette Generation ---

  /**
   * Generate a 5-color palette.
   * @param {string} mood - Key from MOOD_PROFILES
   * @param {string[]} dailyGoals - Keys from DAILY_GOAL_MODIFIERS
   * @param {string[]} yearlyGoals - Keys from YEARLY_GOAL_THEMES
   * @returns {{ colors: {hex, hsl, name}[], mood, dailyGoals, yearlyGoals, date, message }}
   */
  function generatePalette(mood, dailyGoals = [], yearlyGoals = []) {
    const profile = MOOD_PROFILES[mood];
    if (!profile) throw new Error(`Unknown mood: ${mood}`);

    const seed = dateSeed() + mood.length * 137;
    const rng = seededRandom(seed);

    // Aggregate modifiers from daily goals
    let totalHueShift = 0;
    let totalSatBoost = 0;
    let totalLightShift = 0;

    dailyGoals.forEach((g) => {
      const mod = DAILY_GOAL_MODIFIERS[g];
      if (mod) {
        totalHueShift += mod.hueShift;
        totalSatBoost += mod.satBoost;
        totalLightShift += mod.lightShift;
      }
    });

    // Aggregate modifiers from yearly goals (weighted less -- subtle influence)
    yearlyGoals.forEach((g) => {
      const mod = YEARLY_GOAL_THEMES[g];
      if (mod) {
        totalHueShift += mod.hueShift * 0.5;
        totalSatBoost += mod.satBoost * 0.5;
        totalLightShift += mod.lightShift * 0.5;
      }
    });

    // Generate 5 colors
    const colors = profile.hues.map((baseHue, i) => {
      const hueVariation = randomInRange(rng, -12, 12);
      const h = baseHue + totalHueShift + hueVariation;

      const satRange = profile.saturation;
      const s = clamp(
        randomInRange(rng, satRange[0], satRange[1]) + totalSatBoost,
        10,
        100
      );

      const lightRange = profile.lightness;
      const l = clamp(
        randomInRange(rng, lightRange[0], lightRange[1]) + totalLightShift,
        15,
        90
      );

      const hex = hslToHex(h, s, l);
      return {
        hex,
        hsl: { h: Math.round(((h % 360) + 360) % 360), s: Math.round(s), l: Math.round(l) },
        name: getColorName(h, s, l)
      };
    });

    return {
      colors,
      mood: profile.label,
      moodKey: mood,
      dailyGoals: dailyGoals.map((g) => DAILY_GOAL_MODIFIERS[g]?.label || g),
      yearlyGoals: yearlyGoals.map((g) => YEARLY_GOAL_THEMES[g]?.label || g),
      date: new Date().toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
      }),
      message: generateMessage(mood, dailyGoals, yearlyGoals)
    };
  }

  function getColorName(h, s, l) {
    h = ((h % 360) + 360) % 360;

    if (s < 15) {
      if (l < 25) return "Charcoal";
      if (l < 50) return "Slate";
      if (l < 75) return "Silver";
      return "Snow";
    }

    if (l < 20) return "Midnight";
    if (l > 85) return "Blush";

    const names = [
      [0, "Crimson"], [15, "Vermillion"], [30, "Tangerine"], [45, "Amber"],
      [60, "Gold"], [75, "Chartreuse"], [90, "Lime"], [120, "Emerald"],
      [150, "Jade"], [170, "Teal"], [190, "Cyan"], [210, "Azure"],
      [230, "Cobalt"], [250, "Indigo"], [270, "Violet"], [290, "Orchid"],
      [310, "Magenta"], [330, "Rose"], [350, "Ruby"]
    ];

    let closest = names[0];
    let minDist = 360;
    for (const [hue, name] of names) {
      const dist = Math.min(Math.abs(h - hue), 360 - Math.abs(h - hue));
      if (dist < minDist) {
        minDist = dist;
        closest = [hue, name];
      }
    }

    // Add lightness descriptor
    if (l < 40) return `Deep ${closest[1]}`;
    if (l > 70) return `Light ${closest[1]}`;
    return closest[1];
  }

  function generateMessage(mood, dailyGoals, yearlyGoals) {
    const messages = {
      happy: [
        "Your radiance deserves a palette that shines just as bright.",
        "Channel today's joy into everything you create.",
        "These warm tones mirror the light you're carrying today."
      ],
      calm: [
        "Let these serene tones guide you through a peaceful day.",
        "Breathe in the tranquility of today's palette.",
        "Calm waters run deep -- so does your potential today."
      ],
      energetic: [
        "Fuel your fire with these bold, dynamic colors.",
        "Today's palette matches your unstoppable energy.",
        "Go full throttle -- these colors have your back."
      ],
      focused: [
        "Deep, intentional colors for a deep, intentional day.",
        "Clarity and purpose -- your palette reflects your mindset.",
        "Stay locked in. These colors are your visual anchor."
      ],
      creative: [
        "Let these imaginative hues unlock new possibilities.",
        "Your creativity flows freely -- these colors flow with it.",
        "Paint outside the lines today. Your palette encourages it."
      ],
      melancholy: [
        "Gentle tones to honor where you are today.",
        "Even cloudy skies have their own quiet beauty.",
        "These soft hues are here to sit with you, not rush you."
      ],
      anxious: [
        "Grounding greens to help center your thoughts.",
        "One breath, one color at a time. You've got this.",
        "Nature's calming palette is here to steady you."
      ],
      hopeful: [
        "Fresh, bright tones for the possibilities ahead.",
        "Spring is always around the corner. These colors prove it.",
        "Hope looks beautiful on you -- and so does this palette."
      ],
      romantic: [
        "Soft, warm blossoms of color for a heartfelt day.",
        "Let tenderness guide your choices today.",
        "These rosy tones celebrate connection and warmth."
      ],
      confident: [
        "Bold and assured -- these colors command the room.",
        "Walk tall. Your palette reflects your power.",
        "You set the standard. These colors know it."
      ]
    };

    const moodMessages = messages[mood] || messages.happy;
    const seed = dateSeed();
    const rng = seededRandom(seed + 999);
    const idx = Math.floor(rng() * moodMessages.length);

    let msg = moodMessages[idx];

    if (dailyGoals.length > 0) {
      const goalLabels = dailyGoals
        .map((g) => DAILY_GOAL_MODIFIERS[g]?.label)
        .filter(Boolean);
      if (goalLabels.length > 0) {
        msg += ` Tuned for ${goalLabels.join(" & ").toLowerCase()}.`;
      }
    }

    if (yearlyGoals.length > 0) {
      msg += " Aligned with your bigger vision.";
    }

    return msg;
  }

  // --- Public API ---
  return {
    MOOD_PROFILES,
    DAILY_GOAL_MODIFIERS,
    YEARLY_GOAL_THEMES,
    generatePalette,
    hslToHex,
    hexToHSL,
    getColorName
  };
})();
