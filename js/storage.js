/**
 * Storage Layer - Manages persistence of yearly goals, palette history,
 * and user preferences using localStorage.
 */

window.Storage = (() => {
  const KEYS = {
    YEARLY_GOALS: "moodpalette_yearly_goals",
    PALETTE_HISTORY: "moodpalette_history",
    PREFERENCES: "moodpalette_preferences"
  };

  // --- Yearly Goals ---

  function getYearlyGoals() {
    try {
      const data = localStorage.getItem(KEYS.YEARLY_GOALS);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  function saveYearlyGoals(goals) {
    localStorage.setItem(KEYS.YEARLY_GOALS, JSON.stringify(goals));
  }

  // --- Palette History ---

  function getPaletteHistory() {
    try {
      const data = localStorage.getItem(KEYS.PALETTE_HISTORY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  function savePalette(palette) {
    const history = getPaletteHistory();
    // Avoid duplicate entries for same date
    const todayStr = new Date().toISOString().slice(0, 10);
    const existingIdx = history.findIndex((p) => p.dateKey === todayStr && p.moodKey === palette.moodKey);
    const entry = {
      ...palette,
      dateKey: todayStr,
      timestamp: Date.now()
    };

    if (existingIdx >= 0) {
      history[existingIdx] = entry;
    } else {
      history.unshift(entry);
    }

    // Keep last 90 days of history
    const trimmed = history.slice(0, 90);
    localStorage.setItem(KEYS.PALETTE_HISTORY, JSON.stringify(trimmed));
    return trimmed;
  }

  function clearHistory() {
    localStorage.removeItem(KEYS.PALETTE_HISTORY);
  }

  // --- Preferences ---

  function getPreferences() {
    try {
      const data = localStorage.getItem(KEYS.PREFERENCES);
      return data ? JSON.parse(data) : {};
    } catch {
      return {};
    }
  }

  function savePreferences(prefs) {
    const current = getPreferences();
    const merged = { ...current, ...prefs };
    localStorage.setItem(KEYS.PREFERENCES, JSON.stringify(merged));
    return merged;
  }

  return {
    getYearlyGoals,
    saveYearlyGoals,
    getPaletteHistory,
    savePalette,
    clearHistory,
    getPreferences,
    savePreferences
  };
})();
