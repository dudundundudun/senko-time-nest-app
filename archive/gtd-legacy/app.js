/**
 * TimeNest — effectiveness app
 * Capture (GTD) · Matrix (Covey) · Blocks (Drucker) · Deep Work (Newport/Flow) · 80/20 (Koch)
 */
(() => {
  const { load, save, uid, todayKey } = TimeNestStore;
  const F = NestFrameworks;
  const C = NestCondition;
  const t = (key, vars) =>
    typeof NestI18n !== "undefined" && NestI18n.t ? NestI18n.t(key, vars) : key;

  let state = F.migrateState(load());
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
  let timer = {
    mode: "work",
    totalSec: 50 * 60,
    leftSec: 50 * 60,
    running: false,
    intervalId: null,
  };
  let reviewDraft = {};

  function persist() {
    save(state);
  }

  function $(id) {
    return document.getElementById(id);
  }

  function formatDateLabel(d = new Date()) {
    return d.toLocaleDateString(undefined, {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  }

  function formatTime(t) {
    if (!t) return "";
    const [h, m] = t.split(":");
    const hh = Number(h);
    const ampm = hh >= 12 ? "PM" : "AM";
    const h12 = ((hh + 11) % 12) + 1;
    return `${h12}:${m} ${ampm}`;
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

  function projectById(id) {
    return state.projects.find((p) => p.id === id);
  }

  function completedTodayCount() {
    const fromTasks = state.tasks.filter(
      (t) => t.done && t.completedOn === todayKey()
    ).length;
    const ids = ensureDayStats().completedTaskIds || [];
    return Math.max(fromTasks, ids.length);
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
    const open = state.tasks.filter((t) => !t.done);
    const inbox = open.filter((t) => t.status === "inbox").length;
    const day = ensureDayStats();
    const doneToday = completedTodayCount();
    const goalTarget = state.settings.dailyGoal || 3;
    return {
      overdueCount: open.filter((t) => t.due && t.due < today).length,
      openCount: open.length,
      inboxCount: inbox,
      highPriorityOpen: open.filter((t) => t.important && t.urgent).length,
      q2Count: open.filter((t) => F.quadrant(t) === 2).length,
      doneToday,
      goalTarget,
      goalMet: doneToday >= goalTarget,
      goalBehind: doneToday < goalTarget,
      blocksToday: state.blocks.filter((b) => b.date === today).length,
      sessionsToday: day.sessions || 0,
      timerRunning: timer.running,
      needsReview: F.daysSinceReview(state.stats.lastWeeklyReview) >= 7,
    };
  }

  function markTaskCompleted(task) {
    const day = ensureDayStats();
    if (!day.completedTaskIds.includes(task.id)) day.completedTaskIds.push(task.id);
    const wasOverdue = task.due && task.due < todayKey();
    const afterNag = Senko.wasNagging();
    task.done = true;
    task.completedOn = todayKey();
    const before = day.goalMet;
    const streakBefore = state.stats.streak || 0;
    recomputeStreak();
    const goalJustMet = !before && day.goalMet;
    const streakUp = (state.stats.streak || 0) > streakBefore;
    if (day.goalMet) day.spicyUnlocked = true;
    persist();
    Senko.onTaskDone({ goalJustMet, streakUp, wasOverdue, afterNag });
  }

  function unmarkTaskCompleted(task) {
    task.done = false;
    task.completedOn = null;
    const day = ensureDayStats();
    day.completedTaskIds = day.completedTaskIds.filter((id) => id !== task.id);
    recomputeStreak();
    Senko.say("taskUndo", "pout");
  }

  function syncSenkoUnlock() {
    const day = ensureDayStats();
    const unlocked = !!(day.goalMet || day.spicyUnlocked);
    if (day.goalMet) day.spicyUnlocked = true;
    Senko.setSpicyUnlocked(unlocked);
  }

  // ---------- selects ----------
  function fillProjectSelects() {
    ["taskProject", "blockProject", "editProject", "clarifyProject"].forEach((id) => {
      const el = $(id);
      if (!el) return;
      const cur = el.value;
      el.innerHTML = state.projects
        .map((p) => `<option value="${p.id}">${escapeHtml(p.name)}</option>`)
        .join("");
      if (cur && state.projects.some((p) => p.id === cur)) el.value = cur;
    });

    const filter = $("taskProjectFilter");
    if (filter) {
      const cur = filter.value;
      filter.innerHTML =
        `<option value="">${escapeHtml(t("filter.allAreas"))}</option>` +
        state.projects
          .map((p) => `<option value="${p.id}">${escapeHtml(p.name)}</option>`)
          .join("");
      filter.value = cur || "";
    }

    const focus = $("focusTask");
    if (focus) {
      const cur = focus.value;
      const open = state.tasks.filter((tk) => F.isEngagable(tk));
      open.sort((a, b) => {
        const sa = (F.quadrant(a) === 2 ? 0 : 1) + (a.leverage ? 0 : 1);
        const sb = (F.quadrant(b) === 2 ? 0 : 1) + (b.leverage ? 0 : 1);
        return sa - sb;
      });
      focus.innerHTML =
        `<option value="">${escapeHtml(t("focus.free"))}</option>` +
        open
          .map((tk) => {
            const label = tk.nextAction || tk.title;
            const tag = F.quadrantMeta(F.quadrant(tk)).short;
            return `<option value="${tk.id}">[${tag}] ${escapeHtml(label)}</option>`;
          })
          .join("");
      if (cur && open.some((tk) => tk.id === cur)) focus.value = cur;
    }
  }

  function taskMetaHtml(task) {
    const proj = projectById(task.projectId);
    const q = F.quadrantMeta(F.quadrant(task));
    const bits = [];
    bits.push(`<span class="badge q-badge" style="color:${q.color}">${q.short}</span>`);
    if (task.leverage) bits.push(`<span class="badge leverage">${escapeHtml(t("badge.8020"))}</span>`);
    if (task.status && task.status !== "next") {
      const st = t(`status.${task.status}`) || task.status;
      bits.push(`<span class="badge">${escapeHtml(st)}</span>`);
    }
    if (proj) {
      bits.push(
        `<span class="badge"><span class="dot" style="background:${proj.color}"></span>${escapeHtml(proj.name)}</span>`
      );
    }
    if (task.due) {
      const dueLabel =
        task.due === todayKey()
          ? t("badge.today")
          : task.due < todayKey() && !task.done
            ? t("badge.overdue", { date: task.due })
            : task.due;
      bits.push(`<span class="badge">${escapeHtml(dueLabel)}</span>`);
    }
    return bits.join("");
  }

  function renderTaskItem(task, { compact = false, clarify = false } = {}) {
    const li = document.createElement("li");
    li.className = `task-item${task.done ? " done" : ""}`;
    li.dataset.id = task.id;
    const title = task.nextAction
      ? `<span class="task-title">${escapeHtml(task.nextAction)}</span>
         <div class="task-sub muted">${escapeHtml(task.title)}</div>`
      : `<span class="task-title">${escapeHtml(task.title)}</span>`;
    const outcome = task.outcome
      ? `<div class="task-sub muted">→ ${escapeHtml(task.outcome)}</div>`
      : "";

    li.innerHTML = `
      <input type="checkbox" class="task-check" ${task.done ? "checked" : ""} aria-label="Complete" ${clarify ? "disabled" : ""} />
      <div class="task-main">
        ${title}
        ${outcome}
        <div class="task-meta">${taskMetaHtml(task)}</div>
      </div>
      <div class="task-actions">
        ${clarify ? `<button type="button" class="btn primary btn-sm btn-clarify">${escapeHtml(t("btn.clarify"))}</button>` : ""}
        ${!compact && !clarify ? `<button type="button" class="icon-btn btn-edit" title="${escapeHtml(t("btn.edit"))}">✎</button>` : ""}
        <button type="button" class="icon-btn btn-del" title="${escapeHtml(t("btn.delete"))}">✕</button>
      </div>
    `;

    if (!clarify) {
      li.querySelector(".task-check").addEventListener("change", (e) => {
        if (e.target.checked) markTaskCompleted(task);
        else unmarkTaskCompleted(task);
        persist();
        renderAll();
      });
    }

    li.querySelector(".btn-del")?.addEventListener("click", () => {
      state.tasks = state.tasks.filter((t) => t.id !== task.id);
      persist();
      renderAll();
      Senko.say("abandon", "care");
    });

    li.querySelector(".btn-edit")?.addEventListener("click", () => openEdit(task));
    li.querySelector(".btn-clarify")?.addEventListener("click", () => openClarify(task));

    return li;
  }

  function renderEngage() {
    const list = $("todayTasks");
    const empty = $("todayEmpty");
    list.innerHTML = "";
    const items = state.tasks
      .filter((t) => F.isEngagable(t))
      .sort((a, b) => {
        // leverage + Q2 first, then Q1
        const score = (t) =>
          (t.leverage ? 0 : 3) +
          (F.quadrant(t) === 2 ? 0 : F.quadrant(t) === 1 ? 1 : 2);
        return score(a) - score(b) || (a.due || "9999").localeCompare(b.due || "9999");
      });
    items.forEach((t) => list.appendChild(renderTaskItem(t, { compact: true })));
    empty.hidden = items.length > 0;

    const q2list = $("q2Tasks");
    const q2empty = $("q2Empty");
    q2list.innerHTML = "";
    const q2 = state.tasks.filter((t) => !t.done && F.quadrant(t) === 2 && t.status !== "someday");
    q2.forEach((t) => q2list.appendChild(renderTaskItem(t, { compact: true })));
    q2empty.hidden = q2.length > 0;
  }

  function renderInbox() {
    const list = $("inboxList");
    const empty = $("inboxEmpty");
    const count = $("inboxCount");
    list.innerHTML = "";
    const items = state.tasks.filter((t) => F.needsClarify(t));
    items.forEach((t) => list.appendChild(renderTaskItem(t, { clarify: true })));
    empty.hidden = items.length > 0;
    if (count) count.textContent = String(items.length);
  }

  function renderOrganized() {
    const list = $("allTasks");
    const empty = $("tasksEmpty");
    const filter = $("taskFilter")?.value || "next";
    const proj = $("taskProjectFilter")?.value || "";
    list.innerHTML = "";

    let items = state.tasks.filter((t) => t.status !== "inbox");
    if (proj) items = items.filter((t) => t.projectId === proj);

    if (filter === "next") items = items.filter((t) => !t.done && t.status === "next");
    else if (filter === "waiting") items = items.filter((t) => !t.done && t.status === "waiting");
    else if (filter === "someday") items = items.filter((t) => !t.done && t.status === "someday");
    else if (filter === "open") items = items.filter((t) => !t.done);
    else if (filter === "leverage") items = items.filter((t) => !t.done && t.leverage);
    else if (filter === "done") items = items.filter((t) => t.done);

    items.sort((a, b) => {
      if (a.done !== b.done) return a.done ? 1 : -1;
      return (a.leverage === b.leverage ? 0 : a.leverage ? -1 : 1) ||
        F.quadrant(a) - F.quadrant(b);
    });

    items.forEach((t) => list.appendChild(renderTaskItem(t)));
    empty.hidden = items.length > 0;
  }

  function renderMatrix() {
    const grid = $("matrixGrid");
    if (!grid) return;
    grid.innerHTML = "";
    [2, 1, 3, 4].forEach((q) => {
      // visual: Q2 top-left emphasis — order in CSS grid
    });
    // Standard 2x2: Q2 | Q1 / Q4 | Q3  OR classic Q1 Q2 / Q3 Q4
    // Use classic Covey layout: Q1 top-left, Q2 top-right, Q3 bottom-left, Q4 bottom-right
    [1, 2, 3, 4].forEach((q) => {
      const meta = F.quadrantMeta(q);
      const cell = document.createElement("div");
      cell.className = `matrix-cell q${q}`;
      const tasks = state.tasks.filter((t) => !t.done && t.status !== "inbox" && F.quadrant(t) === q);
      cell.innerHTML = `
        <div class="matrix-head">
          <strong style="color:${meta.color}">${meta.name}</strong>
          <span class="muted tiny">${tasks.length}</span>
        </div>
        <p class="muted tiny">${meta.blurb}</p>
        <ul class="matrix-tasks"></ul>
      `;
      const ul = cell.querySelector(".matrix-tasks");
      tasks.slice(0, 8).forEach((t) => {
        const li = document.createElement("li");
        li.textContent = t.nextAction || t.title;
        li.title = t.title;
        li.addEventListener("click", () => openEdit(t));
        ul.appendChild(li);
      });
      if (!tasks.length) {
        const li = document.createElement("li");
        li.className = "muted tiny";
        li.textContent = q === 2 ? t("q.2.empty") : t("q.empty");
        ul.appendChild(li);
      }
      grid.appendChild(cell);
    });
  }

  function todayBlocks() {
    return state.blocks
      .filter((b) => b.date === todayKey())
      .sort((a, b) => a.start.localeCompare(b.start));
  }

  function renderBlockItem(block) {
    const li = document.createElement("li");
    li.className = "block-item";
    const proj = projectById(block.projectId);
    li.innerHTML = `
      <div class="block-time">${formatTime(block.start)} – ${formatTime(block.end)}</div>
      <div class="block-main">
        <div class="block-title">${escapeHtml(block.title)}</div>
        ${
          proj
            ? `<div class="task-meta"><span class="badge"><span class="dot" style="background:${proj.color}"></span>${escapeHtml(proj.name)}</span></div>`
            : ""
        }
      </div>
      <div class="task-actions">
        <button type="button" class="icon-btn btn-del" title="Delete">✕</button>
      </div>
    `;
    li.querySelector(".btn-del").addEventListener("click", () => {
      state.blocks = state.blocks.filter((b) => b.id !== block.id);
      persist();
      renderAll();
    });
    return li;
  }

  function renderBlocks() {
    const todayList = $("todayBlocks");
    const todayEmpty = $("todayBlocksEmpty");
    const planList = $("planBlocks");
    const planEmpty = $("planEmpty");
    const items = todayBlocks();

    if (todayList) {
      todayList.innerHTML = "";
      items.forEach((b) => todayList.appendChild(renderBlockItem(b)));
      if (todayEmpty) todayEmpty.hidden = items.length > 0;
    }
    if (planList) {
      planList.innerHTML = "";
      items.forEach((b) => planList.appendChild(renderBlockItem(b)));
      if (planEmpty) planEmpty.hidden = items.length > 0;
    }
    if ($("planDateLabel")) $("planDateLabel").textContent = formatDateLabel();
  }

  function renderProjects() {
    const list = $("projectList");
    if (!list) return;
    list.innerHTML = "";
    state.projects.forEach((p) => {
      const count = state.tasks.filter((tk) => tk.projectId === p.id && !tk.done).length;
      const li = document.createElement("li");
      li.className = "project-item";
      li.innerHTML = `
        <span class="project-swatch" style="background:${p.color}"></span>
        <span class="project-name">${escapeHtml(p.name)}</span>
        <span class="project-count">${escapeHtml(t("areas.open", { n: count }))}</span>
        <div class="task-actions">
          <button type="button" class="icon-btn btn-del" title="${escapeHtml(t("btn.delete"))}">✕</button>
        </div>
      `;
      li.querySelector(".btn-del").addEventListener("click", () => {
        if (state.projects.length <= 1) {
          Senko.say("tsundere", "pout");
          return;
        }
        state.projects = state.projects.filter((x) => x.id !== p.id);
        const fallback = state.projects[0].id;
        state.tasks.forEach((t) => {
          if (t.projectId === p.id) t.projectId = fallback;
        });
        persist();
        renderAll();
      });
      list.appendChild(li);
    });
  }

  function renderReview() {
    const days = F.daysSinceReview(state.stats.lastWeeklyReview);
    const status = $("reviewStatus");
    const age = $("reviewAge");
    if (status) {
      status.textContent =
        days >= 999
          ? t("review.never")
          : days === 0
            ? t("review.today")
            : t("review.ago", { days }) + (days >= 7 ? t("review.due") : "");
    }
    if (age) age.textContent = days >= 999 ? "∞" : `${days}d`;

    const audit = F.focusAudit(state.stats.byDay, 7);
    const total = F.totalFocus(audit);
    if ($("auditSummary")) {
      $("auditSummary").textContent = t("review.auditSummary", { total });
    }
    const ul = $("auditList");
    if (ul) {
      ul.innerHTML = audit
        .map(
          (d) =>
            `<li><span class="audit-date">${d.date}</span>
            <span>${d.focusMinutes} min</span>
            <span class="muted">${t("review.auditLine", { sessions: d.sessions, completed: d.completed })}</span></li>`
        )
        .join("");
    }
  }

  // ---------- Condition / vitals ----------
  function isImperial() {
    return state.profile?.units === "imperial";
  }

  function numOrNull(v) {
    if (v === "" || v == null) return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }

  function syncUnitLabels() {
    const imp = isImperial();
    if ($("heightMetricWrap")) $("heightMetricWrap").hidden = imp;
    if ($("heightImperialWrap")) $("heightImperialWrap").hidden = !imp;
    if ($("condWeightLabel"))
      $("condWeightLabel").textContent = imp ? t("health.weightLb") : t("health.weightKg");
  }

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
    if ($("profSex")) $("profSex").value = p.sex || "";
    if ($("profHeightCm")) $("profHeightCm").value = p.heightCm ?? "";
    if ($("profWeightGoalKg")) $("profWeightGoalKg").value = p.goals?.weightKg ?? "";
    if ($("profSleepGoal")) $("profSleepGoal").value = p.goals?.sleepHours ?? 7.5;
    if ($("profBaseline")) $("profBaseline").value = p.notesBaseline || "";
    if (p.heightCm != null) {
      const { ft, in: inches } = C.cmToFtIn(p.heightCm);
      if ($("profHeightFt")) $("profHeightFt").value = ft;
      if ($("profHeightIn")) $("profHeightIn").value = inches;
    }
    if (p.goals?.weightKg != null && $("profWeightGoalLb")) {
      $("profWeightGoalLb").value = C.kgToLb(p.goals.weightKg) ?? "";
    }
    syncUnitLabels();
    updateBmiLine();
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
    setR("condSleepQ", log.sleepQuality);
    setR("condEnergy", log.energy);
    setR("condMood", log.mood);
    setR("condStress", log.stress);
    setR("condFocus", log.focus);
    setR("condAnxiety", log.anxiety);
    setR("condBody", log.body);
    // refresh labels
    ["SleepQ", "Energy", "Mood", "Stress", "Focus", "Anxiety", "Body"].forEach((name) => {
      const input = $(`cond${name}`);
      const lab = $(`v${name}`);
      if (input && lab) lab.textContent = input.value;
    });
    if ($("condSteps")) $("condSteps").value = log.steps ?? "";
    if ($("condExercise")) $("condExercise").value = log.exerciseMin ?? "";
    if ($("condWater")) $("condWater").value = log.waterGlasses ?? "";
    if ($("condCaffeine")) $("condCaffeine").value = log.caffeine ?? "";
    if ($("condAlcohol")) $("condAlcohol").value = log.alcohol ?? "";
    if ($("condThoughts")) $("condThoughts").value = log.thoughtNotes || "";
    if ($("condNotes")) $("condNotes").value = log.notes || "";
  }

  function renderCondition() {
    if (!$("panel-condition")) return;
    fillProfileForm();

    const date = $("condLogDate")?.value || todayKey();
    if ($("condLogDate") && !$("condLogDate").dataset.bound) {
      $("condLogDate").value = todayKey();
    }
    fillConditionForm(date);

    const todayLog = C.getLog(state, todayKey());
    const score = C.conditionScore(todayLog);
    if ($("condScore")) $("condScore").textContent = score != null ? String(score) : "—";
    if ($("condScoreDate")) $("condScoreDate").textContent = todayKey();

    const trends = C.trendSummary(state, 14);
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

    // Sparklines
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
        { field: "exerciseMin", labelKey: "health.spark.exercise" },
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

    // History table
    const body = $("condHistoryBody");
    const empty = $("condHistoryEmpty");
    if (body) {
      const hist = C.series(state, 28).filter((r) => r.log);
      body.innerHTML = "";
      hist.forEach((r) => {
        const L = r.log;
        const sc = C.conditionScore(L);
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
          Senko.say("idleSoft", "care");
        });
        body.appendChild(tr);
      });
      if (empty) empty.hidden = hist.length > 0;
    }
    updateBmiLine();
  }

  function renderGoal() {
    const done = completedTodayCount();
    const target = state.settings.dailyGoal || 3;
    const pct = Math.min(100, Math.round((done / target) * 100));
    if ($("goalText")) $("goalText").textContent = t("goal.count", { done, target });
    // keep companion name in sync with language
    const nameEl = document.querySelector(".companion-name");
    if (nameEl) nameEl.textContent = t("companion.name");
    if ($("goalFill")) $("goalFill").style.width = `${pct}%`;
    if ($("goalProgress")) $("goalProgress").setAttribute("aria-valuenow", String(pct));
    if ($("goalTarget")) $("goalTarget").value = target;
    if ($("streakCount")) $("streakCount").textContent = String(state.stats.streak || 0);

    const day = ensureDayStats();
    if ($("statSessions")) $("statSessions").textContent = String(day.sessions || 0);
    if ($("statMinutes")) $("statMinutes").textContent = String(day.focusMinutes || 0);

    if ($("insightLine")) {
      const i = Math.floor(Date.now() / 60000) % 7;
      $("insightLine").textContent = t(`insight.${i}`);
    }
  }

  // ---------- timer ----------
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
    if (timer.mode === "work") {
      const day = ensureDayStats();
      day.sessions += 1;
      day.focusMinutes += Math.round(timer.totalSec / 60);
      persist();
      Senko.say(Math.random() < 0.5 ? "focusDone" : "newport", "proud");
    } else {
      Senko.say("breakDone", "encourage");
    }
    try {
      if (Notification.permission === "granted") {
        new Notification("TimeNest", {
          body:
            timer.mode === "work"
              ? t("notify.focusDone")
              : t("notify.breakDone"),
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
    if (timer.mode === "work") {
      Senko.say(Math.random() < 0.5 ? "focusStart" : "flow", "encourage");
    } else Senko.say("breakStart", "care");

    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission().catch(() => {});
    }

    timer.intervalId = setInterval(() => {
      timer.leftSec -= 1;
      if (timer.leftSec <= 0) onTimerComplete();
      else updateTimerUI();
    }, 1000);
  }

  // ---------- dialogs ----------
  function openClarify(task) {
    fillProjectSelects();
    $("clarifyId").value = task.id;
    $("clarifyTitlePreview").textContent = task.title;
    $("clarifyNext").value = task.nextAction || task.title;
    $("clarifyOutcome").value = task.outcome || "";
    $("clarifyProject").value = task.projectId || state.projects[0]?.id;
    $("clarifyImportant").checked = !!task.important;
    $("clarifyUrgent").checked = !!task.urgent;
    $("clarifyLeverage").checked = !!task.leverage;
    $("clarifyStatus").value = task.status === "inbox" ? "next" : task.status || "next";
    $("clarifyDue").value = task.due || "";
    $("clarifyDialog").showModal();
    Senko.say("gtd", "care");
  }

  function openEdit(task) {
    fillProjectSelects();
    $("editId").value = task.id;
    $("editTitle").value = task.title;
    $("editNext").value = task.nextAction || "";
    $("editOutcome").value = task.outcome || "";
    $("editProject").value = task.projectId;
    $("editStatus").value = task.status || "next";
    $("editImportant").checked = !!task.important;
    $("editUrgent").checked = !!task.urgent;
    $("editLeverage").checked = !!task.leverage;
    $("editDue").value = task.due || "";
    $("editDialog").showModal();
  }

  function switchTab(name) {
    document.querySelectorAll(".tab").forEach((tab) => {
      const on = tab.dataset.tab === name;
      tab.classList.toggle("active", on);
      tab.setAttribute("aria-selected", on ? "true" : "false");
    });
    document.querySelectorAll(".panel").forEach((panel) => {
      const on = panel.id === `panel-${name}`;
      panel.classList.toggle("active", on);
      panel.hidden = !on;
    });
    if (name === "guide") Senko.say("teach", "care");
    if (name === "matrix") Senko.say("matrixTip", "encourage");
    if (name === "review") Senko.say("review", "care");
    if (name === "focus") Senko.say("newport", "encourage");
    if (name === "condition") {
      renderCondition();
      Senko.say("condition", "care");
    }
    if (name === "capture") {
      const n = state.tasks.filter((t) => t.status === "inbox").length;
      if (n > 3) Senko.say("gtd", "nag");
    }
  }

  function renderAll() {
    state = F.migrateState(state);
    if (!state.profile) state.profile = {};
    if (!state.conditionLogs) state.conditionLogs = {};
    recomputeStreak();
    fillProjectSelects();
    renderEngage();
    renderInbox();
    renderOrganized();
    renderMatrix();
    renderBlocks();
    renderProjects();
    renderReview();
    renderCondition();
    renderGoal();
    updateTimerUI();
    if ($("todayLabel")) $("todayLabel").textContent = formatDateLabel();
    // refresh i18n on dynamic-empty nodes that use data-i18n
    if (typeof NestI18n !== "undefined") {
      // don't full applyDom every render (wipes dynamic) — only empty placeholders with data-i18n if empty still has attr
    }
  }

  function bind() {
    document.querySelectorAll(".tab").forEach((tab) => {
      tab.addEventListener("click", () => switchTab(tab.dataset.tab));
    });

    $("jumpToCapture")?.addEventListener("click", () => switchTab("capture"));
    $("jumpToPlan")?.addEventListener("click", () => switchTab("plan"));
    const bindGuideBtns = () => {
      $("guideStartInbox")?.addEventListener("click", () => switchTab("capture"));
      $("guideStartDo")?.addEventListener("click", () => switchTab("today"));
    };
    bindGuideBtns();
    bindFeedback();

    window.__onLangChange = () => {
      if (typeof NestI18n !== "undefined") {
        NestI18n.snapshotSenkoEn();
        NestI18n.applyDom();
      }
      bindGuideBtns();
      renderAll();
      updateFeedbackBadge();
      updateSfwFromI18n();
      Senko.say("teach", "care");
    };

    function updateSfwFromI18n() {
      if (typeof Senko !== "undefined" && Senko.setSfwMode) {
        const on = state.settings.sfwMode !== false;
        Senko.setSfwMode(on, { silent: true });
      }
    }

    function updateFeedbackBadge() {
      const badge = $("feedbackBadge");
      if (!badge || typeof NestFeedback === "undefined") return;
      const n = NestFeedback.openCount();
      if (n > 0) {
        badge.hidden = false;
        badge.textContent = String(n);
      } else {
        badge.hidden = true;
      }
    }

    function refreshFeedbackContext() {
      const el = $("fbContextPreview");
      if (!el || typeof NestFeedback === "undefined") return;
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
      if (!list || typeof NestFeedback === "undefined") return;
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
          ${item.note ? `<p class="muted tiny">${escapeHtml(item.note)}</p>` : ""}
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

    function bindFeedback() {
      if (typeof NestFeedback === "undefined") return;
      const dlg = $("feedbackDialog");
      const listDlg = $("feedbackListDialog");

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
        Senko.say("spoil", "care");
        // brief toast via companion line
        if ($("companionLine")) {
          $("companionLine").textContent = t("fb.saved");
        }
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

    // GTD capture — inbox only (rapid fire: stay focused for more dumps)
    $("captureForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const title = $("captureTitle").value.trim();
      if (!title) return;
      state.tasks.unshift(
        F.migrateTask({
          id: uid("task"),
          title,
          projectId: state.projects[0]?.id,
          priority: 2,
          due: null,
          done: false,
          completedOn: null,
          createdAt: Date.now(),
          status: "inbox",
          important: true,
          urgent: false,
          nextAction: "",
          leverage: false,
          outcome: "",
        })
      );
      $("captureTitle").value = "";
      $("captureTitle")?.focus();
      persist();
      renderAll();
      const inboxN = state.tasks.filter((t) => t.status === "inbox").length;
      if (inboxN === 1) Senko.say("capture", "idle");
      else if (inboxN % 5 === 0) Senko.say("gtd", "care");
      else Senko.say("capture", "idle");
    });

    $("captureTipsBtn")?.addEventListener("click", () => {
      Senko.say("gtd", "care");
      if ($("captureHint")) {
        const tips = [0, 1, 2, 3, 4].map((i) => t(`tip.${i}`));
        $("captureHint").textContent = tips[Math.floor(Math.random() * tips.length)];
      }
    });

    $("taskFilter")?.addEventListener("change", renderOrganized);
    $("taskProjectFilter")?.addEventListener("change", renderOrganized);

    $("goalTarget")?.addEventListener("change", () => {
      let n = Number($("goalTarget").value) || 3;
      n = Math.min(20, Math.max(1, n));
      state.settings.dailyGoal = n;
      persist();
      renderGoal();
    });

    $("blockForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const title = $("blockTitle").value.trim();
      const start = $("blockStart").value;
      const end = $("blockEnd").value;
      if (!title || !start || !end) return;
      if (end <= start) {
        Senko.say("tsundere", "pout");
        return;
      }
      state.blocks.push({
        id: uid("block"),
        title,
        start,
        end,
        date: todayKey(),
        projectId: $("blockProject").value || state.projects[0]?.id,
      });
      $("blockTitle").value = "";
      persist();
      renderAll();
      Senko.say("blocks", "idle");
    });

    $("projectForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = $("projectName").value.trim();
      if (!name) return;
      state.projects.push({
        id: uid("proj"),
        name,
        color: $("projectColor").value || "#e8a87c",
      });
      $("projectName").value = "";
      persist();
      renderAll();
    });

    $("clarifyForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const id = $("clarifyId").value;
      const task = state.tasks.find((t) => t.id === id);
      if (!task) return;
      task.nextAction = $("clarifyNext").value.trim() || task.title;
      task.outcome = $("clarifyOutcome").value.trim();
      task.projectId = $("clarifyProject").value;
      task.important = $("clarifyImportant").checked;
      task.urgent = $("clarifyUrgent").checked;
      task.leverage = $("clarifyLeverage").checked;
      task.status = $("clarifyStatus").value || "next";
      task.due = $("clarifyDue").value || null;
      // sync legacy priority for sort compatibility
      task.priority = task.important && task.urgent ? 1 : task.important ? 2 : 3;
      persist();
      $("clarifyDialog").close();
      renderAll();
      Senko.say(task.leverage ? "leverage" : "clarify", "celebrate");
    });

    $("clarifyTrash")?.addEventListener("click", () => {
      const id = $("clarifyId").value;
      state.tasks = state.tasks.filter((t) => t.id !== id);
      persist();
      $("clarifyDialog").close();
      renderAll();
      Senko.say("abandon", "care");
    });

    $("clarifyCancel")?.addEventListener("click", () => $("clarifyDialog").close());

    $("editForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const id = $("editId").value;
      const task = state.tasks.find((t) => t.id === id);
      if (!task) return;
      task.title = $("editTitle").value.trim() || task.title;
      task.nextAction = $("editNext").value.trim();
      task.outcome = $("editOutcome").value.trim();
      task.projectId = $("editProject").value;
      task.status = $("editStatus").value;
      task.important = $("editImportant").checked;
      task.urgent = $("editUrgent").checked;
      task.leverage = $("editLeverage").checked;
      task.due = $("editDue").value || null;
      task.priority = task.important && task.urgent ? 1 : task.important ? 2 : 3;
      persist();
      $("editDialog").close();
      renderAll();
    });

    $("editCancel")?.addEventListener("click", () => $("editDialog").close());

    document.querySelectorAll(".timer-presets .chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        setTimerMode(chip.dataset.mode, Number(chip.dataset.min));
      });
    });

    $("timerStart")?.addEventListener("click", startTimer);
    $("timerPause")?.addEventListener("click", () => {
      const wasRunning = timer.running;
      const progressed = timer.leftSec < timer.totalSec - 5;
      stopTimer(false);
      if (wasRunning && progressed && timer.mode === "work" && timer.leftSec > 0) {
        Senko.say("focusAbort", "nag");
      }
    });
    $("timerReset")?.addEventListener("click", () => {
      const wasRunning = timer.running;
      const progressed = timer.leftSec < timer.totalSec - 5;
      stopTimer(true);
      if (wasRunning && progressed && timer.mode === "work") {
        Senko.say("focusAbort", "pout");
      }
    });

    $("completeReview")?.addEventListener("click", () => {
      const boxes = document.querySelectorAll("#reviewChecklist input[type=checkbox]");
      const checked = [...boxes].filter((b) => b.checked).length;
      if (checked < 4) {
        Senko.say("review", "nag");
        return;
      }
      state.stats.lastWeeklyReview = todayKey();
      boxes.forEach((b) => {
        b.checked = false;
      });
      persist();
      renderReview();
      Senko.say("review", "proud");
    });

    // Condition profile
    $("profUnits")?.addEventListener("change", () => {
      state.profile.units = $("profUnits").value;
      syncUnitLabels();
      fillConditionForm($("condLogDate")?.value || todayKey());
      renderCondition();
    });

    $("profileForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const units = $("profUnits")?.value || "metric";
      let heightCm = null;
      let weightGoalKg = null;
      if (units === "imperial") {
        heightCm = C.ftInToCm($("profHeightFt")?.value, $("profHeightIn")?.value);
        weightGoalKg = C.lbToKg(numOrNull($("profWeightGoalLb")?.value));
      } else {
        heightCm = numOrNull($("profHeightCm")?.value);
        weightGoalKg = numOrNull($("profWeightGoalKg")?.value);
      }
      state.profile = {
        ...state.profile,
        displayName: ($("profName")?.value || "").trim(),
        units,
        sex: $("profSex")?.value || "",
        heightCm,
        goals: {
          ...state.profile.goals,
          weightKg: weightGoalKg,
          sleepHours: numOrNull($("profSleepGoal")?.value) ?? 7.5,
        },
        notesBaseline: ($("profBaseline")?.value || "").trim(),
      };
      persist();
      renderCondition();
      Senko.say("spoil", "care");
    });

    // Condition check-in
    bindRangeLabel("condSleepQ", "vSleepQ");
    bindRangeLabel("condEnergy", "vEnergy");
    bindRangeLabel("condMood", "vMood");
    bindRangeLabel("condStress", "vStress");
    bindRangeLabel("condFocus", "vFocus");
    bindRangeLabel("condAnxiety", "vAnxiety");
    bindRangeLabel("condBody", "vBody");

    $("condLogDate")?.addEventListener("change", () => {
      fillConditionForm($("condLogDate").value);
    });

    $("conditionForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const date = $("condLogDate")?.value || todayKey();
      let weightKg = numOrNull($("condWeight")?.value);
      if (weightKg != null && isImperial()) weightKg = C.lbToKg(weightKg);

      C.upsertLog(state, date, {
        weightKg,
        sleepHours: numOrNull($("condSleep")?.value),
        sleepQuality: numOrNull($("condSleepQ")?.value),
        energy: numOrNull($("condEnergy")?.value),
        mood: numOrNull($("condMood")?.value),
        stress: numOrNull($("condStress")?.value),
        focus: numOrNull($("condFocus")?.value),
        anxiety: numOrNull($("condAnxiety")?.value),
        body: numOrNull($("condBody")?.value),
        steps: numOrNull($("condSteps")?.value),
        exerciseMin: numOrNull($("condExercise")?.value),
        waterGlasses: numOrNull($("condWater")?.value),
        caffeine: numOrNull($("condCaffeine")?.value),
        alcohol: numOrNull($("condAlcohol")?.value),
        thoughtNotes: ($("condThoughts")?.value || "").trim(),
        notes: ($("condNotes")?.value || "").trim(),
      });
      persist();
      renderCondition();
      const sc = C.conditionScore(C.getLog(state, date));
      if (sc != null && sc >= 75) Senko.say("proud", "celebrate");
      else if (sc != null && sc < 45) Senko.say("comfort", "worry");
      else Senko.say("spoil", "care");
    });

    if ($("blockStart") && !$("blockStart").value) $("blockStart").value = "09:00";
    if ($("blockEnd") && !$("blockEnd").value) $("blockEnd").value = "10:30";
  }

  function init() {
    if (typeof NestI18n !== "undefined") {
      NestI18n.snapshotSenkoEn();
      NestI18n.applyDom();
    }
    try {
      // badge after DOM ready
      const badge = document.getElementById("feedbackBadge");
      if (badge && typeof NestFeedback !== "undefined") {
        const n = NestFeedback.openCount();
        badge.hidden = n === 0;
        badge.textContent = String(n);
      }
    } catch {
      /* ignore */
    }

    state.tasks = state.tasks.map(F.migrateTask);
    if (typeof state.settings.sfwMode !== "boolean") state.settings.sfwMode = true;
    persist();

    const day = ensureDayStats();
    const unlocked = !!(day.goalMet || day.spicyUnlocked);

    Senko.init({
      sfwMode: state.settings.sfwMode !== false,
      spicyUnlocked: unlocked,
      onSfwModeChange: (on) => {
        state.settings.sfwMode = on;
        persist();
      },
    });

    bind();
    setTimerMode("work", 50);
    renderAll();
    syncSenkoUnlock();

    // First-time users: Help. Returning: Inbox.
    let firstRun = false;
    try {
      firstRun = !localStorage.getItem("timenest.seenGuide");
    } catch {
      firstRun = true;
    }
    if (firstRun) {
      switchTab("guide");
      try {
        localStorage.setItem("timenest.seenGuide", "1");
      } catch {
        /* ignore */
      }
    } else {
      switchTab("capture");
      setTimeout(() => $("captureTitle")?.focus(), 50);
    }

    const ctx = companionContext();
    Senko.greet(ctx);
    setTimeout(() => {
      if (firstRun) Senko.say("teach", "care");
      else Senko.say("capture", "care");
    }, 800);

    // Teach on load if inbox dirty or review overdue
    setTimeout(() => {
      const c = companionContext();
      if (c.inboxCount > 0) Senko.say("gtd", "care");
      else if (c.needsReview) Senko.say("review", "nag");
      else if (c.q2Count === 0 && c.openCount > 0) Senko.say("covey", "encourage");
    }, 14000);

    setInterval(() => {
      if (document.hidden) return;
      Senko.onIdleTick({
        ...companionContext(),
        // bias idle toward teaching
      });
    }, 3 * 60 * 1000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
