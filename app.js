(function () {
  "use strict";

  const TARGET_TOTAL = 80000000;
  const DEFAULT_DAILY_GOAL = 1008;
  const STORAGE_KEY = "naamJapMissionState";

  const phases = [
    {
      name: "Foundation",
      start: 0,
      end: 5000000,
      range: "0 to 50 Lakh",
      purpose: "Build consistency and discipline"
    },
    {
      name: "Expansion",
      start: 5000000,
      end: 10000000,
      range: "50 Lakh to 1 Crore",
      purpose: "Deepen spiritual practice"
    },
    {
      name: "Transformation",
      start: 10000000,
      end: 40000000,
      range: "1 Crore to 4 Crore",
      purpose: "Major spiritual transformation"
    },
    {
      name: "Completion",
      start: 40000000,
      end: 80000000,
      range: "4 Crore to 8 Crore",
      purpose: "Complete the 8 Crore Naam Jap mission"
    }
  ];

  const milestones = [
    [100000, "1 Lakh"],
    [500000, "5 Lakh"],
    [1000000, "10 Lakh"],
    [2500000, "25 Lakh"],
    [5000000, "50 Lakh"],
    [6000000, "60 Lakh"],
    [7500000, "75 Lakh"],
    [9000000, "90 Lakh"],
    [10000000, "1 Crore"],
    [15000000, "1.5 Crore"],
    [20000000, "2 Crore"],
    [25000000, "2.5 Crore"],
    [30000000, "3 Crore"],
    [35000000, "3.5 Crore"],
    [40000000, "4 Crore"],
    [45000000, "4.5 Crore"],
    [50000000, "5 Crore"],
    [60000000, "6 Crore"],
    [70000000, "7 Crore"],
    [80000000, "8 Crore"]
  ].map(([value, label]) => ({ value, label }));

  const quotes = [
    "One Naam at a time. One step closer to your mission.",
    "Discipline today becomes devotion tomorrow.",
    "Small daily Jap creates a powerful spiritual journey.",
    "Do not rush. Stay consistent.",
    "Every count is part of your 8 Crore Sankalp.",
    "The journey is completed through daily devotion.",
    "Consistency is the real strength of Sankalp."
  ];

  const encouragements = [
    "Beautiful progress. You completed {count} Naam Jap.",
    "Your discipline is growing. Keep going.",
    "Every Naam counts. You are moving closer to 8 Crore.",
    "{count} more completed. Stay consistent.",
    "Your Jap journey is becoming stronger.",
    "One more step completed in your 8 Crore Sankalp."
  ];

  const els = {
    overallPercentText: document.getElementById("overallPercentText"),
    overallProgressBar: document.getElementById("overallProgressBar"),
    totalReadable: document.getElementById("totalReadable"),
    totalExact: document.getElementById("totalExact"),
    tapButton: document.getElementById("tapButton"),
    manualInput: document.getElementById("manualInput"),
    manualAddButton: document.getElementById("manualAddButton"),
    feedbackText: document.getElementById("feedbackText"),
    todayCount: document.getElementById("todayCount"),
    currentDateText: document.getElementById("currentDateText"),
    dailyProgressBar: document.getElementById("dailyProgressBar"),
    dailyProgressText: document.getElementById("dailyProgressText"),
    quoteText: document.getElementById("quoteText"),
    cardTotal: document.getElementById("cardTotal"),
    cardRemaining: document.getElementById("cardRemaining"),
    cardPhase: document.getElementById("cardPhase"),
    cardMilestone: document.getElementById("cardMilestone"),
    cardToday: document.getElementById("cardToday"),
    cardDailyGoal: document.getElementById("cardDailyGoal"),
    cardOverall: document.getElementById("cardOverall"),
    cardStreak: document.getElementById("cardStreak"),
    cardBestDay: document.getElementById("cardBestDay"),
    cardUpdated: document.getElementById("cardUpdated"),
    phaseName: document.getElementById("phaseName"),
    phaseRange: document.getElementById("phaseRange"),
    phasePurpose: document.getElementById("phasePurpose"),
    phaseProgressBar: document.getElementById("phaseProgressBar"),
    phaseProgressText: document.getElementById("phaseProgressText"),
    nextMilestoneDetail: document.getElementById("nextMilestoneDetail"),
    dailyGoalInput: document.getElementById("dailyGoalInput"),
    saveDailyGoalButton: document.getElementById("saveDailyGoalButton"),
    yesterdayCount: document.getElementById("yesterdayCount"),
    dailySummary: document.getElementById("dailySummary"),
    historyList: document.getElementById("historyList"),
    clearHistoryButton: document.getElementById("clearHistoryButton"),
    notificationButton: document.getElementById("notificationButton"),
    hapticsToggle: document.getElementById("hapticsToggle"),
    exportButton: document.getElementById("exportButton"),
    importInput: document.getElementById("importInput"),
    editTotalInput: document.getElementById("editTotalInput"),
    saveTotalButton: document.getElementById("saveTotalButton"),
    resetButton: document.getElementById("resetButton"),
    toast: document.getElementById("toast"),
    toastMessage: document.getElementById("toastMessage"),
    toastButton: document.getElementById("toastButton"),
    celebrationModal: document.getElementById("celebrationModal"),
    modalTitle: document.getElementById("modalTitle"),
    modalMessage: document.getElementById("modalMessage"),
    modalSummary: document.getElementById("modalSummary"),
    modalCloseButton: document.getElementById("modalCloseButton")
  };

  let state = loadState();
  rollDailyDateIfNeeded();
  saveState();
  render();

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }

  els.tapButton.addEventListener("click", () => addCount(1, "Tap added 1 Naam Jap."));
  els.manualAddButton.addEventListener("click", handleManualAdd);
  els.saveDailyGoalButton.addEventListener("click", saveDailyGoal);
  els.clearHistoryButton.addEventListener("click", clearHistory);
  els.notificationButton.addEventListener("click", enableNotifications);
  els.hapticsToggle.addEventListener("change", () => {
    state.hapticsEnabled = els.hapticsToggle.checked;
    saveState();
  });
  els.exportButton.addEventListener("click", exportBackup);
  els.importInput.addEventListener("change", importBackup);
  els.saveTotalButton.addEventListener("click", editTotalCount);
  els.resetButton.addEventListener("click", resetCounter);
  els.toastButton.addEventListener("click", () => hideToast());
  els.modalCloseButton.addEventListener("click", () => els.celebrationModal.close());

  function loadState() {
    const today = todayKey();
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      return createDefaultState(today);
    }

    try {
      const parsed = JSON.parse(saved);
      return normalizeState(parsed, today);
    } catch (error) {
      return createDefaultState(today);
    }
  }

  function createDefaultState(today) {
    return {
      totalCount: 0,
      todayCount: 0,
      dailyGoal: DEFAULT_DAILY_GOAL,
      currentDate: today,
      dailyHistory: [],
      lastShownMilestone: 0,
      lastShownTenThousand: 0,
      bestStreak: 0,
      hapticsEnabled: true,
      lastUpdated: null,
      quoteDate: today,
      quoteIndex: 0
    };
  }

  function normalizeState(raw, today) {
    const base = createDefaultState(today);
    const merged = { ...base, ...raw };
    merged.totalCount = clampInteger(merged.totalCount, 0, TARGET_TOTAL);
    merged.todayCount = clampInteger(merged.todayCount, 0, TARGET_TOTAL);
    merged.dailyGoal = clampInteger(merged.dailyGoal, 1, TARGET_TOTAL);
    merged.currentDate = typeof merged.currentDate === "string" ? merged.currentDate : today;
    merged.dailyHistory = Array.isArray(merged.dailyHistory) ? merged.dailyHistory : [];
    merged.lastShownMilestone = clampInteger(merged.lastShownMilestone, 0, TARGET_TOTAL);
    merged.lastShownTenThousand = clampInteger(merged.lastShownTenThousand, 0, TARGET_TOTAL);
    merged.bestStreak = clampInteger(merged.bestStreak, 0, 100000);
    merged.hapticsEnabled = Boolean(merged.hapticsEnabled);
    merged.quoteIndex = clampInteger(merged.quoteIndex, 0, quotes.length - 1);
    return merged;
  }

  function rollDailyDateIfNeeded() {
    const today = todayKey();
    if (state.currentDate === today) {
      return;
    }

    if (state.todayCount > 0) {
      upsertHistory(state.currentDate, state.todayCount);
    }

    state.currentDate = today;
    state.todayCount = 0;
    state.quoteDate = today;
    state.quoteIndex = Math.floor(Math.random() * quotes.length);
    state.bestStreak = Math.max(state.bestStreak, calculateCurrentStreak());
  }

  function addCount(rawAmount, message) {
    const amount = clampInteger(rawAmount, 0, TARGET_TOTAL);
    if (amount < 1) {
      showFeedback("Enter a valid whole number.");
      return;
    }

    if (state.totalCount >= TARGET_TOTAL) {
      showCompletionModal();
      return;
    }

    if (state.totalCount + amount > TARGET_TOTAL) {
      const remaining = TARGET_TOTAL - state.totalCount;
      const proceed = window.confirm("This will go beyond 8 Crore. Do you want to add only the remaining " + formatIndian(remaining) + " Naam Jap and complete the mission?");
      if (!proceed) {
        return;
      }
      applyCount(remaining, "Mission completed at 8 Crore Naam Jap.");
      return;
    }

    applyCount(amount, message || "Naam Jap added.");
  }

  function applyCount(amount, message) {
    const beforeTotal = state.totalCount;
    state.totalCount += amount;
    state.todayCount += amount;
    state.lastUpdated = new Date().toISOString();
    state.bestStreak = Math.max(state.bestStreak, calculateCurrentStreak());

    if (amount > 0 && state.hapticsEnabled) {
      gentleFeedback();
    }

    saveState();
    render(true);
    showFeedback(message);
    checkTenThousandNotification(beforeTotal, state.totalCount);
    checkMilestoneCelebration(beforeTotal, state.totalCount);
  }

  function handleManualAdd() {
    const value = els.manualInput.value.trim();
    if (!isWholeNumber(value) || Number(value) < 1) {
      showFeedback("Please enter a positive whole number.");
      return;
    }

    const amount = Number(value);
    if (amount > 100000) {
      const proceed = window.confirm("You are adding " + formatIndian(amount) + " Naam Jap manually. Continue?");
      if (!proceed) {
        return;
      }
    }

    els.manualInput.value = "";
    addCount(amount, "Added " + formatIndian(amount) + " Naam Jap manually.");
  }

  function saveDailyGoal() {
    const value = els.dailyGoalInput.value.trim();
    if (!isWholeNumber(value) || Number(value) < 1) {
      showFeedback("Daily goal must be a positive whole number.");
      return;
    }

    state.dailyGoal = Math.min(Number(value), TARGET_TOTAL);
    saveState();
    render();
    showFeedback("Daily goal saved.");
  }

  function editTotalCount() {
    const value = els.editTotalInput.value.trim();
    if (!isWholeNumber(value) || Number(value) < 0 || Number(value) > TARGET_TOTAL) {
      showFeedback("Enter a total count from 0 to 80,000,000.");
      return;
    }

    const newTotal = Number(value);
    const proceed = window.confirm("This will change your total Naam Jap count to " + formatIndian(newTotal) + ". Continue?");
    if (!proceed) {
      return;
    }

    state.totalCount = newTotal;
    state.lastShownMilestone = Math.min(state.lastShownMilestone, newTotal);
    state.lastShownTenThousand = Math.min(state.lastShownTenThousand, Math.floor(newTotal / 10000) * 10000);
    state.lastUpdated = new Date().toISOString();
    saveState();
    render();
    showFeedback("Total count updated.");
  }

  function resetCounter() {
    const proceed = window.confirm("This will reset total progress, today count, history, streaks, and milestone records. This cannot be undone. Continue?");
    if (!proceed) {
      return;
    }

    state = createDefaultState(todayKey());
    saveState();
    render();
    showFeedback("Counter reset.");
  }

  function clearHistory() {
    const proceed = window.confirm("Clear all daily history records? Total count will stay unchanged.");
    if (!proceed) {
      return;
    }

    state.dailyHistory = [];
    state.bestStreak = calculateCurrentStreak();
    saveState();
    render();
    showFeedback("History cleared.");
  }

  function exportBackup() {
    const backup = {
      ...state,
      exportDateTime: new Date().toISOString(),
      appName: "8 Crore Naam Jap Mission"
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "naam-jap-mission-backup-" + todayKey() + ".json";
    anchor.click();
    URL.revokeObjectURL(url);
    showFeedback("Backup exported.");
  }

  function importBackup(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = JSON.parse(String(reader.result));
        const nextState = normalizeState(imported, todayKey());
        if (!Array.isArray(imported.dailyHistory) || typeof imported.totalCount === "undefined") {
          throw new Error("Invalid backup");
        }

        const proceed = window.confirm("Importing this backup will overwrite current app data. Continue?");
        if (!proceed) {
          return;
        }

        state = nextState;
        rollDailyDateIfNeeded();
        saveState();
        render();
        showFeedback("Backup imported.");
      } catch (error) {
        showFeedback("This backup file is not valid.");
      } finally {
        els.importInput.value = "";
      }
    };
    reader.readAsText(file);
  }

  function enableNotifications() {
    if (!("Notification" in window)) {
      showFeedback("Browser notifications are not supported here.");
      return;
    }

    Notification.requestPermission().then((permission) => {
      showFeedback(permission === "granted" ? "Notifications enabled." : "Notifications were not enabled.");
      render();
    });
  }

  function checkTenThousandNotification(before, after) {
    const crossed = Math.floor(after / 10000) * 10000;
    if (crossed < 10000 || crossed <= state.lastShownTenThousand || crossed <= before) {
      return;
    }

    state.lastShownTenThousand = crossed;
    state.quoteIndex = Math.floor(Math.random() * quotes.length);
    saveState();
    const template = encouragements[Math.floor(Math.random() * encouragements.length)];
    const message = template.replace("{count}", formatIndian(crossed));
    showToast(message);
    showBrowserNotification(crossed);
    render();
  }

  function checkMilestoneCelebration(before, after) {
    const reached = milestones.filter((item) => item.value <= after && item.value > before && item.value > state.lastShownMilestone).pop();
    if (!reached) {
      if (after >= TARGET_TOTAL && state.lastShownMilestone < TARGET_TOTAL) {
        showCompletionModal();
      }
      return;
    }

    state.lastShownMilestone = reached.value;
    saveState();

    if (reached.value >= TARGET_TOTAL) {
      showCompletionModal();
      return;
    }

    const phase = getPhase(after);
    els.modalTitle.textContent = "Congratulations! " + reached.label + " completed.";
    els.modalMessage.textContent = "You completed a powerful milestone in your Naam Jap journey. Your discipline is becoming stronger. Keep going.";
    els.modalSummary.innerHTML = "<div><strong>Milestone</strong><br>" + reached.label + " / " + formatIndian(reached.value) + "</div><div><strong>Phase Purpose</strong><br>" + phase.purpose + "</div>";
    showModal();
  }

  function showCompletionModal() {
    state.lastShownMilestone = TARGET_TOTAL;
    saveState();
    const historyDays = getHistoryWithToday().filter((item) => item.count > 0).length;
    els.modalTitle.textContent = "Congratulations. You completed the 8 Crore Naam Jap Mission.";
    els.modalMessage.textContent = "Your 8 Crore Sankalp is complete.";
    els.modalSummary.innerHTML =
      "<div><strong>Total Count</strong><br>8 Crore / 80,000,000</div>" +
      "<div><strong>Completion Date</strong><br>" + formatDate(todayKey()) + "</div>" +
      "<div><strong>Total Days Tracked</strong><br>" + historyDays + "</div>" +
      "<div><strong>Best Day</strong><br>" + formatIndian(getBestDayCount()) + "</div>" +
      "<div><strong>Current Streak</strong><br>" + calculateCurrentStreak() + " days</div>";
    showModal();
  }

  function render(animateTotal) {
    rollDailyDateIfNeeded();
    const phase = getPhase(state.totalCount);
    const nextMilestone = milestones.find((item) => item.value > state.totalCount);
    const overallPercent = Math.min(100, (state.totalCount / TARGET_TOTAL) * 100);
    const phasePercent = Math.min(100, Math.max(0, ((state.totalCount - phase.start) / (phase.end - phase.start)) * 100));
    const dailyPercent = Math.min(100, (state.todayCount / state.dailyGoal) * 100);
    const currentStreak = calculateCurrentStreak();
    const bestDay = getBestDayCount();
    const remaining = Math.max(0, TARGET_TOTAL - state.totalCount);

    els.overallPercentText.textContent = formatPercent(overallPercent);
    els.overallProgressBar.style.width = overallPercent + "%";
    els.totalReadable.textContent = formatReadableCount(state.totalCount);
    els.totalExact.textContent = formatIndian(state.totalCount) + " Naam Jap";
    els.todayCount.textContent = formatIndian(state.todayCount);
    els.currentDateText.textContent = formatDate(state.currentDate);
    els.dailyProgressBar.style.width = dailyPercent + "%";
    els.dailyProgressText.textContent = formatPercent(dailyPercent) + " of daily goal";
    els.quoteText.textContent = quotes[state.quoteIndex] || quotes[0];

    els.cardTotal.textContent = formatReadableCount(state.totalCount);
    els.cardRemaining.textContent = formatReadableCount(remaining);
    els.cardPhase.textContent = phase.name;
    els.cardMilestone.textContent = nextMilestone ? nextMilestone.label : "Complete";
    els.cardToday.textContent = formatIndian(state.todayCount);
    els.cardDailyGoal.textContent = formatIndian(state.dailyGoal);
    els.cardOverall.textContent = formatPercent(overallPercent);
    els.cardStreak.textContent = currentStreak + " days";
    els.cardBestDay.textContent = formatIndian(bestDay);
    els.cardUpdated.textContent = state.lastUpdated ? formatTime(state.lastUpdated) : "Never";

    els.phaseName.textContent = phase.name;
    els.phaseRange.textContent = phase.range;
    els.phasePurpose.textContent = phase.purpose;
    els.phaseProgressBar.style.width = phasePercent + "%";
    els.phaseProgressText.textContent = formatPercent(phasePercent) + " of this phase";
    els.nextMilestoneDetail.textContent = nextMilestone ? nextMilestone.label + " / " + formatIndian(nextMilestone.value) : "8 Crore completed";

    els.dailyGoalInput.value = state.dailyGoal;
    els.yesterdayCount.textContent = "Yesterday: " + formatIndian(getYesterdayCount());
    els.dailySummary.textContent = formatIndian(state.todayCount) + " Naam Jap today. Best streak: " + Math.max(state.bestStreak, currentStreak) + " days.";
    els.hapticsToggle.checked = state.hapticsEnabled;
    els.editTotalInput.value = state.totalCount;
    els.notificationButton.textContent = getNotificationButtonText();

    renderHistory();

    if (animateTotal) {
      els.totalReadable.classList.remove("bump");
      void els.totalReadable.offsetWidth;
      els.totalReadable.classList.add("bump");
    }
  }

  function renderHistory() {
    const records = getHistoryWithToday().sort((a, b) => b.date.localeCompare(a.date));
    els.historyList.innerHTML = "";
    if (records.length === 0) {
      const empty = document.createElement("p");
      empty.textContent = "No history yet. Start with one Naam Jap today.";
      els.historyList.appendChild(empty);
      return;
    }

    records.slice(0, 120).forEach((record) => {
      const item = document.createElement("div");
      item.className = "history-item";
      item.innerHTML = "<span>" + formatDate(record.date) + "</span><span>" + formatIndian(record.count) + " Naam Jap</span>";
      els.historyList.appendChild(item);
    });
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function getPhase(total) {
    return phases.find((phase) => total >= phase.start && total < phase.end) || phases[phases.length - 1];
  }

  function upsertHistory(date, count) {
    const safeCount = clampInteger(count, 0, TARGET_TOTAL);
    const existing = state.dailyHistory.find((item) => item.date === date);
    if (existing) {
      existing.count = safeCount;
    } else {
      state.dailyHistory.push({ date, count: safeCount });
    }
  }

  function getHistoryWithToday() {
    const history = state.dailyHistory.filter((item) => item && item.date && Number.isFinite(Number(item.count))).map((item) => ({
      date: item.date,
      count: clampInteger(item.count, 0, TARGET_TOTAL)
    }));
    const todayRecord = history.find((item) => item.date === state.currentDate);
    if (todayRecord) {
      todayRecord.count = state.todayCount;
    } else if (state.todayCount > 0) {
      history.push({ date: state.currentDate, count: state.todayCount });
    }
    return history;
  }

  function calculateCurrentStreak() {
    const byDate = new Map(getHistoryWithToday().map((item) => [item.date, item.count]));
    let streak = 0;
    let cursor = parseDateKey(todayKey());

    while (true) {
      const key = toDateKey(cursor);
      if ((byDate.get(key) || 0) <= 0) {
        break;
      }
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }

    return streak;
  }

  function getBestDayCount() {
    return getHistoryWithToday().reduce((best, item) => Math.max(best, item.count), 0);
  }

  function getYesterdayCount() {
    const date = parseDateKey(todayKey());
    date.setDate(date.getDate() - 1);
    const key = toDateKey(date);
    const record = getHistoryWithToday().find((item) => item.date === key);
    return record ? record.count : 0;
  }

  function showFeedback(message) {
    els.feedbackText.textContent = message;
    window.clearTimeout(showFeedback.timer);
    showFeedback.timer = window.setTimeout(() => {
      els.feedbackText.textContent = "";
    }, 3200);
  }

  function showToast(message) {
    els.toastMessage.textContent = message;
    els.toast.hidden = false;
  }

  function hideToast() {
    els.toast.hidden = true;
  }

  function showBrowserNotification(count) {
    if (!("Notification" in window) || Notification.permission !== "granted") {
      return;
    }
    new Notification("Naam Jap Progress", {
      body: "You completed " + formatIndian(count) + " Naam Jap. Keep going.",
      icon: "icon.svg"
    });
  }

  function showModal() {
    if (typeof els.celebrationModal.showModal === "function") {
      els.celebrationModal.showModal();
    } else {
      alert(els.modalTitle.textContent + "\n\n" + els.modalMessage.textContent);
    }
  }

  function gentleFeedback() {
    if (navigator.vibrate) {
      navigator.vibrate(18);
    }

    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) {
        return;
      }
      const audio = new AudioContext();
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = 432;
      gain.gain.value = 0.025;
      oscillator.connect(gain);
      gain.connect(audio.destination);
      oscillator.start();
      oscillator.stop(audio.currentTime + 0.055);
    } catch (error) {
      // Audio feedback is optional and may be blocked by the browser.
    }
  }

  function getNotificationButtonText() {
    if (!("Notification" in window)) {
      return "Notifications Unavailable";
    }
    if (Notification.permission === "granted") {
      return "Notifications Enabled";
    }
    if (Notification.permission === "denied") {
      return "Notifications Denied";
    }
    return "Enable Notifications";
  }

  function isWholeNumber(value) {
    return /^\d+$/.test(String(value));
  }

  function clampInteger(value, min, max) {
    const number = Math.floor(Number(value));
    if (!Number.isFinite(number)) {
      return min;
    }
    return Math.min(max, Math.max(min, number));
  }

  function formatIndian(number) {
    return new Intl.NumberFormat("en-IN").format(Math.floor(Number(number) || 0));
  }

  function formatReadableCount(number) {
    const value = Math.floor(Number(number) || 0);
    if (value >= 10000000) {
      const crore = value / 10000000;
      return trimDecimal(crore) + " Crore";
    }
    if (value >= 100000) {
      const lakh = value / 100000;
      return trimDecimal(lakh) + " Lakh";
    }
    return formatIndian(value);
  }

  function trimDecimal(value) {
    return Number.isInteger(value) ? String(value) : value.toFixed(2).replace(/\.?0+$/, "");
  }

  function formatPercent(value) {
    if (value >= 100) {
      return "100%";
    }
    if (value <= 0) {
      return "0%";
    }
    return value.toFixed(2).replace(/\.?0+$/, "") + "%";
  }

  function todayKey() {
    return toDateKey(new Date());
  }

  function toDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return year + "-" + month + "-" + day;
  }

  function parseDateKey(key) {
    const parts = String(key).split("-").map(Number);
    return new Date(parts[0], (parts[1] || 1) - 1, parts[2] || 1);
  }

  function formatDate(key) {
    return parseDateKey(key).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  }

  function formatTime(iso) {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) {
      return "Never";
    }
    return date.toLocaleTimeString("en-IN", {
      hour: "numeric",
      minute: "2-digit"
    });
  }
})();
