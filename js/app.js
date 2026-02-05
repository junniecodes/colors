/**
 * App - Main application logic for Mood Palette.
 * Handles UI interactions, view switching, and palette generation flow.
 */

(function () {
  "use strict";

  // --- State ---
  let selectedMood = null;
  let selectedDailyGoals = new Set();
  let selectedYearlyGoals = new Set();
  let currentPalette = null;

  // --- DOM References (assigned in init after DOMContentLoaded) ---
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  let moodGrid, dailyGoalGrid, yearlyGoalGrid, btnGenerate;
  let paletteResult, paletteColors, paletteDate, paletteMessage, paletteTags;
  let yearlyGoalsSummary, yearlyBadgeText;
  let historyList, historyEmpty, historyActions;
  let toast;

  // --- Initialize ---
  function init() {
    moodGrid = $("#mood-grid");
    dailyGoalGrid = $("#daily-goal-grid");
    yearlyGoalGrid = $("#yearly-goal-grid");
    btnGenerate = $("#btn-generate");
    paletteResult = $("#palette-result");
    paletteColors = $("#palette-colors");
    paletteDate = $("#palette-date");
    paletteMessage = $("#palette-message");
    paletteTags = $("#palette-tags");
    yearlyGoalsSummary = $("#yearly-goals-summary");
    yearlyBadgeText = $("#yearly-badge-text");
    historyList = $("#history-list");
    historyEmpty = $("#history-empty");
    historyActions = $("#history-actions");
    toast = $("#toast");

    renderMoodGrid();
    renderDailyGoalGrid();
    renderYearlyGoalGrid();
    loadYearlyGoals();
    setupNavigation();
    setupActions();
    renderHistory();
  }

  // --- Navigation ---
  function setupNavigation() {
    $$(".nav-link").forEach((link) => {
      link.addEventListener("click", () => {
        const view = link.dataset.view;
        switchView(view);
      });
    });
  }

  function switchView(viewName) {
    $$(".view").forEach((v) => v.classList.remove("active"));
    $$(".nav-link").forEach((l) => l.classList.remove("active"));

    $(`#view-${viewName}`).classList.add("active");
    $(`.nav-link[data-view="${viewName}"]`).classList.add("active");

    if (viewName === "history") {
      renderHistory();
    }
  }

  // --- Mood Grid ---
  function renderMoodGrid() {
    const moods = ColorEngine.MOOD_PROFILES;
    moodGrid.innerHTML = "";

    Object.entries(moods).forEach(([key, profile]) => {
      const btn = document.createElement("button");
      btn.className = "mood-btn";
      btn.dataset.mood = key;
      btn.innerHTML = `
        <span class="mood-btn-icon">${profile.icon}</span>
        <span class="mood-btn-label">${profile.label}</span>
      `;
      btn.addEventListener("click", () => selectMood(key));
      moodGrid.appendChild(btn);
    });
  }

  function selectMood(mood) {
    selectedMood = mood;
    $$(".mood-btn").forEach((btn) => {
      btn.classList.toggle("selected", btn.dataset.mood === mood);
    });
    updateGenerateButton();
  }

  // --- Daily Goal Grid ---
  function renderDailyGoalGrid() {
    const goals = ColorEngine.DAILY_GOAL_MODIFIERS;
    dailyGoalGrid.innerHTML = "";

    Object.entries(goals).forEach(([key, goal]) => {
      const btn = document.createElement("button");
      btn.className = "goal-btn";
      btn.dataset.goal = key;
      btn.innerHTML = `
        <span class="goal-btn-icon">${goal.icon}</span>
        <span class="goal-btn-label">${goal.label}</span>
      `;
      btn.addEventListener("click", () => toggleDailyGoal(key));
      dailyGoalGrid.appendChild(btn);
    });
  }

  function toggleDailyGoal(goal) {
    if (selectedDailyGoals.has(goal)) {
      selectedDailyGoals.delete(goal);
    } else {
      selectedDailyGoals.add(goal);
    }

    $$("#daily-goal-grid .goal-btn").forEach((btn) => {
      btn.classList.toggle("selected", selectedDailyGoals.has(btn.dataset.goal));
    });
    updateGenerateButton();
  }

  // --- Yearly Goal Grid ---
  function renderYearlyGoalGrid() {
    const goals = ColorEngine.YEARLY_GOAL_THEMES;
    yearlyGoalGrid.innerHTML = "";

    Object.entries(goals).forEach(([key, goal]) => {
      const btn = document.createElement("button");
      btn.className = "goal-btn";
      btn.dataset.goal = key;
      btn.innerHTML = `
        <span class="goal-btn-icon">${goal.icon}</span>
        <span class="goal-btn-label">${goal.label}</span>
      `;
      btn.addEventListener("click", () => toggleYearlyGoal(key));
      yearlyGoalGrid.appendChild(btn);
    });
  }

  function toggleYearlyGoal(goal) {
    if (selectedYearlyGoals.has(goal)) {
      selectedYearlyGoals.delete(goal);
    } else {
      selectedYearlyGoals.add(goal);
    }

    $$("#yearly-goal-grid .goal-btn").forEach((btn) => {
      btn.classList.toggle("selected", selectedYearlyGoals.has(btn.dataset.goal));
    });

    // Persist yearly goals
    Storage.saveYearlyGoals([...selectedYearlyGoals]);
    updateYearlyBadge();
  }

  function loadYearlyGoals() {
    const saved = Storage.getYearlyGoals();
    selectedYearlyGoals = new Set(saved);

    $$("#yearly-goal-grid .goal-btn").forEach((btn) => {
      btn.classList.toggle("selected", selectedYearlyGoals.has(btn.dataset.goal));
    });

    updateYearlyBadge();
  }

  function updateYearlyBadge() {
    if (selectedYearlyGoals.size > 0) {
      const labels = [...selectedYearlyGoals]
        .map((g) => ColorEngine.YEARLY_GOAL_THEMES[g]?.label)
        .filter(Boolean);
      yearlyBadgeText.textContent = `Yearly focus: ${labels.join(", ")}`;
      yearlyGoalsSummary.style.display = "";
    } else {
      yearlyGoalsSummary.style.display = "none";
    }
  }

  // --- Generate ---
  function updateGenerateButton() {
    btnGenerate.disabled = !selectedMood;
  }

  function setupActions() {
    btnGenerate.addEventListener("click", generateAndDisplay);
    $("#btn-copy-css").addEventListener("click", copyCSSVariables);
    $("#btn-copy-hex").addEventListener("click", copyHexCodes);
    $("#btn-save").addEventListener("click", savePalette);
    $("#btn-clear-history").addEventListener("click", clearHistory);
  }

  function generateAndDisplay() {
    if (!selectedMood) return;

    currentPalette = ColorEngine.generatePalette(
      selectedMood,
      [...selectedDailyGoals],
      [...selectedYearlyGoals]
    );

    renderPalette(currentPalette);
    paletteResult.style.display = "";
    paletteResult.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function renderPalette(palette) {
    paletteDate.textContent = palette.date;
    paletteMessage.textContent = palette.message;

    // Tags
    paletteTags.innerHTML = "";
    const moodTag = document.createElement("span");
    moodTag.className = "palette-tag";
    moodTag.textContent = palette.mood;
    paletteTags.appendChild(moodTag);

    palette.dailyGoals.forEach((g) => {
      const tag = document.createElement("span");
      tag.className = "palette-tag";
      tag.textContent = g;
      paletteTags.appendChild(tag);
    });

    // Colors
    paletteColors.innerHTML = "";
    palette.colors.forEach((color) => {
      const swatch = document.createElement("div");
      swatch.className = "palette-swatch";
      swatch.style.backgroundColor = color.hex;
      swatch.innerHTML = `
        <div class="palette-swatch-info">
          <div class="palette-swatch-hex">${color.hex.toUpperCase()}</div>
          <div class="palette-swatch-name">${color.name}</div>
        </div>
      `;
      swatch.addEventListener("click", () => {
        copyToClipboard(color.hex.toUpperCase());
        showToast(`Copied ${color.hex.toUpperCase()}`);
      });
      paletteColors.appendChild(swatch);
    });
  }

  // --- Copy Actions ---
  function copyCSSVariables() {
    if (!currentPalette) return;
    const css = currentPalette.colors
      .map((c, i) => `  --color-${i + 1}: ${c.hex};`)
      .join("\n");
    const block = `:root {\n${css}\n}`;
    copyToClipboard(block);
    showToast("CSS variables copied!");
  }

  function copyHexCodes() {
    if (!currentPalette) return;
    const hexes = currentPalette.colors.map((c) => c.hex.toUpperCase()).join(", ");
    copyToClipboard(hexes);
    showToast("Hex codes copied!");
  }

  function savePalette() {
    if (!currentPalette) return;
    Storage.savePalette(currentPalette);
    showToast("Palette saved to history!");
  }

  // --- History ---
  function renderHistory() {
    const history = Storage.getPaletteHistory();

    if (history.length === 0) {
      historyList.style.display = "none";
      historyEmpty.style.display = "";
      historyActions.style.display = "none";
      return;
    }

    historyList.style.display = "";
    historyEmpty.style.display = "none";
    historyActions.style.display = "";
    historyList.innerHTML = "";

    history.forEach((entry) => {
      const item = document.createElement("div");
      item.className = "history-item";

      const colorsHTML = entry.colors
        .map(
          (c) =>
            `<div class="history-swatch" style="background-color:${c.hex}">
              <span class="history-swatch-hex">${c.hex.toUpperCase()}</span>
            </div>`
        )
        .join("");

      item.innerHTML = `
        <div class="history-item-header">
          <span class="history-item-date">${entry.date}</span>
          <span class="history-item-mood">${entry.mood}</span>
        </div>
        <div class="history-item-colors">${colorsHTML}</div>
      `;

      historyList.appendChild(item);
    });
  }

  function clearHistory() {
    if (confirm("Clear all palette history?")) {
      Storage.clearHistory();
      renderHistory();
      showToast("History cleared");
    }
  }

  // --- Utilities ---
  function copyToClipboard(text) {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
    } catch (e) {
      // Silently fail
    }
    document.body.removeChild(ta);
  }

  let toastTimer = null;
  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove("visible");
    }, 2500);
  }

  // --- Boot ---
  document.addEventListener("DOMContentLoaded", init);
})();
