/**
 * TimeNest 2.5/8 — app shell for Matvey Severyanin principles
 * Goals · Resources · Time cubes · Monsters · Focus · Health + Senko
 */
(() => {
  const { load, save, uid, todayKey } = TimeNestStore;
  const C = NestCondition;
  const S25 = Nest25;
  const t = (key, vars) =>
    typeof NestI18n !== "undefined" && NestI18n.t ? NestI18n.t(key, vars) : key;

  let state = S25.migrate(load());
  if (!state.profile) {
    state.profile = {
      displayName: "",
      heightCm: null,
      sex: "",
      units: "metric",
      goals: { weightKg: null, sleepHours: 7.5, steps: null },
      notesBaseline: "",
    };
  }
  if (!state.conditionLogs) state.conditionLogs = {};
  if (!state.settings) state.settings = { dailyGoal: 3, sfwMode: true };
  if (typeof state.settings.sfwMode !== "boolean") state.settings.sfwMode = true;
  if (!state.stats) state.stats = { byDay: {}, streak: 0, lastGoalDate: null };

  let timer = {
    mode: "work",
    totalSec: 20 * 60,
    leftSec: 20 * 60,
    running: false,
    intervalId: null,
  };

  function persist() {
    save(state);
  }

  function $(id) {
    return document.getElementById(id);
  }

  function formatDateLabel(d = new Date()) {
    const locale = typeof NestI18n !== "undefined" && NestI18n.getLang() === "ru" ? "ru-RU" : undefined;
    return d.toLocaleDateString(locale, {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  }

  function secToClock(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function ensureDayStats(date = todayKey()) {
    if (!state.stats.byDay[date]) {
      state.stats.byDay[date] = {
        completedTaskIds: [],
        sessions: 0,
        focusMinutes: 0,
        goalMet: false,
      };
    }
    return state.stats.byDay[date];
  }

  function completedTodayCount() {
    const today = todayKey();
    // Only "mine" zone counts toward the daily goal (zone of responsibility)
    const fromDay = (state.dayTasks || []).filter(
      (x) => x.done && x.completedOn === today && (!x.zone || x.zone === "mine")
    ).length;
    return fromDay;
  }

  function recomputeStreak() {
    let streak = 0;
    const goal = state.settings.dailyGoal || 3;
    let cursor = new Date();
    const today = todayKey(cursor);
    const todayStats = ensureDayStats(today);
    const todayDone = completedTodayCount();
    todayStats.goalMet = todayDone >= goal;

    if (todayStats.goalMet) {
      streak = 1;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      cursor.setDate(cursor.getDate() - 1);
    }

    for (let i = 0; i < 400; i++) {
      const key = todayKey(cursor);
      const s = state.stats.byDay[key];
      if (s && s.goalMet) {
        streak += 1;
        cursor.setDate(cursor.getDate() - 1);
      } else break;
    }
    state.stats.streak = streak;
    if (todayStats.goalMet) state.stats.lastGoalDate = today;
  }

  function companionContext() {
    const today = todayKey();
    const open = (state.dayTasks || []).filter((x) => !x.done);
    const day = ensureDayStats();
    const doneToday = completedTodayCount();
    const goalTarget = state.settings.dailyGoal || 3;
    const pulse = computeDayPulse();
    return {
      overdueCount: 0,
      openCount: open.length,
      inboxCount: 0,
      highPriorityOpen: 0,
      q2Count: open.length,
      doneToday,
      goalTarget,
      goalMet: doneToday >= goalTarget,
      goalBehind: doneToday < goalTarget,
      blocksToday: (state.blocks || []).filter((b) => b.date === today || !b.date).length,
      sessionsToday: day.sessions || 0,
      timerRunning: timer.running,
      needsReview: isWeekReviewDue(),
      dayLooseMin: pulse.looseMin,
      dayElapsedMin: pulse.elapsedMin,
      dayRemainingMin: pulse.remainingMin,
      dayPctGone: pulse.pctGone,
    };
  }

  /** Wake–sleep window for “how much day is gone” (local clock only). */
  const DAY_WAKE_MIN = 7 * 60;
  const DAY_SLEEP_MIN = 23 * 60;

  function minutesFromMidnight(d = new Date()) {
    return d.getHours() * 60 + d.getMinutes();
  }

  function parseHmToMin(hm) {
    if (!hm || typeof hm !== "string" || !hm.includes(":")) return null;
    const [h, m] = hm.split(":").map(Number);
    if (!Number.isFinite(h) || !Number.isFinite(m)) return null;
    return h * 60 + m;
  }

  function formatDurationShort(totalMin) {
    const m = Math.max(0, Math.round(totalMin));
    const h = Math.floor(m / 60);
    const r = m % 60;
    if (h <= 0) return t("dayPulse.min", { m: r });
    if (r === 0) return t("dayPulse.hours", { h });
    return t("dayPulse.hoursMin", { h, m: r });
  }

  /**
   * Day clock: elapsed / remaining in wake window.
   * “Loose” ≈ time that already passed but was not covered by schedule slots
   * (focus minutes shown separately — we don’t spy on the screen).
   */
  function computeDayPulse(now = new Date()) {
    const wake = DAY_WAKE_MIN;
    const sleep = DAY_SLEEP_MIN;
    const total = Math.max(1, sleep - wake);
    let nowM = minutesFromMidnight(now);
    // night after sleep → day fully elapsed; before wake → not started
    if (nowM < wake) nowM = wake;
    if (nowM > sleep) nowM = sleep;
    const elapsedMin = Math.max(0, nowM - wake);
    const remainingMin = Math.max(0, sleep - nowM);
    const pctGone = Math.min(100, Math.round((elapsedMin / total) * 100));

    let plannedPastMin = 0;
    todayBlocks().forEach((b) => {
      const s = parseHmToMin(b.start);
      const e = parseHmToMin(b.end);
      if (s == null || e == null || e <= s) return;
      const a = Math.max(s, wake);
      const c = Math.min(e, nowM);
      if (c > a) plannedPastMin += c - a;
    });

    const day = ensureDayStats();
    const focusMin = day.focusMinutes || 0;
    // Unstructured: elapsed minus schedule coverage (capped)
    const looseMin = Math.max(0, elapsedMin - plannedPastMin);

    return {
      wake,
      sleep,
      totalMin: total,
      elapsedMin,
      remainingMin,
      pctGone,
      plannedPastMin,
      focusMin,
      looseMin,
      now: now,
    };
  }

  let lastDayPulseSenkoAt = 0;

  function senkoLineForPulse(pulse, opts = {}) {
    const done = completedTodayCount();
    const target = state.settings.dailyGoal || 3;
    const gone = formatDurationShort(pulse.elapsedMin);
    const left = formatDurationShort(pulse.remainingMin);
    const loose = formatDurationShort(pulse.looseMin);
    const planned = formatDurationShort(pulse.plannedPastMin);
    const focus = formatDurationShort(pulse.focusMin);

    if (pulse.elapsedMin < 45) {
      return { text: t("dayPulse.senko.fresh", { left }), mood: "care" };
    }
    if (pulse.pctGone >= 85) {
      return {
        text: t("dayPulse.senko.late", { gone, left, done, target }),
        mood: done >= target ? "proud" : "worry",
      };
    }
    if (pulse.looseMin >= 120 && pulse.plannedPastMin < pulse.elapsedMin * 0.25) {
      return {
        text: t("dayPulse.senko.loose", { gone, loose, left }),
        mood: "nag",
      };
    }
    if (pulse.focusMin >= 40 || pulse.plannedPastMin >= 60) {
      return {
        text: t("dayPulse.senko.solid", { gone, planned, focus, left }),
        mood: "encourage",
      };
    }
    if (opts.idle && pulse.looseMin >= 60) {
      return {
        text: t("dayPulse.senko.nudge", { loose, left }),
        mood: "pout",
      };
    }
    return {
      text: t("dayPulse.senko.mid", { gone, left, done, target }),
      mood: done >= target ? "care" : "idle",
    };
  }

  function speakDayPulse(opts = {}) {
    const pulse = computeDayPulse();
    const line = senkoLineForPulse(pulse, opts);
    if (typeof Senko !== "undefined") {
      if (typeof Senko.speak === "function") Senko.speak(line.text, line.mood);
      else if ($("companionLine")) $("companionLine").textContent = line.text;
    }
    lastDayPulseSenkoAt = Date.now();
    return line;
  }

  function fillDayPulseDom(suffix) {
    const pulse = computeDayPulse();
    const clock = $(`dayPulseClock${suffix}`);
    const fill = $(`dayPulseFill${suffix}`);
    const gone = $(`dayPulseGone${suffix}`);
    const left = $(`dayPulseLeft${suffix}`);
    const loose = $(`dayPulseLoose${suffix}`);

    if (clock) {
      clock.textContent = t("dayPulse.window", {
        from: "07:00",
        to: "23:00",
        now: `${String(pulse.now.getHours()).padStart(2, "0")}:${String(pulse.now.getMinutes()).padStart(2, "0")}`,
      });
    }
    if (fill) {
      fill.style.width = `${pulse.pctGone}%`;
      fill.classList.toggle("is-mid", pulse.pctGone >= 40);
      fill.classList.toggle("is-late", pulse.pctGone >= 75);
    }
    if (gone) gone.textContent = t("dayPulse.gone", { t: formatDurationShort(pulse.elapsedMin), pct: pulse.pctGone });
    if (left) left.textContent = t("dayPulse.left", { t: formatDurationShort(pulse.remainingMin) });
    if (loose) {
      loose.textContent = t("dayPulse.loose", {
        t: formatDurationShort(pulse.looseMin),
        planned: formatDurationShort(pulse.plannedPastMin),
        focus: formatDurationShort(pulse.focusMin),
      });
    }
    return pulse;
  }

  function renderDayPulse() {
    fillDayPulseDom("Today");
    fillDayPulseDom("Day");
  }

  // ─── weekly review (rolling 7 days) ────────────────────────
  function weekDateKeys(end = new Date()) {
    const keys = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(end.getFullYear(), end.getMonth(), end.getDate() - i);
      keys.push(todayKey(d));
    }
    return keys;
  }

  function mineDoneOn(date) {
    return (state.dayTasks || []).filter(
      (x) => x.done && x.completedOn === date && (!x.zone || x.zone === "mine")
    ).length;
  }

  function shortDow(dateKey) {
    const [y, m, d] = dateKey.split("-").map(Number);
    const dt = new Date(y, m - 1, d);
    const locale = typeof NestI18n !== "undefined" && NestI18n.getLang() === "ru" ? "ru-RU" : "en-US";
    return dt.toLocaleDateString(locale, { weekday: "short" });
  }

  function formatWeekDayLabel(dateKey) {
    const [y, m, d] = dateKey.split("-").map(Number);
    const dt = new Date(y, m - 1, d);
    const locale = typeof NestI18n !== "undefined" && NestI18n.getLang() === "ru" ? "ru-RU" : "en-US";
    return dt.toLocaleDateString(locale, { day: "numeric", month: "short" });
  }

  function isWeekReviewDue() {
    const last = state.stats?.lastWeeklyReview;
    if (!last) return true;
    const keys = weekDateKeys();
    // due if last review is before the start of the current rolling window
    return last < keys[0];
  }

  function weekInsightKey(w) {
    if (w.goalsMetDays === 0 && w.tasksDone === 0 && w.focusMinutes === 0) return "week.insight.empty";
    if (w.focusMinutes >= 60 && w.goalsMetDays <= 2) return "week.insight.busy";
    if (w.goalsMetDays >= 5) return "week.insight.strong";
    if (w.goalsMetDays >= 3) return "week.insight.ok";
    return "week.insight.weak";
  }

  function computeWeekReview() {
    const keys = weekDateKeys();
    const goal = state.settings.dailyGoal || 3;
    const today = todayKey();
    const days = keys.map((k) => {
      const s = state.stats.byDay[k] || {};
      const done = mineDoneOn(k);
      // live recompute for today; for past prefer stored goalMet or reconstructed from tasks
      const goalMet =
        k === today ? done >= goal : !!(s.goalMet || done >= goal);
      return {
        date: k,
        dow: shortDow(k),
        done,
        goalMet,
        sessions: s.sessions || 0,
        focusMinutes: s.focusMinutes || 0,
        slices: (state.daySlices && state.daySlices[k] ? state.daySlices[k] : []).length,
      };
    });

    const goalsMetDays = days.filter((d) => d.goalMet).length;
    const tasksDone = days.reduce((a, d) => a + d.done, 0);
    const focusMinutes = days.reduce((a, d) => a + d.focusMinutes, 0);
    const sessions = days.reduce((a, d) => a + d.sessions, 0);
    const slices = days.reduce((a, d) => a + d.slices, 0);
    const people = (state.chronophagePeople || []).length;
    const tasksM = (state.chronophageTasks || []).length;
    const dead = (state.deadHorses || []).length;

    return {
      keys,
      days,
      goal,
      goalsMetDays,
      tasksDone,
      focusMinutes,
      sessions,
      slices,
      people,
      tasksM,
      dead,
      streak: state.stats.streak || 0,
      due: isWeekReviewDue(),
      lastReview: state.stats.lastWeeklyReview || null,
      insightKey: null, // filled after
    };
  }

  function renderWeekReview() {
    const w = computeWeekReview();
    w.insightKey = weekInsightKey(w);

    if ($("weekRangeLabel")) {
      $("weekRangeLabel").textContent = t("week.range", {
        from: formatWeekDayLabel(w.keys[0]),
        to: formatWeekDayLabel(w.keys[6]),
      });
    }
    if ($("weekDueBadge")) $("weekDueBadge").hidden = !w.due;
    if ($("weekGoalsMet")) $("weekGoalsMet").textContent = `${w.goalsMetDays}/7`;
    if ($("weekTasksDone")) $("weekTasksDone").textContent = String(w.tasksDone);
    if ($("weekFocusMin")) $("weekFocusMin").textContent = String(w.focusMinutes);
    if ($("weekStreak")) $("weekStreak").textContent = String(w.streak);

    if ($("weekExtraLine")) {
      $("weekExtraLine").textContent = [
        t("week.sessions", { n: w.sessions }),
        t("week.slices", { n: w.slices }),
        t("week.monsters", { people: w.people, tasks: w.tasksM, dead: w.dead }),
      ].join(" · ");
    }

    if ($("weekInsightLine")) {
      $("weekInsightLine").textContent = t(w.insightKey);
    }

    if ($("weekLastReviewed")) {
      if (w.lastReview) {
        $("weekLastReviewed").hidden = false;
        $("weekLastReviewed").textContent = t("week.lastOk", {
          date: formatWeekDayLabel(w.lastReview),
        });
      } else {
        $("weekLastReviewed").hidden = true;
      }
    }

    const bars = $("weekBars");
    if (bars) {
      const maxDone = Math.max(w.goal, ...w.days.map((d) => d.done), 1);
      bars.innerHTML = w.days
        .map((d) => {
          const h = Math.max(8, Math.round((d.done / maxDone) * 100));
          const cls = d.goalMet ? "is-met" : d.done > 0 ? "is-partial" : "is-empty";
          const title = t("week.dayTitle", {
            dow: d.dow,
            done: d.done,
            goal: d.goalMet ? t("week.goalMark") : "",
          });
          return `<div class="week-bar ${cls}" title="${escapeHtml(title)}" style="--h:${h}%">
            <span class="week-bar-fill"></span>
            <span class="week-bar-label">${escapeHtml(d.dow)}</span>
          </div>`;
        })
        .join("");
    }

    // Today pill
    const pill = $("todayWeekPill");
    if (pill) {
      pill.hidden = false;
      pill.classList.toggle("is-due", w.due);
      if ($("todayWeekPillVal")) {
        $("todayWeekPillVal").textContent = t("week.pillVal", {
          met: w.goalsMetDays,
          min: w.focusMinutes,
        });
      }
    }

    return w;
  }

  function markWeekReviewed() {
    state.stats.lastWeeklyReview = todayKey();
    persist();
    renderWeekReview();
    if ($("weekInsightLine")) $("weekInsightLine").textContent = t("week.insight.mark");
    if (typeof Senko !== "undefined") Senko.say("encourage", "proud");
  }

  function markDayTaskDone(task) {
    const day = ensureDayStats();
    if (!day.completedTaskIds.includes(task.id)) day.completedTaskIds.push(task.id);
    const afterNag = typeof Senko !== "undefined" && Senko.wasNagging ? Senko.wasNagging() : false;
    task.done = true;
    task.completedOn = todayKey();
    const before = day.goalMet;
    const streakBefore = state.stats.streak || 0;
    recomputeStreak();
    const goalJustMet = !before && day.goalMet;
    const streakUp = (state.stats.streak || 0) > streakBefore;
    if (day.goalMet) day.spicyUnlocked = true;
    persist();
    if (typeof Senko !== "undefined" && Senko.onTaskDone) {
      Senko.onTaskDone({ goalJustMet, streakUp, wasOverdue: false, afterNag });
    }
    syncSenkoUnlock();
  }

  function unmarkDayTask(task) {
    task.done = false;
    task.completedOn = null;
    const day = ensureDayStats();
    day.completedTaskIds = (day.completedTaskIds || []).filter((id) => id !== task.id);
    recomputeStreak();
    if (typeof Senko !== "undefined") Senko.say("taskUndo", "pout");
  }

  function syncSenkoUnlock() {
    if (typeof Senko === "undefined" || !Senko.setSpicyUnlocked) return;
    const day = ensureDayStats();
    const unlocked = !!(day.goalMet || day.spicyUnlocked);
    if (day.goalMet) day.spicyUnlocked = true;
    Senko.setSpicyUnlocked(unlocked);
  }

  function isImperial() {
    return state.profile?.units === "imperial";
  }

  // ─── render: goals ─────────────────────────────────────────
  function renderLifeGoals() {
    const list = $("lifeGoalList");
    if (!list) return;
    const items = state.lifeGoals || [];
    list.innerHTML = "";
    if ($("lifeGoalCount")) $("lifeGoalCount").textContent = String(items.length);

    if (!items.length) {
      const p = document.createElement("p");
      p.className = "empty muted";
      p.textContent = t("goals.emptyLife");
      list.appendChild(p);
      return;
    }

    items.forEach((g) => {
      const li = document.createElement("li");
      li.className = `task-item${g.done ? " is-done" : ""}`;
      li.innerHTML = `
        <label class="task-check">
          <input type="checkbox" ${g.done ? "checked" : ""} data-id="${escapeHtml(g.id)}" />
          <span class="task-title">${escapeHtml(g.text)}</span>
        </label>
        <button type="button" class="btn ghost btn-sm task-del" data-id="${escapeHtml(g.id)}" title="${escapeHtml(t("goals.delete"))}">×</button>
      `;
      li.querySelector("input")?.addEventListener("change", (e) => {
        g.done = e.target.checked;
        persist();
        renderLifeGoals();
        if (g.done && typeof Senko !== "undefined") Senko.say("taskDone", "celebrate");
      });
      li.querySelector(".task-del")?.addEventListener("click", () => {
        state.lifeGoals = state.lifeGoals.filter((x) => x.id !== g.id);
        persist();
        renderLifeGoals();
      });
      list.appendChild(li);
    });
  }

  function renderYearGoalsForm() {
    const yg = state.yearGoals || ["", "", ""];
    const yd = state.yearDesire || [5, 5, 5];
    for (let i = 0; i < 3; i++) {
      const el = $(`yearGoal${i}`);
      if (el && document.activeElement !== el) el.value = yg[i] || "";
      const des = $(`yearDesire${i}`);
      const lab = $(`yearDesLab${i}`);
      if (des && document.activeElement !== des) {
        des.value = String(yd[i] ?? 5);
        if (lab) lab.textContent = String(yd[i] ?? 5);
      }
    }
  }

  function renderAssertation() {
    const lang = typeof NestI18n !== "undefined" ? NestI18n.getLang() : "ru";
    const today = todayKey();
    const a = S25.assertationForDate(today, state.assertationPin);
    const line = S25.assertationLabel(a, lang);
    if ($("assertLine")) $("assertLine").textContent = line;
    if ($("todayAssertLine")) $("todayAssertLine").textContent = line;
  }

  function nextHourRange(minutes) {
    const now = new Date();
    const start = new Date(now.getTime());
    // round up to next 5 min
    const m = start.getMinutes();
    const add = m % 5 === 0 ? 0 : 5 - (m % 5);
    start.setMinutes(m + add, 0, 0);
    const end = new Date(start.getTime() + minutes * 60 * 1000);
    const fmt = (d) =>
      `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
    return { start: fmt(start), end: fmt(end), title: t("today.blockDefaultTitle") };
  }

  function renderToday() {
    if (!$("panel-today")) return;
    renderAssertation();
    renderDayPulse();
    if ($("todayDateLine")) $("todayDateLine").textContent = formatDateLabel();

    const done = completedTodayCount();
    const target = state.settings.dailyGoal || 3;
    if ($("todayGoalMini")) {
      $("todayGoalMini").textContent = t("today.goalMini", { done, target });
    }

    // Mine open tasks (max 5 show, prefer 3 incomplete)
    const list = $("todayMineList");
    const empty = $("todayMineEmpty");
    if (list) {
      const open = (state.dayTasks || []).filter(
        (x) => !x.done && (!x.zone || x.zone === "mine")
      );
      const doneToday = (state.dayTasks || []).filter(
        (x) => x.done && x.completedOn === todayKey() && (!x.zone || x.zone === "mine")
      );
      const show = [...open.slice(0, 5), ...doneToday.slice(0, 2)];
      list.innerHTML = "";
      show.forEach((task) => {
        const li = document.createElement("li");
        li.className = `task-item${task.done ? " is-done" : ""}`;
        li.innerHTML = `
          <label class="task-check">
            <input type="checkbox" ${task.done ? "checked" : ""} />
            <span class="task-title">${escapeHtml(task.text)}</span>
          </label>
        `;
        li.querySelector("input")?.addEventListener("change", (e) => {
          if (e.target.checked) markDayTaskDone(task);
          else unmarkDayTask(task);
          persist();
          renderAll();
        });
        list.appendChild(li);
      });
      if (empty) empty.hidden = open.length > 0 || doneToday.length > 0;
    }

    // Next / today's blocks
    const blocks = todayBlocks()
      .slice()
      .sort((a, b) => (a.start || "").localeCompare(b.start || ""));
    const preview = $("todayBlockPreview");
    if (preview) {
      if (!blocks.length) {
        preview.textContent = t("today.blockNone");
        preview.classList.add("is-empty");
      } else {
        preview.classList.remove("is-empty");
        preview.innerHTML = blocks
          .slice(0, 3)
          .map(
            (b) =>
              `<div class="today-block-line"><strong>${escapeHtml(b.start)}–${escapeHtml(b.end)}</strong> ${escapeHtml(b.title)}</div>`
          )
          .join("");
      }
    }
  }

  function renderHappiness() {
    const h = state.happiness || {};
    if ($("hapHelp")) $("hapHelp").checked = !!h.helpPeople;
    if ($("hapLove")) $("hapLove").checked = !!h.loveWork;
    if ($("hapMoney")) $("hapMoney").checked = !!h.decentMoney;
    const n = S25.happinessScore(h);
    if ($("happyScore")) $("happyScore").textContent = t("goals.happyScore", { n });
  }

  // ─── render: day ───────────────────────────────────────────
  function todayBlocks() {
    const today = todayKey();
    return (state.blocks || []).filter((b) => !b.date || b.date === today);
  }

  function zoneLabel(zone) {
    if (zone === "others") return t("day.zoneOthers");
    if (zone === "universe") return t("day.zoneUniverse");
    return t("day.zoneMine");
  }

  function renderDayTasks() {
    const list = $("dayTaskList");
    const empty = $("dayTaskEmpty");
    if (!list) return;
    const open = (state.dayTasks || []).filter((x) => !x.done);
    const doneToday = (state.dayTasks || []).filter(
      (x) => x.done && x.completedOn === todayKey()
    );
    // Prefer "mine" first
    const sortFn = (a, b) => {
      const za = a.zone === "mine" || !a.zone ? 0 : 1;
      const zb = b.zone === "mine" || !b.zone ? 0 : 1;
      return za - zb;
    };
    const show = [...open.sort(sortFn), ...doneToday];
    list.innerHTML = "";
    show.forEach((task) => {
      const li = document.createElement("li");
      const offZone = task.zone && task.zone !== "mine";
      li.className = `task-item${task.done ? " is-done" : ""}${offZone ? " is-offzone" : ""}`;
      const tags = [];
      if (task.zone && task.zone !== "mine") {
        tags.push(`<span class="task-tag zone">${escapeHtml(zoneLabel(task.zone))}</span>`);
      }
      li.innerHTML = `
        <label class="task-check">
          <input type="checkbox" ${task.done ? "checked" : ""} />
          <span class="task-title">${escapeHtml(task.text)}</span>
          ${tags.join("")}
        </label>
        <button type="button" class="btn ghost btn-sm task-del" title="${escapeHtml(t("goals.delete"))}">×</button>
      `;
      li.querySelector("input")?.addEventListener("change", (e) => {
        if (e.target.checked) markDayTaskDone(task);
        else unmarkDayTask(task);
        persist();
        renderAll();
      });
      li.querySelector(".task-del")?.addEventListener("click", () => {
        state.dayTasks = state.dayTasks.filter((x) => x.id !== task.id);
        const day = ensureDayStats();
        day.completedTaskIds = (day.completedTaskIds || []).filter((id) => id !== task.id);
        recomputeStreak();
        persist();
        renderAll();
      });
      list.appendChild(li);
    });
    if (empty) empty.hidden = show.length > 0;
  }

  function renderBlocks() {
    const list = $("planBlocks");
    const empty = $("planEmpty");
    if (!list) return;
    const blocks = todayBlocks().slice().sort((a, b) => (a.start || "").localeCompare(b.start || ""));
    list.innerHTML = "";
    blocks.forEach((b) => {
      const li = document.createElement("li");
      li.className = "block-item";
      li.innerHTML = `
        <div class="block-time">${escapeHtml(b.start || "")} – ${escapeHtml(b.end || "")}</div>
        <div class="block-title">${escapeHtml(b.title || "")}</div>
        <button type="button" class="btn ghost btn-sm">×</button>
      `;
      li.querySelector("button")?.addEventListener("click", () => {
        state.blocks = state.blocks.filter((x) => x.id !== b.id);
        persist();
        renderBlocks();
      });
      list.appendChild(li);
    });
    if (empty) empty.hidden = blocks.length > 0;
  }

  function renderSlices() {
    const list = $("sliceList");
    if (!list) return;
    const today = todayKey();
    const slices = (state.daySlices[today] || []).slice().sort((a, b) => (a.at || "").localeCompare(b.at || ""));
    list.innerHTML = "";
    slices.forEach((s, idx) => {
      const li = document.createElement("li");
      li.innerHTML = `
        <span class="audit-time">${escapeHtml(s.at || "")}</span>
        <span class="audit-text">${escapeHtml(s.text || "")}</span>
        <button type="button" class="btn ghost btn-sm">×</button>
      `;
      li.querySelector("button")?.addEventListener("click", () => {
        state.daySlices[today] = (state.daySlices[today] || []).filter((_, i) => i !== idx);
        persist();
        renderSlices();
      });
      list.appendChild(li);
    });
  }

  // ─── render: monsters ──────────────────────────────────────
  function renderMonsters() {
    const peopleList = $("monsterPeopleList");
    const taskList = $("monsterTaskList");
    const deadList = $("deadHorseList");

    if (peopleList) {
      peopleList.innerHTML = "";
      (state.chronophagePeople || []).forEach((p) => {
        const li = document.createElement("li");
        li.className = "task-item";
        li.innerHTML = `
          <span class="task-title">${escapeHtml(p.name)}</span>
          <button type="button" class="btn ghost btn-sm">×</button>
        `;
        li.querySelector("button")?.addEventListener("click", () => {
          state.chronophagePeople = state.chronophagePeople.filter((x) => x.id !== p.id);
          persist();
          renderMonsters();
        });
        peopleList.appendChild(li);
      });
    }

    if (taskList) {
      taskList.innerHTML = "";
      (state.chronophageTasks || []).forEach((p) => {
        const li = document.createElement("li");
        li.className = "task-item";
        li.innerHTML = `
          <span class="task-title">${escapeHtml(p.text)}</span>
          <button type="button" class="btn ghost btn-sm">×</button>
        `;
        li.querySelector("button")?.addEventListener("click", () => {
          state.chronophageTasks = state.chronophageTasks.filter((x) => x.id !== p.id);
          persist();
          renderMonsters();
        });
        taskList.appendChild(li);
      });
    }

    if (deadList) {
      deadList.innerHTML = "";
      (state.deadHorses || []).forEach((p) => {
        const li = document.createElement("li");
        li.className = "task-item is-dead";
        li.innerHTML = `
          <span class="task-title">${escapeHtml(p.text)}</span>
          <button type="button" class="btn ghost btn-sm">×</button>
        `;
        li.querySelector("button")?.addEventListener("click", () => {
          state.deadHorses = state.deadHorses.filter((x) => x.id !== p.id);
          persist();
          renderMonsters();
        });
        deadList.appendChild(li);
      });
    }
  }

  // ─── render: resources ─────────────────────────────────────
  function renderResources() {
    const grid = $("resourceScores");
    const focusSel = $("resourceFocus");
    const scores = state.resources?.scores || { time: 5, energy: 5, money: 5, status: 5 };
    const focus = state.resources?.focus || "time";

    if (grid && !grid.dataset.built) {
      grid.dataset.built = "1";
      grid.innerHTML = S25.RESOURCES.map(
        (key) => `
        <label class="field scale-field res-score-field">
          <span data-res-label="${key}">${escapeHtml(t("res." + key))}</span>
          <em id="resVal_${key}">${scores[key] ?? 5}</em>
          <input type="range" id="resScore_${key}" min="1" max="10" value="${scores[key] ?? 5}" data-res="${key}" />
        </label>`
      ).join("");
      S25.RESOURCES.forEach((key) => {
        const input = $(`resScore_${key}`);
        const lab = $(`resVal_${key}`);
        input?.addEventListener("input", () => {
          if (lab) lab.textContent = input.value;
        });
      });
    } else if (grid) {
      S25.RESOURCES.forEach((key) => {
        const input = $(`resScore_${key}`);
        const lab = $(`resVal_${key}`);
        const span = grid.querySelector(`[data-res-label="${key}"]`);
        if (span) span.textContent = t("res." + key);
        if (input && document.activeElement !== input) {
          input.value = scores[key] ?? 5;
          if (lab) lab.textContent = String(scores[key] ?? 5);
        }
      });
    }

    if (focusSel) {
      const cur = focusSel.value || focus;
      focusSel.innerHTML = S25.RESOURCES.map(
        (key) => `<option value="${key}">${escapeHtml(t("res." + key))}</option>`
      ).join("");
      focusSel.value = S25.RESOURCES.includes(cur) ? cur : focus;
    }
  }

  function saveResourcesFromForm() {
    if (!state.resources) state.resources = S25.defaultStateExtras().resources;
    S25.RESOURCES.forEach((key) => {
      const input = $(`resScore_${key}`);
      if (input) state.resources.scores[key] = Number(input.value) || 5;
    });
    if ($("resourceFocus")) state.resources.focus = $("resourceFocus").value || "time";
    persist();
    if (typeof Senko !== "undefined") Senko.say("spoil", "care");
    if ($("companionLine")) $("companionLine").textContent = t("res.saved");
  }

  // ─── render: goal bar ──────────────────────────────────────
  function renderGoal() {
    const done = completedTodayCount();
    const target = state.settings.dailyGoal || 3;
    const pct = Math.min(100, Math.round((done / Math.max(1, target)) * 100));
    if ($("goalText")) $("goalText").textContent = t("goal.count", { done, target });
    if ($("goalChipText")) $("goalChipText").textContent = `${done}/${target}`;
    if ($("goalChip")) {
      $("goalChip").classList.toggle("is-met", done >= target);
      $("goalChip").title = t("goal.count", { done, target });
    }
    const nameEl = document.querySelector(".companion-name");
    if (nameEl) nameEl.textContent = t("companion.name");
    if ($("goalFill")) $("goalFill").style.width = `${pct}%`;
    if ($("goalProgress")) $("goalProgress").setAttribute("aria-valuenow", String(pct));
    if ($("goalTarget") && document.activeElement !== $("goalTarget")) {
      $("goalTarget").value = target;
    }
    if ($("streakCount")) $("streakCount").textContent = String(state.stats.streak || 0);

    const day = ensureDayStats();
    if ($("statSessions")) $("statSessions").textContent = String(day.sessions || 0);
    if ($("statMinutes")) $("statMinutes").textContent = String(day.focusMinutes || 0);

    if ($("insightLine")) {
      const lang = typeof NestI18n !== "undefined" ? NestI18n.getLang() : "ru";
      if (typeof NestWisdom25 !== "undefined") {
        $("insightLine").textContent = NestWisdom25.insightForMinute(lang);
      } else {
        const i = Math.floor(Date.now() / 60000) % 7;
        $("insightLine").textContent = t(`insight.${i}`);
      }
    }
    if ($("todayLabel")) {
      $("todayLabel").textContent = `2.5/8 · ${formatDateLabel()}`;
    }
    renderAssertation();
  }

  function setFocusImmersive(on) {
    document.body.classList.toggle("focus-immersive", !!on);
  }

  function closeMore() {
    if ($("moreDrawer")) $("moreDrawer").hidden = true;
    if ($("moreMenuBtn")) $("moreMenuBtn").setAttribute("aria-expanded", "false");
  }

  function openOutfitDrawer() {
    const dlg = $("outfitDialog") || $("outfitDrawer");
    if (!dlg) return;
    if ($("outfitDrawerLabel") && $("outfitLabel")) {
      $("outfitDrawerLabel").textContent = $("outfitLabel").textContent || "";
    }
    if (typeof NestI18n !== "undefined") NestI18n.applyDom();
    if (dlg.showModal) dlg.showModal();
    else dlg.hidden = false;
  }

  function closeOutfitDrawer() {
    const dlg = $("outfitDrawer");
    if (!dlg) return;
    if (dlg.close) dlg.close();
    else dlg.hidden = true;
  }

  // ─── timer ─────────────────────────────────────────────────
  function setTimerMode(mode, minutes) {
    timer.mode = mode;
    timer.totalSec = minutes * 60;
    timer.leftSec = timer.totalSec;
    stopTimer(false);
    updateTimerUI();
    document.querySelectorAll(".timer-presets .chip").forEach((chip) => {
      chip.classList.toggle(
        "active",
        chip.dataset.mode === mode && Number(chip.dataset.min) === minutes
      );
    });
    const labels = {
      work: minutes >= 50 ? t("focus.workLong") : t("focus.workShort"),
      short: t("focus.break"),
      long: t("focus.break"),
    };
    if ($("focusModeLabel")) {
      $("focusModeLabel").textContent = labels[mode] || t("focus.title");
    }
  }

  function updateTimerUI() {
    if ($("timerDisplay")) $("timerDisplay").textContent = secToClock(timer.leftSec);
    const ring = $("ringFg");
    if (ring) {
      const circumference = 2 * Math.PI * 52;
      const progress = timer.totalSec === 0 ? 0 : 1 - timer.leftSec / timer.totalSec;
      ring.style.strokeDasharray = String(circumference);
      ring.style.strokeDashoffset = String(circumference * progress);
    }
    if ($("timerStart")) $("timerStart").disabled = timer.running;
    if ($("timerPause")) $("timerPause").disabled = !timer.running;
  }

  function stopTimer(resetLeft) {
    if (timer.intervalId) {
      clearInterval(timer.intervalId);
      timer.intervalId = null;
    }
    timer.running = false;
    if (resetLeft) timer.leftSec = timer.totalSec;
    updateTimerUI();
  }

  function onTimerComplete() {
    stopTimer(false);
    timer.leftSec = 0;
    updateTimerUI();
    setFocusImmersive(false);
    if (timer.mode === "work") {
      const day = ensureDayStats();
      day.sessions += 1;
      day.focusMinutes += Math.round(timer.totalSec / 60);
      persist();
      if (typeof Senko !== "undefined") Senko.say("focusDone", "proud");
    } else if (typeof Senko !== "undefined") {
      Senko.say("breakDone", "encourage");
    }
    try {
      if (Notification.permission === "granted") {
        new Notification("TimeNest", {
          body: timer.mode === "work" ? t("notify.focusDone") : t("notify.breakDone"),
        });
      }
    } catch {
      /* ignore */
    }
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = 660;
      g.gain.value = 0.04;
      o.connect(g);
      g.connect(ctx.destination);
      o.start();
      setTimeout(() => {
        o.frequency.value = 880;
      }, 120);
      setTimeout(() => {
        o.stop();
        ctx.close();
      }, 320);
    } catch {
      /* ignore */
    }
    renderGoal();
  }

  function startTimer() {
    if (timer.running) return;
    if (timer.leftSec <= 0) timer.leftSec = timer.totalSec;
    timer.running = true;
    updateTimerUI();
    const focusOpen = $("panel-focus") && !$("panel-focus").hidden;
    if (focusOpen) setFocusImmersive(true);
    if (typeof Senko !== "undefined") {
      if (timer.mode === "work") Senko.say("focusStart", "encourage");
      else Senko.say("breakStart", "care");
    }
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission().catch(() => {});
    }
    timer.intervalId = setInterval(() => {
      timer.leftSec -= 1;
      if (timer.leftSec <= 0) onTimerComplete();
      else updateTimerUI();
    }, 1000);
  }

  // ─── condition (health) ────────────────────────────────────
  function bindRangeLabel(inputId, labelId) {
    const input = $(inputId);
    const label = $(labelId);
    if (!input || !label) return;
    const sync = () => {
      label.textContent = input.value;
    };
    input.addEventListener("input", sync);
    sync();
  }

  function fillProfileForm() {
    const p = state.profile || {};
    if ($("profName")) $("profName").value = p.displayName || "";
    if ($("profUnits")) $("profUnits").value = p.units || "metric";
    if ($("profHeightCm")) $("profHeightCm").value = p.heightCm ?? "";
    if ($("profSleepGoal")) $("profSleepGoal").value = p.goals?.sleepHours ?? 7.5;
    if ($("profBaseline")) $("profBaseline").value = p.notesBaseline || "";
  }

  function latestWeightKg() {
    const rows = C.series(state, 90);
    for (const r of rows) {
      if (r.log?.weightKg != null) return r.log.weightKg;
    }
    return null;
  }

  function updateBmiLine() {
    const h = state.profile?.heightCm;
    const w = latestWeightKg();
    const b = C.bmi(w, h);
    if ($("profileBmiLine")) {
      if (b == null) {
        $("profileBmiLine").textContent = t("health.bmiEmpty");
      } else {
        const labelKey =
          b < 18.5 ? "bmi.under" : b < 25 ? "bmi.ok" : b < 30 ? "bmi.over" : "bmi.high";
        $("profileBmiLine").textContent = t("health.bmiLine", { b, label: t(labelKey) });
      }
    }
  }

  function fillConditionForm(date) {
    const d = date || $("condLogDate")?.value || todayKey();
    if ($("condLogDate") && !$("condLogDate").value) $("condLogDate").value = todayKey();
    const log = C.getLog(state, d) || C.emptyLog(d);
    const imp = isImperial();
    if ($("condWeight")) {
      $("condWeight").value =
        log.weightKg != null ? (imp ? C.kgToLb(log.weightKg) : log.weightKg) : "";
    }
    if ($("condSleep")) $("condSleep").value = log.sleepHours ?? "";
    const setR = (id, v, fallback = 3) => {
      if ($(id)) $(id).value = v != null ? v : fallback;
    };
    setR("condEnergy", log.energy);
    setR("condMood", log.mood);
    setR("condStress", log.stress);
    setR("condFocus", log.focus);
    ["Energy", "Mood", "Stress", "Focus"].forEach((name) => {
      const input = $(`cond${name}`);
      const lab = $(`v${name}`);
      if (input && lab) lab.textContent = input.value;
    });
    if ($("condThoughts")) $("condThoughts").value = log.thoughtNotes || "";
  }

  function flagLabel(flag) {
    const key = `health.flag.${flag}`;
    const s = t(key);
    return s === key ? flag : s;
  }

  function setScorePill(scoreId, gradeId, barId, score, grade) {
    if ($(scoreId)) $(scoreId).textContent = score != null ? String(score) : "—";
    if ($(gradeId)) $(gradeId).textContent = grade ? grade : "";
    if ($(barId)) {
      const pct = score != null ? Math.max(0, Math.min(100, score)) : 0;
      $(barId).style.width = `${pct}%`;
      $(barId).dataset.tier =
        score == null ? "none" : score >= 70 ? "good" : score >= 45 ? "mid" : "bad";
    }
  }

  /** Last suggested action from health roast → Day */
  let lastHealthCta = null;

  function healthCtaForPrimary(primary) {
    const map = {
      empty: { taskKey: "health.cta.task.empty", focus: false, checkinOnly: true },
      wrecked: { taskKey: "health.cta.task.wrecked", focus: false },
      sleepLow: { taskKey: "health.cta.task.sleep", focus: false },
      sleepHigh: { taskKey: "health.cta.task.sleep", focus: false },
      stressHigh: { taskKey: "health.cta.task.stress", focus: false },
      moodLow: { taskKey: "health.cta.task.mood", focus: false },
      energyLow: { taskKey: "health.cta.task.energy", focus: false },
      focusLow: { taskKey: "health.cta.task.focus", focus: true },
      bmiHigh: { taskKey: "health.cta.task.move", focus: false },
      bmiSoft: { taskKey: "health.cta.task.move", focus: false },
      weightUp: { taskKey: "health.cta.task.move", focus: false },
      bodyRough: { taskKey: "health.cta.task.body", focus: false },
      mindRough: { taskKey: "health.cta.task.mind", focus: false },
      declining: { taskKey: "health.cta.task.decline", focus: false },
      solid: { taskKey: "health.cta.task.solid", focus: true },
      improving: { taskKey: "health.cta.task.solid", focus: true },
      sleepOk: { taskKey: "health.cta.task.solid", focus: true },
      bmiOk: { taskKey: "health.cta.task.neutral", focus: false },
      moodHigh: { taskKey: "health.cta.task.solid", focus: true },
      focusHigh: { taskKey: "health.cta.task.solid", focus: true },
      neutral: { taskKey: "health.cta.task.neutral", focus: false },
    };
    return map[primary] || map.neutral;
  }

  function renderHealthCta(analysis) {
    const box = $("healthCta");
    if (!box) return;
    if (!analysis) {
      box.hidden = true;
      lastHealthCta = null;
      return;
    }

    const spec = healthCtaForPrimary(analysis.primary || "empty");
    const text = t(spec.taskKey);
    lastHealthCta = {
      primary: analysis.primary || "empty",
      text,
      focus: !!spec.focus,
      checkinOnly: !!spec.checkinOnly,
    };

    box.hidden = false;
    if ($("healthCtaTask")) $("healthCtaTask").textContent = text;
    if ($("healthCtaFocus")) $("healthCtaFocus").hidden = !spec.focus;
    if ($("healthCtaAdd")) $("healthCtaAdd").hidden = !!spec.checkinOnly;
    if ($("healthCtaStatus")) {
      $("healthCtaStatus").hidden = true;
      $("healthCtaStatus").textContent = "";
    }
    // empty → nudge to check-in
    if (spec.checkinOnly && $("healthCtaStatus")) {
      $("healthCtaStatus").hidden = false;
      $("healthCtaStatus").textContent = t("health.cta.checkin");
    }
  }

  function addHealthCtaToDay() {
    if (!lastHealthCta || lastHealthCta.checkinOnly) {
      $("conditionForm")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    const text = (lastHealthCta.text || "").trim();
    if (!text) return;

    const openSame = (state.dayTasks || []).some(
      (x) => !x.done && (x.text || "").trim().toLowerCase() === text.toLowerCase()
    );
    if (openSame) {
      if ($("healthCtaStatus")) {
        $("healthCtaStatus").hidden = false;
        $("healthCtaStatus").textContent = t("health.cta.dup");
      }
      if ($("companionLine")) $("companionLine").textContent = t("health.cta.dup");
      return;
    }

    if (!Array.isArray(state.dayTasks)) state.dayTasks = [];
    state.dayTasks.unshift({
      id: uid("dt"),
      text,
      done: false,
      zone: "mine",
      goalId: null,
      createdAt: Date.now(),
      completedOn: null,
      fromHealth: lastHealthCta.primary,
    });
    persist();
    renderDayTasks();
    renderToday();
    renderGoal();

    if ($("healthCtaStatus")) {
      $("healthCtaStatus").hidden = false;
      $("healthCtaStatus").textContent = t("health.cta.added");
    }
    if ($("companionLine")) $("companionLine").textContent = t("health.cta.added");
    if (typeof Senko !== "undefined") Senko.say("taskAdd", "encourage");
  }

  function renderConditionAnalytics(analysis, { speak = false } = {}) {
    if (!analysis) return;
    setScorePill("condMindScore", "condMindGrade", "condMindBar", analysis.mind, analysis.mindGrade);
    setScorePill("condBodyScore", "condBodyGrade", "condBodyBar", analysis.body, analysis.bodyGrade);

    const weekEl = $("condWeekStats");
    if (weekEl) {
      const w = analysis.weekAvgs || {};
      const bits = [];
      if (analysis.daysLogged != null) {
        bits.push(`<span>${escapeHtml(t("health.daysLogged", { n: analysis.daysLogged }))}</span>`);
      }
      if (w.sleep != null) bits.push(`<span>${escapeHtml(t("health.avgSleep", { v: w.sleep }))}</span>`);
      if (w.mood != null) bits.push(`<span>${escapeHtml(t("health.avgMood", { v: w.mood }))}</span>`);
      if (w.stress != null) bits.push(`<span>${escapeHtml(t("health.avgStress", { v: w.stress }))}</span>`);
      if (w.score != null) bits.push(`<span>${escapeHtml(t("health.avgScore", { v: w.score }))}</span>`);
      if (analysis.bmi != null) bits.push(`<span>BMI ${analysis.bmi}</span>`);
      weekEl.innerHTML = bits.join("");
    }

    const flagsEl = $("condFlags");
    if (flagsEl) {
      const show = (analysis.flags || []).filter(
        (f) => !["sleepOk", "bmiOk", "moodHigh", "focusHigh"].includes(f) || analysis.severity === 0
      );
      // prefer problem flags; if solid day still show solid
      const preferred = show.filter((f) => f !== "empty");
      flagsEl.innerHTML = preferred
        .slice(0, 8)
        .map((f) => {
          const bad = [
            "sleepLow",
            "energyLow",
            "moodLow",
            "stressHigh",
            "focusLow",
            "weightUp",
            "bmiHigh",
            "bmiSoft",
            "declining",
            "wrecked",
            "mindRough",
            "bodyRough",
          ].includes(f);
          const good = ["solid", "improving", "sleepOk", "bmiOk"].includes(f);
          const cls = bad ? "bad" : good ? "good" : "mid";
          return `<li class="cond-flag ${cls}">${escapeHtml(flagLabel(f))}</li>`;
        })
        .join("");
    }

    if (speak && typeof Senko !== "undefined" && Senko.commentCondition) {
      const res = Senko.commentCondition(analysis);
      if ($("senkoRoastLine") && res?.text) $("senkoRoastLine").textContent = res.text;
    }
    renderHealthCta(analysis);
  }

  function speakCondition(force) {
    const analysis = C.analyze(state, todayKey());
    renderConditionAnalytics(analysis, { speak: true });
    return analysis;
  }

  function renderCondition(opts = {}) {
    if (!$("panel-condition")) return;
    fillProfileForm();
    const date = $("condLogDate")?.value || todayKey();
    if ($("condLogDate") && !$("condLogDate").dataset.bound) {
      $("condLogDate").value = todayKey();
    }
    fillConditionForm(date);

    const analysis = C.analyze(state, todayKey());
    const todayLog = analysis.log;
    const score = analysis.overall;
    if ($("condScore")) {
      $("condScore").textContent =
        score != null ? `${score}${analysis.grade ? " · " + analysis.grade : ""}` : "—";
    }
    if ($("condScoreDate")) $("condScoreDate").textContent = todayKey();

    const trends = analysis.trends || C.trendSummary(state, 14);
    const d = trends.score?.delta;
    const deltaEl = $("condTrendDelta");
    if (deltaEl) {
      if (d == null) {
        deltaEl.textContent = t("health.trendNeed");
        deltaEl.className = "cond-delta";
      } else if (d > 0) {
        deltaEl.textContent = t("health.trendUp", { d });
        deltaEl.className = "cond-delta up";
      } else if (d < 0) {
        deltaEl.textContent = t("health.trendDown", { d });
        deltaEl.className = "cond-delta down";
      } else {
        deltaEl.textContent = t("health.trendFlat");
        deltaEl.className = "cond-delta";
      }
    }
    if ($("condScoreBlurb")) {
      $("condScoreBlurb").textContent =
        score != null ? t("health.scoreBlurb") : t("health.scoreBlurbEmpty");
    }

    renderConditionAnalytics(analysis, { speak: false });

    const rows = C.series(state, 28);
    const grid = $("condSparkGrid");
    if (grid) {
      const sparks = [
        { field: "weightKg", labelKey: "health.spark.weight" },
        { field: "sleepHours", labelKey: "health.spark.sleep" },
        { field: "energy", labelKey: "health.spark.energy" },
        { field: "mood", labelKey: "health.spark.mood" },
        { field: "stress", labelKey: "health.spark.stress" },
        { field: "focus", labelKey: "health.spark.focus" },
      ];
      grid.innerHTML = sparks
        .map((s) => {
          const pts = C.sparklinePoints(rows, s.field);
          const trn = trends[s.field];
          const delta =
            trn?.delta == null ? "—" : trn.delta > 0 ? `+${trn.delta}` : String(trn.delta);
          const poly = pts
            ? `<svg viewBox="0 0 120 36" preserveAspectRatio="none"><polyline points="${pts}" /></svg>`
            : `<p class="muted tiny" style="margin:0.4rem 0 0">${escapeHtml(t("health.spark.need"))}</p>`;
          return `<div class="spark-card"><div class="spark-label"><span>${escapeHtml(t(s.labelKey))}</span><span>${delta}</span></div>${poly}</div>`;
        })
        .join("");
    }

    const body = $("condHistoryBody");
    const empty = $("condHistoryEmpty");
    if (body) {
      const hist = C.series(state, 28).filter((r) => r.log);
      body.innerHTML = "";
      hist.forEach((r) => {
        const L = r.log;
        const sc = C.conditionScore(L);
        const mind = C.mindScore(L);
        const wt =
          L.weightKg == null
            ? "—"
            : isImperial()
              ? `${C.kgToLb(L.weightKg)} lb`
              : `${L.weightKg} kg`;
        const note = (L.thoughtNotes || L.notes || "").replace(/\s+/g, " ").trim();
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>${r.date}</td>
          <td>${sc ?? "—"}</td>
          <td>${mind ?? "—"}</td>
          <td>${wt}</td>
          <td>${L.sleepHours ?? "—"}</td>
          <td>${L.energy ?? "—"}</td>
          <td>${L.mood ?? "—"}</td>
          <td>${L.stress ?? "—"}</td>
          <td>${L.focus ?? "—"}</td>
          <td class="note-cell" title="${escapeHtml(note)}">${escapeHtml(note.slice(0, 40))}</td>
        `;
        tr.addEventListener("click", () => {
          if ($("condLogDate")) $("condLogDate").value = r.date;
          fillConditionForm(r.date);
        });
        body.appendChild(tr);
      });
      if (empty) empty.hidden = hist.length > 0;
    }
    updateBmiLine();

    if (opts.speak) speakCondition(true);
  }

  // ─── tabs / all ────────────────────────────────────────────
  /** Monsters → Day, Resources → Goals, Guide → dialog */
  const TAB_ALIASES = {
    monsters: { tab: "day", scroll: "dayMonstersSection", senko: ["procrastinate", "nag"] },
    resources: { tab: "goals", scroll: "goalsResourcesSection", senko: ["encourage", "care"] },
  };

  function openGuideDialog() {
    closeMore();
    if (typeof NestI18n !== "undefined") NestI18n.applyDom();
    bindGuideBtns();
    const dlg = $("guideDialog");
    if (dlg?.showModal) dlg.showModal();
    else if (dlg) dlg.hidden = false;
    if (typeof Senko !== "undefined") Senko.say("foxSpirit", "care");
  }

  function closeGuideDialog() {
    const dlg = $("guideDialog");
    if (!dlg) return;
    if (dlg.close) dlg.close();
    else dlg.hidden = true;
  }

  function scrollToId(id) {
    if (!id) return;
    setTimeout(() => {
      $(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);
  }

  function switchTab(name) {
    if (!name || name === "more") return;
    closeMore();

    if (name === "guide") {
      openGuideDialog();
      return;
    }

    let scrollTo = null;
    let aliasSenko = null;
    const alias = TAB_ALIASES[name];
    if (alias) {
      scrollTo = alias.scroll;
      aliasSenko = alias.senko;
      name = alias.tab;
    }

    const primaryNames =
      typeof NestSkins !== "undefined"
        ? NestSkins.get(NestSkins.getId()).primaryTabs || ["today", "focus", "day"]
        : ["today", "focus", "day"];
    const isSecondary = !primaryNames.includes(name);

    document.querySelectorAll(".tab[data-tab]").forEach((tab) => {
      const on = tab.dataset.tab === name;
      tab.classList.toggle("active", on);
      tab.setAttribute("aria-selected", on ? "true" : "false");
    });
    if ($("moreMenuBtn")) {
      $("moreMenuBtn").classList.toggle("active", isSecondary);
    }
    document.querySelectorAll(".panel").forEach((panel) => {
      const on = panel.id === `panel-${name}`;
      panel.classList.toggle("active", on);
      panel.hidden = !on;
    });

    if (name !== "focus" || !timer.running) setFocusImmersive(false);
    if (name === "focus" && timer.running) setFocusImmersive(true);

    if (name === "today") {
      renderToday();
      renderWeekReview();
    }
    if (name === "day") {
      renderWeekReview();
      renderMonsters();
      renderDayPulse();
    }
    if (name === "goals") {
      renderResources();
    }

    if (scrollTo) scrollToId(scrollTo);

    if (typeof Senko === "undefined") return;
    if (aliasSenko) {
      Senko.say(aliasSenko[0], aliasSenko[1]);
      return;
    }
    if (name === "today") Senko.say("encourage", "encourage");
    if (name === "goals") Senko.say("plan", "encourage");
    if (name === "day") {
      Senko.say(isWeekReviewDue() ? "plan" : "idleSoft", isWeekReviewDue() ? "nag" : "idle");
    }
    if (name === "focus") Senko.say("focusStart", "encourage");
    if (name === "books") {
      if (typeof NestBooks !== "undefined") NestBooks.refresh();
      Senko.say("idleSoft", "care");
    }
    if (name === "condition") {
      renderCondition({ speak: true });
    }
  }

  function renderAll() {
    state = S25.migrate(state);
    recomputeStreak();
    renderLifeGoals();
    renderYearGoalsForm();
    renderHappiness();
    renderAssertation();
    renderToday();
    renderDayTasks();
    renderBlocks();
    renderSlices();
    renderMonsters();
    renderResources();
    renderCondition();
    renderGoal();
    renderWeekReview();
    renderDayPulse();
    updateTimerUI();
    syncSenkoUnlock();
  }

  // ─── feedback (same as old app) ────────────────────────────
  function bindFeedback() {
    if (typeof NestFeedback === "undefined") return;
    const dlg = $("feedbackDialog");
    const listDlg = $("feedbackListDialog");

    function updateFeedbackBadge() {
      const badge = $("feedbackBadge");
      if (!badge) return;
      const n = NestFeedback.openCount();
      badge.hidden = n === 0;
      badge.textContent = String(n);
    }

    function refreshFeedbackContext() {
      const el = $("fbContextPreview");
      if (!el) return;
      const c = NestFeedback.contextSnapshot();
      el.textContent = t("fb.ctx", {
        tab: c.tab || "—",
        lang: c.lang,
        theme: c.theme,
      });
    }

    function renderFeedbackList() {
      const list = $("feedbackList");
      const empty = $("feedbackListEmpty");
      if (!list) return;
      const items = NestFeedback.loadAll();
      list.innerHTML = "";
      items.forEach((item) => {
        const li = document.createElement("li");
        li.className = `fb-item${item.status === "fixed" ? " is-fixed" : ""}`;
        const when = (item.createdAt || "").slice(0, 16).replace("T", " ");
        const statusLabel =
          item.status === "fixed" ? t("fb.statusFixed") : t("fb.statusOpen");
        li.innerHTML = `
          <div class="fb-item-head">
            <span>${escapeHtml(item.kind)} · ${escapeHtml(statusLabel)}</span>
            <span>${escapeHtml(when)}</span>
          </div>
          ${item.where ? `<p class="muted tiny">${escapeHtml(item.where)}</p>` : ""}
          <p class="fb-item-wrong">${escapeHtml(item.wrong)}</p>
          ${item.better ? `<p class="fb-item-better">→ ${escapeHtml(item.better)}</p>` : ""}
          <div class="fb-item-actions">
            <button type="button" class="btn btn-sm fb-toggle">${escapeHtml(
              item.status === "fixed" ? t("fb.reopen") : t("fb.markFixed")
            )}</button>
            <button type="button" class="btn btn-sm ghost fb-del">${escapeHtml(t("fb.delete"))}</button>
          </div>
        `;
        li.querySelector(".fb-toggle")?.addEventListener("click", () => {
          NestFeedback.setStatus(item.id, item.status === "fixed" ? "open" : "fixed");
          renderFeedbackList();
          updateFeedbackBadge();
        });
        li.querySelector(".fb-del")?.addEventListener("click", () => {
          NestFeedback.remove(item.id);
          renderFeedbackList();
          updateFeedbackBadge();
        });
        list.appendChild(li);
      });
      if (empty) empty.hidden = items.length > 0;
    }

    $("feedbackOpenBtn")?.addEventListener("click", () => {
      refreshFeedbackContext();
      if (typeof NestI18n !== "undefined") NestI18n.applyDom();
      dlg?.showModal();
      $("fbWrong")?.focus();
    });
    $("fbCancel")?.addEventListener("click", () => dlg?.close());
    $("fbListClose")?.addEventListener("click", () => listDlg?.close());
    $("fbListBtn")?.addEventListener("click", () => {
      dlg?.close();
      renderFeedbackList();
      listDlg?.showModal();
    });
    $("feedbackForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const wrong = ($("fbWrong")?.value || "").trim();
      if (!wrong) return;
      NestFeedback.add({
        kind: $("fbKind")?.value || "text",
        where: $("fbWhere")?.value || "",
        wrong,
        better: $("fbBetter")?.value || "",
        note: $("fbNote")?.value || "",
      });
      if ($("fbWrong")) $("fbWrong").value = "";
      if ($("fbBetter")) $("fbBetter").value = "";
      if ($("fbNote")) $("fbNote").value = "";
      if ($("fbWhere")) $("fbWhere").value = "";
      updateFeedbackBadge();
      dlg?.close();
      if ($("companionLine")) $("companionLine").textContent = t("fb.saved");
    });
    $("fbExportBtn")?.addEventListener("click", () => {
      const json = NestFeedback.exportJson();
      const blob = new Blob([json], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `timenest-flags-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(a.href);
    });
    $("fbClearFixedBtn")?.addEventListener("click", () => {
      NestFeedback.clearResolved();
      renderFeedbackList();
      updateFeedbackBadge();
    });
    updateFeedbackBadge();
  }

  function bindGuideBtns() {
    // guide HTML is re-injected by i18n — rebind each time
    const goalsBtn = $("guideStartGoals");
    const dayBtn = $("guideStartDay");
    if (goalsBtn && !goalsBtn.dataset.bound) {
      goalsBtn.dataset.bound = "1";
      goalsBtn.addEventListener("click", () => {
        closeGuideDialog();
        switchTab("goals");
      });
    }
    if (dayBtn && !dayBtn.dataset.bound) {
      dayBtn.dataset.bound = "1";
      dayBtn.addEventListener("click", () => {
        closeGuideDialog();
        switchTab("day");
      });
    }
  }

  function setBackupStatus(msg, show = true) {
    const el = $("backupStatus");
    if (!el) return;
    el.hidden = !show;
    el.textContent = msg || "";
  }

  function bindBackup() {
    if (typeof NestBackup === "undefined") return;

    $("backupExportBtn")?.addEventListener("click", async () => {
      try {
        persist();
        const includeBooks = !!$("backupIncludeBooks")?.checked;
        setBackupStatus(t("backup.export") + "…");
        const r = await NestBackup.exportToDownload({
          includeBooks,
          onPersist: () => persist(),
        });
        const mb = (r.bytes / (1024 * 1024)).toFixed(r.bytes > 500000 ? 1 : 2);
        if (r.includeBooks) {
          setBackupStatus(t("backup.exportOk", { keys: r.keys, books: r.bookCount, mb }));
        } else {
          setBackupStatus(t("backup.exportLight", { keys: r.keys }));
        }
        if ($("companionLine")) $("companionLine").textContent = t("backup.exportOk", { keys: r.keys, books: r.bookCount, mb });
      } catch (err) {
        console.error(err);
        setBackupStatus(t("backup.fail", { err: String(err.message || err) }));
      }
    });

    $("backupImportBtn")?.addEventListener("click", () => {
      $("backupFileInput")?.click();
    });

    $("backupFileInput")?.addEventListener("change", async (e) => {
      const file = e.target?.files?.[0];
      e.target.value = "";
      if (!file) return;
      if (!confirm(t("backup.importConfirm"))) return;
      try {
        setBackupStatus(t("backup.importOk"));
        await NestBackup.importFromFile(file, { reload: true });
      } catch (err) {
        console.error(err);
        setBackupStatus(t("backup.fail", { err: String(err.message || err) }));
      }
    });
  }

  function bind() {
    document.querySelectorAll(".tab[data-tab]").forEach((tab) => {
      tab.addEventListener("click", () => {
        if (tab.id === "moreMenuBtn") return;
        switchTab(tab.dataset.tab);
      });
    });

    // More drawer
    $("moreMenuBtn")?.addEventListener("click", () => {
      const d = $("moreDrawer");
      if (!d) return;
      const willOpen = d.hidden;
      d.hidden = !willOpen;
      $("moreMenuBtn")?.setAttribute("aria-expanded", willOpen ? "true" : "false");
    });
    $("moreDrawerClose")?.addEventListener("click", () => closeMore());
    document.querySelectorAll("#moreGrid .more-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tab = btn.dataset.moreTab;
        if (tab) switchTab(tab);
      });
    });

    // Goal chip → expand settings
    $("goalChip")?.addEventListener("click", () => {
      const card = $("goalCard");
      if (!card) return;
      card.hidden = !card.hidden;
    });
    $("goalCardClose")?.addEventListener("click", () => {
      if ($("goalCard")) $("goalCard").hidden = true;
    });

    // Outfit drawer
    $("outfitOpenBtn")?.addEventListener("click", (e) => {
      e.preventDefault();
      openOutfitDrawer();
    });
    $("outfitOpenBtn2")?.addEventListener("click", (e) => {
      e.preventDefault();
      openOutfitDrawer();
    });
    $("outfitDrawerClose")?.addEventListener("click", () => closeOutfitDrawer());
    $("outfitDrawer")?.addEventListener("click", (e) => {
      if (e.target === $("outfitDrawer")) closeOutfitDrawer();
    });

    bindGuideBtns();
    bindFeedback();
    bindBackup();
    $("guideDialogClose")?.addEventListener("click", () => closeGuideDialog());
    $("guideDialog")?.addEventListener("click", (e) => {
      if (e.target === $("guideDialog")) closeGuideDialog();
    });

    window.__onLangChange = () => {
      if (typeof NestI18n !== "undefined") {
        NestI18n.snapshotSenkoEn();
        NestI18n.applyDom();
      }
      // guide HTML replaced — clear bound flags
      if ($("guideStartGoals")) delete $("guideStartGoals").dataset.bound;
      if ($("guideStartDay")) delete $("guideStartDay").dataset.bound;
      bindGuideBtns();
      // rebuild resource labels
      const grid = $("resourceScores");
      if (grid) delete grid.dataset.built;
      if (typeof NestSkins !== "undefined") {
        NestSkins.fillSelect($("skinSelect"));
        NestSkins.apply(NestSkins.getId(), { silent: true });
      }
      renderAll();
      if (typeof NestBooks !== "undefined") NestBooks.onLangChange();
      if (typeof Senko !== "undefined" && Senko.setSfwMode) {
        Senko.setSfwMode(state.settings.sfwMode !== false, { silent: true });
      }
      if (typeof Senko !== "undefined") Senko.say("foxSpirit", "care");
    };

    // Life goals
    $("lifeGoalForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const text = ($("lifeGoalInput")?.value || "").trim();
      if (!text) return;
      state.lifeGoals.unshift({
        id: uid("lg"),
        text,
        done: false,
        createdAt: Date.now(),
      });
      if ($("lifeGoalInput")) $("lifeGoalInput").value = "";
      persist();
      renderLifeGoals();
      if (typeof Senko !== "undefined") Senko.say("taskAdd", "encourage");
    });

    $("saveYearGoals")?.addEventListener("click", () => {
      state.yearGoals = [
        ($("yearGoal0")?.value || "").trim(),
        ($("yearGoal1")?.value || "").trim(),
        ($("yearGoal2")?.value || "").trim(),
      ];
      state.yearDesire = [0, 1, 2].map((i) => {
        const n = Number($(`yearDesire${i}`)?.value);
        return Number.isFinite(n) ? Math.max(0, Math.min(10, n)) : 5;
      });
      persist();
      if ($("companionLine")) $("companionLine").textContent = t("goals.yearSaved");
      if (typeof Senko !== "undefined") Senko.say("plan", "proud");
    });

    [0, 1, 2].forEach((i) => {
      $(`yearDesire${i}`)?.addEventListener("input", () => {
        const lab = $(`yearDesLab${i}`);
        const v = $(`yearDesire${i}`)?.value;
        if (lab) lab.textContent = v;
      });
    });

    function cycleAssertation() {
      const a = S25.assertationForDate(todayKey(), state.assertationPin);
      const cur = Math.max(
        0,
        S25.ASSERTATIONS.findIndex((x) => x.id === a.id)
      );
      state.assertationPin = (cur + 1) % S25.ASSERTATIONS.length;
      persist();
      renderAssertation();
    }
    $("assertNext")?.addEventListener("click", cycleAssertation);
    $("todayAssertNext")?.addEventListener("click", cycleAssertation);

    const onAskDayPulse = () => speakDayPulse({ force: true });
    $("dayPulseSenkoToday")?.addEventListener("click", onAskDayPulse);
    $("dayPulseSenkoDay")?.addEventListener("click", onAskDayPulse);

    // Today loop actions
    $("todayTaskForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const text = ($("todayTaskInput")?.value || "").trim();
      if (!text) return;
      if (!Array.isArray(state.dayTasks)) state.dayTasks = [];
      state.dayTasks.unshift({
        id: uid("dt"),
        text,
        done: false,
        zone: "mine",
        goalId: null,
        createdAt: Date.now(),
        completedOn: null,
      });
      if ($("todayTaskInput")) $("todayTaskInput").value = "";
      persist();
      renderAll();
      if (typeof Senko !== "undefined") Senko.say("taskAdd", "idle");
    });

    function addQuickBlock(mins) {
      const r = nextHourRange(mins);
      state.blocks.unshift({
        id: uid("blk"),
        title: r.title,
        start: r.start,
        end: r.end,
        date: todayKey(),
        createdAt: Date.now(),
      });
      persist();
      renderAll();
      if (typeof Senko !== "undefined") Senko.say("plan", "encourage");
    }
    $("todayBlock25")?.addEventListener("click", () => addQuickBlock(25));
    $("todayBlock50")?.addEventListener("click", () => addQuickBlock(50));
    $("todayGoDay")?.addEventListener("click", () => switchTab("day"));
    $("todayWeekPill")?.addEventListener("click", () => {
      switchTab("day");
      setTimeout(() => {
        $("weekReviewCard")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 60);
    });
    $("weekMarkReviewed")?.addEventListener("click", () => markWeekReviewed());
    $("weekGoMonsters")?.addEventListener("click", () => switchTab("monsters"));

    let todayFocusMin = 20;
    document.querySelectorAll("[data-today-min]").forEach((chip) => {
      chip.addEventListener("click", () => {
        todayFocusMin = Number(chip.dataset.todayMin) || 20;
        document.querySelectorAll("[data-today-min]").forEach((c) => {
          c.classList.toggle("active", c === chip);
        });
      });
    });
    $("todayStartFocus")?.addEventListener("click", () => {
      setTimerMode("work", todayFocusMin);
      switchTab("focus");
      startTimer();
    });

    const hapSync = () => {
      state.happiness = {
        helpPeople: !!$("hapHelp")?.checked,
        loveWork: !!$("hapLove")?.checked,
        decentMoney: !!$("hapMoney")?.checked,
      };
      persist();
      renderHappiness();
    };
    $("hapHelp")?.addEventListener("change", hapSync);
    $("hapLove")?.addEventListener("change", hapSync);
    $("hapMoney")?.addEventListener("change", hapSync);

    // Day tasks
    $("dayTaskForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const text = ($("dayTaskInput")?.value || "").trim();
      if (!text) return;
      const zone = $("dayTaskZone")?.value || "mine";
      if (!Array.isArray(state.dayTasks)) state.dayTasks = [];
      state.dayTasks.unshift({
        id: uid("dt"),
        text,
        done: false,
        zone: zone === "others" || zone === "universe" ? zone : "mine",
        goalId: null,
        createdAt: Date.now(),
        completedOn: null,
      });
      if ($("dayTaskInput")) $("dayTaskInput").value = "";
      if ($("dayTaskZone")) $("dayTaskZone").value = "mine";
      persist();
      renderDayTasks();
      renderToday();
      renderGoal();
      if (typeof Senko !== "undefined") Senko.say("taskAdd", "idle");
    });

    // Blocks
    $("blockForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const title = ($("blockTitle")?.value || "").trim();
      const start = $("blockStart")?.value;
      const end = $("blockEnd")?.value;
      if (!title || !start || !end) return;
      state.blocks.unshift({
        id: uid("blk"),
        title,
        start,
        end,
        date: todayKey(),
        createdAt: Date.now(),
      });
      if ($("blockTitle")) $("blockTitle").value = "";
      persist();
      renderBlocks();
      if (typeof Senko !== "undefined") Senko.say("plan", "encourage");
    });

    // Audit slices
    $("sliceForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const at = $("sliceTime")?.value;
      const text = ($("sliceText")?.value || "").trim();
      if (!at || !text) return;
      const today = todayKey();
      if (!state.daySlices[today]) state.daySlices[today] = [];
      state.daySlices[today].push({ at, text, id: uid("sl") });
      if ($("sliceText")) $("sliceText").value = "";
      persist();
      renderSlices();
    });

    // Monsters
    $("monsterPersonForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = ($("monsterPersonInput")?.value || "").trim();
      if (!name) return;
      state.chronophagePeople.unshift({ id: uid("mp"), name, note: "" });
      if ($("monsterPersonInput")) $("monsterPersonInput").value = "";
      persist();
      renderMonsters();
      if (typeof Senko !== "undefined") Senko.say("nag", "nag");
    });
    $("monsterTaskForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const text = ($("monsterTaskInput")?.value || "").trim();
      if (!text) return;
      state.chronophageTasks.unshift({ id: uid("mt"), text, note: "" });
      if ($("monsterTaskInput")) $("monsterTaskInput").value = "";
      persist();
      renderMonsters();
    });

    $("deadHorseForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const text = ($("deadHorseInput")?.value || "").trim();
      if (!text) return;
      if (!state.deadHorses) state.deadHorses = [];
      state.deadHorses.unshift({ id: uid("dh"), text, createdAt: Date.now() });
      if ($("deadHorseInput")) $("deadHorseInput").value = "";
      persist();
      renderMonsters();
      if (typeof Senko !== "undefined") Senko.say("procrastinate", "nag");
    });

    $("saveResources")?.addEventListener("click", saveResourcesFromForm);
    $("resourceFocus")?.addEventListener("change", () => {
      if (!state.resources) state.resources = S25.defaultStateExtras().resources;
      state.resources.focus = $("resourceFocus").value;
      persist();
    });

    // Daily goal target
    $("goalTarget")?.addEventListener("change", () => {
      const n = Math.max(1, Math.min(20, Number($("goalTarget").value) || 3));
      state.settings.dailyGoal = n;
      $("goalTarget").value = n;
      recomputeStreak();
      persist();
      renderGoal();
      syncSenkoUnlock();
    });

    // Timer
    $("timerStart")?.addEventListener("click", startTimer);
    $("timerPause")?.addEventListener("click", () => {
      stopTimer(false);
      setFocusImmersive(false);
    });
    $("timerReset")?.addEventListener("click", () => {
      stopTimer(true);
      setFocusImmersive(false);
    });
    document.querySelectorAll(".timer-presets .chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        setTimerMode(chip.dataset.mode || "work", Number(chip.dataset.min) || 20);
      });
    });

    // Health
    bindRangeLabel("condEnergy", "vEnergy");
    bindRangeLabel("condMood", "vMood");
    bindRangeLabel("condStress", "vStress");
    bindRangeLabel("condFocus", "vFocus");

    $("profileForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!state.profile) state.profile = {};
      state.profile.displayName = ($("profName")?.value || "").trim();
      state.profile.units = $("profUnits")?.value || "metric";
      const h = Number($("profHeightCm")?.value);
      state.profile.heightCm = h > 0 ? h : null;
      if (!state.profile.goals) state.profile.goals = {};
      state.profile.goals.sleepHours = Number($("profSleepGoal")?.value) || 7.5;
      state.profile.notesBaseline = $("profBaseline")?.value || "";
      persist();
      updateBmiLine();
      if (typeof Senko !== "undefined") Senko.say("spoil", "care");
    });

    $("conditionForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const date = $("condLogDate")?.value || todayKey();
      const imp = isImperial();
      let weightKg = null;
      const wv = $("condWeight")?.value;
      if (wv !== "" && wv != null) {
        weightKg = imp ? C.lbToKg(Number(wv)) : Number(wv);
      }
      C.upsertLog(state, date, {
        weightKg,
        sleepHours: $("condSleep")?.value !== "" ? Number($("condSleep").value) : null,
        energy: Number($("condEnergy")?.value) || 3,
        mood: Number($("condMood")?.value) || 3,
        stress: Number($("condStress")?.value) || 3,
        focus: Number($("condFocus")?.value) || 3,
        thoughtNotes: $("condThoughts")?.value || "",
      });
      persist();
      renderCondition({ speak: true });
    });

    $("senkoRoastAgain")?.addEventListener("click", () => {
      speakCondition(true);
    });
    $("healthCtaAdd")?.addEventListener("click", () => addHealthCtaToDay());
    $("healthCtaGoDay")?.addEventListener("click", () => {
      if (lastHealthCta?.checkinOnly) {
        $("conditionForm")?.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      switchTab("day");
    });
    $("healthCtaFocus")?.addEventListener("click", () => {
      // optional: also park the task, then open focus
      if (lastHealthCta && !lastHealthCta.checkinOnly) {
        const text = (lastHealthCta.text || "").trim();
        const openSame = (state.dayTasks || []).some(
          (x) => !x.done && (x.text || "").trim().toLowerCase() === text.toLowerCase()
        );
        if (!openSame && text) {
          if (!Array.isArray(state.dayTasks)) state.dayTasks = [];
          state.dayTasks.unshift({
            id: uid("dt"),
            text,
            done: false,
            zone: "mine",
            goalId: null,
            createdAt: Date.now(),
            completedOn: null,
            fromHealth: lastHealthCta.primary,
          });
          persist();
          renderDayTasks();
          renderToday();
        }
      }
      setTimerMode("work", 20);
      switchTab("focus");
      startTimer();
    });

    $("condLogDate")?.addEventListener("change", () => {
      fillConditionForm($("condLogDate").value);
    });

    if ($("blockStart") && !$("blockStart").value) $("blockStart").value = "12:00";
    if ($("blockEnd") && !$("blockEnd").value) $("blockEnd").value = "14:00";
    if ($("sliceTime") && !$("sliceTime").value) {
      const now = new Date();
      $("sliceTime").value = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    }
  }

  function init() {
    if (typeof NestI18n !== "undefined") {
      NestI18n.snapshotSenkoEn();
      NestI18n.applyDom();
    }

    try {
      const badge = document.getElementById("feedbackBadge");
      if (badge && typeof NestFeedback !== "undefined") {
        const n = NestFeedback.openCount();
        badge.hidden = n === 0;
        badge.textContent = String(n);
      }
    } catch {
      /* ignore */
    }

    persist();

    const day = ensureDayStats();
    const unlocked = !!(day.goalMet || day.spicyUnlocked);

    if (typeof Senko !== "undefined") {
      Senko.init({
        sfwMode: state.settings.sfwMode !== false,
        spicyUnlocked: unlocked,
        onSfwModeChange: (on) => {
          state.settings.sfwMode = on;
          persist();
        },
      });
    }

    if (typeof NestSkins !== "undefined") {
      NestSkins.setOnChange((skin, opts) => {
        if (opts && opts.user) {
          switchTab(skin.home || "today");
          if (typeof Senko !== "undefined") Senko.say("spoil", "care");
        }
      });
      NestSkins.init();
    }

    bind();
    setTimerMode("work", 20);
    renderAll();
    syncSenkoUnlock();

    if (typeof NestBooks !== "undefined") {
      NestBooks.init().catch((err) => console.warn("NestBooks init", err));
    }

    let firstRun = false;
    try {
      firstRun = !localStorage.getItem("timenest.seenGuide25");
    } catch {
      firstRun = true;
    }
    if (firstRun) {
      const home =
        typeof NestSkins !== "undefined" ? NestSkins.get(NestSkins.getId()).home : "today";
      switchTab(home || "today");
      openGuideDialog();
      try {
        localStorage.setItem("timenest.seenGuide25", "1");
      } catch {
        /* ignore */
      }
    } else {
      const home =
        typeof NestSkins !== "undefined" ? NestSkins.get(NestSkins.getId()).home : "today";
      switchTab(home || "today");
    }

    renderDayPulse();

    if (typeof Senko !== "undefined") {
      Senko.greet(companionContext());
      setTimeout(() => {
        if (firstRun) Senko.say("foxSpirit", "care");
        else speakDayPulse({ idle: false });
      }, 900);
    }

    // refresh day clock every minute
    setInterval(() => {
      if (document.hidden) return;
      renderDayPulse();
    }, 60 * 1000);

    setInterval(() => {
      if (document.hidden) return;
      const pulse = computeDayPulse();
      // Senko pokes if a lot of day already went unstructured
      if (pulse.looseMin >= 90 && Date.now() - lastDayPulseSenkoAt > 20 * 60 * 1000) {
        speakDayPulse({ idle: true });
        return;
      }
      if (typeof Senko !== "undefined" && Senko.onIdleTick) {
        Senko.onIdleTick({ ...companionContext() });
      }
    }, 3 * 60 * 1000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
