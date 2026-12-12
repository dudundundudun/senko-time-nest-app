/**
 * TimeNest local persistence (localStorage only).
 */
const TimeNestStore = (() => {
  const KEY = "timenest.v1";

  const DEFAULT_PROJECTS = [
    { id: "p-work", name: "Work", color: "#7eb6d6" },
    { id: "p-personal", name: "Personal", color: "#e8a87c" },
    { id: "p-health", name: "Health & renewal", color: "#8fbc8f" },
    { id: "p-relationships", name: "Relationships", color: "#d4a0c0" },
  ];

  function todayKey(d = new Date()) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function uid(prefix = "id") {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  }

  function defaultProfile() {
    return {
      displayName: "",
      heightCm: null,
      sex: "", // "", "female", "male", "other" — optional, only for BMI context
      units: "metric", // metric | imperial
      goals: {
        weightKg: null,
        sleepHours: 7.5,
        steps: null,
      },
      notesBaseline: "", // longer personal context
    };
  }

  function defaultState() {
    return {
      tasks: [],
      projects: DEFAULT_PROJECTS.map((p) => ({ ...p })),
      blocks: [],
      settings: {
        dailyGoal: 3,
        /** When true, spicy Senko outfits stay locked until daily goal is met. */
        sfwMode: true,
      },
      stats: {
        // date -> { completedTaskIds: [], sessions: 0, focusMinutes: 0, goalMet: bool }
        byDay: {},
        streak: 0,
        lastGoalDate: null,
        lastWeeklyReview: null,
      },
      /** Body / condition tracking */
      profile: defaultProfile(),
      /** Daily condition logs keyed by YYYY-MM-DD */
      conditionLogs: {},
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return defaultState();
      const data = JSON.parse(raw);
      const base = defaultState();
      return {
        ...base,
        ...data,
        settings: { ...base.settings, ...(data.settings || {}) },
        stats: { ...base.stats, ...(data.stats || {}), byDay: { ...(data.stats?.byDay || {}) } },
        profile: {
          ...base.profile,
          ...(data.profile || {}),
          goals: { ...base.profile.goals, ...(data.profile?.goals || {}) },
        },
        conditionLogs: { ...(data.conditionLogs || {}) },
        projects: Array.isArray(data.projects) && data.projects.length ? data.projects : base.projects,
        tasks: Array.isArray(data.tasks) ? data.tasks : [],
        blocks: Array.isArray(data.blocks) ? data.blocks : [],
      };
    } catch {
      return defaultState();
    }
  }

  function save(state) {
    localStorage.setItem(KEY, JSON.stringify(state));
  }

  return { KEY, load, save, uid, todayKey, DEFAULT_PROJECTS };
})();
