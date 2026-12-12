/**
 * TimeNest — productivity frameworks helpers
 * Drucker · Covey · Allen (GTD) · Newport · Csikszentmihalyi · Koch (80/20)
 */
const NestFrameworks = (() => {
  const STATUSES = [
    { id: "inbox", label: "Inbox", hint: "Captured, not clarified" },
    { id: "next", label: "Next action", hint: "Clear physical next step" },
    { id: "waiting", label: "Waiting", hint: "Blocked on someone/something" },
    { id: "someday", label: "Someday/Maybe", hint: "Parked, not committed" },
  ];

  /** Covey: Q1 crisis, Q2 leverage, Q3 distraction, Q4 waste */
  function quadrant(task) {
    const imp = !!task.important;
    const urg = !!task.urgent;
    if (imp && urg) return 1;
    if (imp && !urg) return 2;
    if (!imp && urg) return 3;
    return 4;
  }

    function quadrantMeta(q) {
    const tr = (k, fb) =>
      typeof NestI18n !== 'undefined' && NestI18n.t ? NestI18n.t(k) : fb;
    return (
      {
        1: {
          id: 1,
          name: tr('q.1.name', 'On fire'),
          short: tr('q.1.short', 'Fire'),
          blurb: tr('q.1.blurb', 'Important AND urgent.'),
          color: '#d45d4a',
        },
        2: {
          id: 2,
          name: tr('q.2.name', 'Matters (calm)'),
          short: tr('q.2.short', 'Calm'),
          blurb: tr('q.2.blurb', 'Important but not rushed.'),
          color: '#6a9b6a',
        },
        3: {
          id: 3,
          name: tr('q.3.name', 'Fake urgent'),
          short: tr('q.3.short', 'Noise'),
          blurb: tr('q.3.blurb', 'Feels urgent but is not really yours.'),
          color: '#d4a03c',
        },
        4: {
          id: 4,
          name: tr('q.4.name', 'Meh / waste'),
          short: tr('q.4.short', 'Meh'),
          blurb: tr('q.4.blurb', 'Not important, not urgent.'),
          color: '#8a7262',
        },
      }[q] || { id: 0, name: '?', short: '?', blurb: '', color: '#888' }
    );
  }

function migrateTask(t) {
    const task = { ...t };
    if (!task.status) {
      task.status = task.done ? "next" : "next";
    }
    if (typeof task.important !== "boolean") {
      task.important = Number(task.priority) === 1 || Number(task.priority) === 2;
    }
    if (typeof task.urgent !== "boolean") {
      const today = TimeNestStore.todayKey();
      task.urgent = !!(task.due && task.due <= today) || Number(task.priority) === 1;
    }
    if (task.nextAction == null) task.nextAction = "";
    if (typeof task.leverage !== "boolean") {
      // Koch 80/20: start with high priority as candidate high-leverage
      task.leverage = Number(task.priority) === 1 || !!task.important;
    }
    if (!task.outcome) task.outcome = ""; // Drucker: outward contribution
    return task;
  }

  function migrateState(state) {
    state.tasks = (state.tasks || []).map(migrateTask);
    if (!state.settings) state.settings = {};
    if (!state.stats) state.stats = { byDay: {}, streak: 0 };
    if (!state.stats.lastWeeklyReview) state.stats.lastWeeklyReview = null;
    if (!state.stats.reviewStreak) state.stats.reviewStreak = 0;
    return state;
  }

  /** Is this a usable GTD next action? */
  function isEngagable(task) {
    return !task.done && (task.status === "next" || !task.status);
  }

  function needsClarify(task) {
    return !task.done && task.status === "inbox";
  }

  /** Drucker: discretionary focus time in minutes over last N days */
  function focusAudit(byDay, days = 7) {
    const out = [];
    const cursor = new Date();
    for (let i = 0; i < days; i++) {
      const key = TimeNestStore.todayKey(cursor);
      const s = byDay[key] || {};
      out.push({
        date: key,
        focusMinutes: s.focusMinutes || 0,
        sessions: s.sessions || 0,
        completed: (s.completedTaskIds || []).length,
      });
      cursor.setDate(cursor.getDate() - 1);
    }
    return out;
  }

  function totalFocus(audit) {
    return audit.reduce((a, d) => a + d.focusMinutes, 0);
  }

  /** Days since last weekly review (GTD) */
  function daysSinceReview(lastIso) {
    if (!lastIso) return 999;
    const a = new Date(lastIso + "T12:00:00");
    const b = new Date();
    return Math.floor((b - a) / 86400000);
  }

  return {
    STATUSES,
    quadrant,
    quadrantMeta,
    migrateTask,
    migrateState,
    isEngagable,
    needsClarify,
    focusAudit,
    totalFocus,
    daysSinceReview,
  };
})();
