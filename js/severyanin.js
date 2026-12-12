/**
 * Core model — Severyanin «2.5/8» + «Путь к богатству»
 * + Bishop assertations that serve time/action (not generic self-help dump)
 */
const Nest25 = (() => {
  const RESOURCES = ["time", "energy", "money", "status"];

  /** Bishop — only the 7 assertations (action-oriented) */
  const ASSERTATIONS = [
    { id: "willing", en: "I am willing.", ru: "Я готов." },
    { id: "win", en: "I am wired to win.", ru: "Я настроен на победу." },
    { id: "gotthis", en: "I got this.", ru: "У меня всё получится." },
    { id: "uncertain", en: "I embrace uncertainty.", ru: "Я принимаю неопределённость." },
    { id: "notthoughts", en: "I am not my thoughts; I am what I do.", ru: "Я не свои мысли — я то, что делаю." },
    { id: "relentless", en: "I am relentless.", ru: "Я упрямый." },
    { id: "expect", en: "I expect nothing and accept everything.", ru: "Ничего не жду и готов ко всему." },
  ];

  function defaultStateExtras() {
    return {
      lifeGoals: [], // { id, text, done, createdAt }
      yearGoals: ["", "", ""], // up to 3
      /** Severyanin «Путь»: desire 1–10 for each year goal (ЖМД) */
      yearDesire: [5, 5, 5],
      happiness: {
        helpPeople: false,
        loveWork: false,
        decentMoney: false,
      },
      resources: {
        order: ["time", "energy", "money", "status"],
        scores: { time: 5, energy: 5, money: 5, status: 5 },
        focus: "time",
      },
      chronophagePeople: [],
      chronophageTasks: [],
      /** Severyanin: “if you discover you are riding a dead horse — dismount” */
      deadHorses: [], // { id, text, createdAt }
      daySlices: {},
      dayTasks: [], // { id, text, done, easy, zone, goalId, createdAt, completedOn }
      /** Bishop: daily willingness (“I am willing”) keyed by date */
      willingByDate: {}, // YYYY-MM-DD -> true
      /** pinned assertation index 0–6 or null = rotate by day */
      assertationPin: null,
    };
  }

  function migrate(state) {
    const d = defaultStateExtras();
    if (!Array.isArray(state.lifeGoals)) state.lifeGoals = d.lifeGoals;
    if (!Array.isArray(state.yearGoals) || state.yearGoals.length < 3) {
      state.yearGoals = [...(state.yearGoals || []), "", "", ""].slice(0, 3);
    }
    if (!Array.isArray(state.yearDesire) || state.yearDesire.length < 3) {
      state.yearDesire = [...(state.yearDesire || []), 5, 5, 5].slice(0, 3).map((n) => {
        const x = Number(n);
        return Number.isFinite(x) ? Math.max(0, Math.min(10, x)) : 5;
      });
    }
    state.happiness = { ...d.happiness, ...(state.happiness || {}) };
    state.resources = {
      order: state.resources?.order || d.resources.order,
      scores: { ...d.resources.scores, ...(state.resources?.scores || {}) },
      focus: state.resources?.focus || d.resources.focus,
    };
    if (!Array.isArray(state.chronophagePeople)) state.chronophagePeople = [];
    if (!Array.isArray(state.chronophageTasks)) state.chronophageTasks = [];
    if (!Array.isArray(state.deadHorses)) state.deadHorses = [];
    if (!state.daySlices || typeof state.daySlices !== "object") state.daySlices = {};
    if (!state.willingByDate || typeof state.willingByDate !== "object") state.willingByDate = {};
    if (state.assertationPin != null) {
      const p = Number(state.assertationPin);
      state.assertationPin = Number.isFinite(p) ? Math.max(0, Math.min(6, p)) : null;
    } else {
      state.assertationPin = null;
    }

    if (!Array.isArray(state.dayTasks)) state.dayTasks = [];
    state.dayTasks = state.dayTasks.map((t) => ({
      ...t,
      easy: !!t.easy,
      zone: t.zone === "others" || t.zone === "universe" ? t.zone : "mine",
    }));

    if (state.dayTasks.length === 0 && Array.isArray(state.tasks) && state.tasks.length) {
      state.dayTasks = state.tasks
        .filter((t) => !t.done && (t.status === "next" || !t.status || t.status === "inbox"))
        .slice(0, 40)
        .map((t) => ({
          id: t.id,
          text: t.nextAction || t.title,
          done: !!t.done,
          easy: false,
          zone: "mine",
          goalId: null,
          createdAt: t.createdAt || Date.now(),
          completedOn: t.completedOn || null,
        }));
    }
    return state;
  }

  function dayBudget() {
    return { minutesAwake: 960, cubeMin: 10, cubes: 100 };
  }

  function happinessScore(h) {
    let n = 0;
    if (h.helpPeople) n++;
    if (h.loveWork) n++;
    if (h.decentMoney) n++;
    return n;
  }

  function cubesSpentOnBlocks(blocks) {
    let min = 0;
    (blocks || []).forEach((b) => {
      if (!b.start || !b.end) return;
      const [sh, sm] = b.start.split(":").map(Number);
      const [eh, em] = b.end.split(":").map(Number);
      let m = eh * 60 + em - (sh * 60 + sm);
      if (m > 0) min += m;
    });
    return Math.round(min / 10);
  }

  /** Day-of-year based assertation if not pinned */
  function assertationForDate(dateKey, pin) {
    if (pin != null && pin >= 0 && pin < ASSERTATIONS.length) return ASSERTATIONS[pin];
    let h = 0;
    const s = String(dateKey || "");
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return ASSERTATIONS[h % ASSERTATIONS.length];
  }

  function assertationLabel(a, lang) {
    if (!a) return "";
    return lang === "ru" ? a.ru : a.en;
  }

  return {
    RESOURCES,
    ASSERTATIONS,
    defaultStateExtras,
    migrate,
    dayBudget,
    happinessScore,
    cubesSpentOnBlocks,
    assertationForDate,
    assertationLabel,
  };
})();
