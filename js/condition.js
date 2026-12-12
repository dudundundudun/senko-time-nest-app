/**
 * Condition / vitals helpers — track body + mind over time.
 */
const NestCondition = (() => {
  const SCALES = {
    energy: { min: 1, max: 5, label: "Energy" },
    mood: { min: 1, max: 5, label: "Mood" },
    stress: { min: 1, max: 5, label: "Stress", invert: true }, // lower better
    focus: { min: 1, max: 5, label: "Focus clarity" },
    anxiety: { min: 1, max: 5, label: "Anxiety", invert: true },
    body: { min: 1, max: 5, label: "Body feel" },
  };

  function emptyLog(date) {
    return {
      date,
      weightKg: null,
      sleepHours: null,
      sleepQuality: null, // 1-5
      energy: null,
      mood: null,
      stress: null,
      focus: null,
      anxiety: null,
      body: null,
      steps: null,
      exerciseMin: null,
      waterGlasses: null,
      caffeine: null,
      alcohol: null,
      notes: "",
      thoughtNotes: "",
      updatedAt: Date.now(),
    };
  }

  function kgToLb(kg) {
    return kg == null || kg === "" ? null : Math.round(Number(kg) * 2.20462 * 10) / 10;
  }
  function lbToKg(lb) {
    return lb == null || lb === "" ? null : Math.round((Number(lb) / 2.20462) * 100) / 100;
  }
  function cmToFtIn(cm) {
    if (cm == null || cm === "") return { ft: "", in: "" };
    const totalIn = Number(cm) / 2.54;
    const ft = Math.floor(totalIn / 12);
    const inches = Math.round(totalIn - ft * 12);
    return { ft, in: inches };
  }
  function ftInToCm(ft, inches) {
    const f = Number(ft) || 0;
    const i = Number(inches) || 0;
    if (!f && !i) return null;
    return Math.round((f * 12 + i) * 2.54 * 10) / 10;
  }

  function bmi(weightKg, heightCm) {
    if (!weightKg || !heightCm) return null;
    const m = heightCm / 100;
    if (m <= 0) return null;
    return Math.round((weightKg / (m * m)) * 10) / 10;
  }

  function bmiLabel(b) {
    if (b == null) return "—";
    if (b < 18.5) return "Underweight range";
    if (b < 25) return "Healthy range (general)";
    if (b < 30) return "Overweight range";
    return "Higher range — track trend, not shame";
  }

  function getLog(state, date) {
    return state.conditionLogs[date] ? { ...emptyLog(date), ...state.conditionLogs[date] } : null;
  }

  function upsertLog(state, date, partial) {
    const prev = state.conditionLogs[date] || emptyLog(date);
    state.conditionLogs[date] = {
      ...prev,
      ...partial,
      date,
      updatedAt: Date.now(),
    };
    return state.conditionLogs[date];
  }

  /** Last N days of logs (including empty days as null) */
  function series(state, days = 28) {
    const out = [];
    const cursor = new Date();
    for (let i = 0; i < days; i++) {
      const key = TimeNestStore.todayKey(cursor);
      out.push({ date: key, log: getLog(state, key) });
      cursor.setDate(cursor.getDate() - 1);
    }
    return out; // newest first
  }

  function values(seriesRows, field) {
    return seriesRows
      .map((r) => (r.log && r.log[field] != null && r.log[field] !== "" ? Number(r.log[field]) : null))
      .filter((v) => v != null && !Number.isNaN(v));
  }

  function avg(nums) {
    if (!nums.length) return null;
    return Math.round((nums.reduce((a, b) => a + b, 0) / nums.length) * 10) / 10;
  }

  function delta(recent, older) {
    if (recent == null || older == null) return null;
    return Math.round((recent - older) * 10) / 10;
  }

  /** Composite "condition index" 0-100 (higher = better) */
  function conditionScore(log) {
    if (!log) return null;
    const parts = [];
    // sleep: ideal ~7-9
    if (log.sleepHours != null) {
      const s = Number(log.sleepHours);
      const sleepScore = s >= 7 && s <= 9 ? 100 : s >= 6 && s <= 10 ? 70 : 40;
      parts.push(sleepScore);
    }
    const scaleMap = [
      ["energy", false],
      ["mood", false],
      ["focus", false],
      ["body", false],
      ["stress", true],
      ["anxiety", true],
      ["sleepQuality", false],
    ];
    scaleMap.forEach(([k, invert]) => {
      if (log[k] != null) {
        let v = ((Number(log[k]) - 1) / 4) * 100;
        if (invert) v = 100 - v;
        parts.push(v);
      }
    });
    if (!parts.length) return null;
    return Math.round(avg(parts));
  }

  function trendSummary(state, days = 14) {
    const rows = series(state, days);
    const half = Math.floor(days / 2);
    const recentRows = rows.slice(0, half);
    const olderRows = rows.slice(half);

    const fields = ["weightKg", "sleepHours", "energy", "mood", "stress", "focus", "anxiety", "body", "exerciseMin", "steps"];
    const out = {};
    fields.forEach((f) => {
      const r = avg(values(recentRows, f));
      const o = avg(values(olderRows, f));
      out[f] = { recent: r, older: o, delta: delta(r, o) };
    });

    const scoresRecent = recentRows.map((r) => conditionScore(r.log)).filter((x) => x != null);
    const scoresOlder = olderRows.map((r) => conditionScore(r.log)).filter((x) => x != null);
    out.score = {
      recent: avg(scoresRecent),
      older: avg(scoresOlder),
      delta: delta(avg(scoresRecent), avg(scoresOlder)),
    };
    return out;
  }

  function sparklinePoints(seriesRows, field, w = 120, h = 36) {
    const chrono = [...seriesRows].reverse(); // oldest → newest
    const vals = chrono.map((r) =>
      r.log && r.log[field] != null && r.log[field] !== "" ? Number(r.log[field]) : null
    );
    const present = vals.filter((v) => v != null);
    if (present.length < 2) return "";
    const min = Math.min(...present);
    const max = Math.max(...present);
    const range = max - min || 1;
    const pts = [];
    vals.forEach((v, i) => {
      if (v == null) return;
      const x = (i / (vals.length - 1 || 1)) * w;
      const y = h - ((v - min) / range) * (h - 4) - 2;
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    });
    return pts.join(" ");
  }

  function scaleTo100(v, invert = false) {
    if (v == null || v === "") return null;
    let n = ((Number(v) - 1) / 4) * 100;
    if (invert) n = 100 - n;
    return Math.max(0, Math.min(100, Math.round(n)));
  }

  /** Mental / head index from today's scales */
  function mindScore(log) {
    if (!log) return null;
    const parts = [
      scaleTo100(log.mood, false),
      scaleTo100(log.stress, true),
      scaleTo100(log.focus, false),
      scaleTo100(log.anxiety, true),
    ].filter((x) => x != null);
    if (!parts.length) return null;
    return Math.round(avg(parts));
  }

  /** Physical-ish: sleep, energy, body feel, light BMI penalty */
  function bodyScore(log, state) {
    if (!log) return null;
    const parts = [];
    if (log.sleepHours != null) {
      const s = Number(log.sleepHours);
      parts.push(s >= 7 && s <= 9 ? 100 : s >= 6 && s <= 10 ? 70 : s >= 5 ? 45 : 25);
    }
    const e = scaleTo100(log.energy, false);
    const b = scaleTo100(log.body, false);
    if (e != null) parts.push(e);
    if (b != null) parts.push(b);
    if (log.sleepQuality != null) parts.push(scaleTo100(log.sleepQuality, false));

    const h = state?.profile?.heightCm;
    if (log.weightKg != null && h) {
      const bmiV = bmi(log.weightKg, h);
      if (bmiV != null) {
        if (bmiV >= 18.5 && bmiV < 25) parts.push(90);
        else if (bmiV < 18.5 || (bmiV >= 25 && bmiV < 30)) parts.push(60);
        else parts.push(40);
      }
    }
    if (!parts.length) return null;
    return Math.round(avg(parts));
  }

  function latestWeight(state) {
    const rows = series(state, 90);
    for (const r of rows) {
      if (r.log?.weightKg != null) return r.log.weightKg;
    }
    return null;
  }

  function gradeFromScore(s) {
    if (s == null) return null;
    if (s >= 85) return "A";
    if (s >= 70) return "B";
    if (s >= 55) return "C";
    if (s >= 40) return "D";
    return "F";
  }

  /**
   * Full analytics snapshot for UI + Senko commentary.
   * @returns {object}
   */
  function analyze(state, date) {
    const day = date || TimeNestStore.todayKey();
    const log = getLog(state, day);
    const trends = trendSummary(state, 14);
    const week = series(state, 7);
    const logsWeek = week.filter((r) => r.log);
    const daysLogged = logsWeek.length;
    const mind = mindScore(log);
    const body = bodyScore(log, state);
    const overall = conditionScore(log);
    const w = log?.weightKg ?? latestWeight(state);
    const h = state?.profile?.heightCm;
    const bmiV = bmi(w, h);
    const flags = [];

    if (!log) {
      return {
        date: day,
        log: null,
        mind: null,
        body: null,
        overall: null,
        grade: null,
        bmi: bmiV,
        flags: ["empty"],
        trends,
        daysLogged,
        weekAvgs: {},
        primary: "empty",
        severity: 0,
      };
    }

    if (log.sleepHours != null) {
      const s = Number(log.sleepHours);
      if (s < 6) flags.push("sleepLow");
      else if (s > 10) flags.push("sleepHigh");
      else if (s >= 7 && s <= 9) flags.push("sleepOk");
    }
    if (log.energy != null && Number(log.energy) <= 2) flags.push("energyLow");
    if (log.mood != null && Number(log.mood) <= 2) flags.push("moodLow");
    if (log.mood != null && Number(log.mood) >= 4) flags.push("moodHigh");
    if (log.stress != null && Number(log.stress) >= 4) flags.push("stressHigh");
    if (log.focus != null && Number(log.focus) <= 2) flags.push("focusLow");
    if (log.focus != null && Number(log.focus) >= 4) flags.push("focusHigh");
    if (trends.weightKg?.delta != null && trends.weightKg.delta >= 0.8) flags.push("weightUp");
    if (trends.weightKg?.delta != null && trends.weightKg.delta <= -0.8) flags.push("weightDown");
    if (bmiV != null && bmiV >= 30) flags.push("bmiHigh");
    else if (bmiV != null && bmiV >= 25) flags.push("bmiSoft");
    else if (bmiV != null && bmiV >= 18.5 && bmiV < 25) flags.push("bmiOk");
    if (trends.score?.delta != null && trends.score.delta <= -8) flags.push("declining");
    if (trends.score?.delta != null && trends.score.delta >= 8) flags.push("improving");
    if (overall != null && overall >= 80) flags.push("solid");
    if (overall != null && overall < 45) flags.push("wrecked");
    if (mind != null && mind < 45) flags.push("mindRough");
    if (body != null && body < 45) flags.push("bodyRough");

    const weekAvgs = {
      sleep: avg(values(week, "sleepHours")),
      energy: avg(values(week, "energy")),
      mood: avg(values(week, "mood")),
      stress: avg(values(week, "stress")),
      focus: avg(values(week, "focus")),
      score: avg(week.map((r) => conditionScore(r.log)).filter((x) => x != null)),
    };

    // Primary issue for Senko roast priority
    const priority = [
      "empty",
      "wrecked",
      "bmiHigh",
      "sleepLow",
      "stressHigh",
      "moodLow",
      "energyLow",
      "focusLow",
      "bodyRough",
      "mindRough",
      "weightUp",
      "bmiSoft",
      "declining",
      "improving",
      "solid",
      "sleepOk",
      "bmiOk",
    ];
    let primary = "neutral";
    for (const p of priority) {
      if (flags.includes(p)) {
        primary = p;
        break;
      }
    }
    if (primary === "neutral" && overall != null) {
      primary = overall >= 70 ? "solid" : overall >= 50 ? "neutral" : "wrecked";
    }

    let severity = 1;
    if (["wrecked", "bmiHigh", "sleepLow", "stressHigh", "moodLow"].includes(primary)) severity = 3;
    else if (["energyLow", "focusLow", "bodyRough", "mindRough", "weightUp", "bmiSoft", "declining"].includes(primary))
      severity = 2;
    else if (["solid", "improving", "bmiOk", "sleepOk", "moodHigh", "focusHigh"].includes(primary)) severity = 0;

    return {
      date: day,
      log,
      mind,
      body,
      overall,
      grade: gradeFromScore(overall),
      mindGrade: gradeFromScore(mind),
      bodyGrade: gradeFromScore(body),
      bmi: bmiV,
      weightKg: w,
      flags,
      trends,
      daysLogged,
      weekAvgs,
      primary,
      severity,
    };
  }

  /** Map analysis → Senko speech kind */
  function senkoKind(analysis) {
    if (!analysis || analysis.primary === "empty") return "condEmpty";
    const map = {
      wrecked: "condWrecked",
      bmiHigh: "condWeight",
      bmiSoft: "condSoft",
      weightUp: "condWeight",
      sleepLow: "condSleep",
      stressHigh: "condStress",
      moodLow: "condMood",
      energyLow: "condEnergy",
      focusLow: "condFocus",
      bodyRough: "condBody",
      mindRough: "condMind",
      declining: "condDecline",
      improving: "condImprove",
      solid: "condGreat",
      sleepOk: "condOk",
      bmiOk: "condOk",
      moodHigh: "condGreat",
      focusHigh: "condGreat",
      neutral: "condOk",
    };
    return map[analysis.primary] || "condOk";
  }

  function senkoMood(kind) {
    const moods = {
      condEmpty: "nag",
      condWrecked: "nag",
      condWeight: "pout",
      condSoft: "nag",
      condSleep: "worry",
      condStress: "worry",
      condMood: "care",
      condEnergy: "nag",
      condFocus: "nag",
      condBody: "pout",
      condMind: "worry",
      condDecline: "nag",
      condImprove: "proud",
      condGreat: "proud",
      condOk: "care",
    };
    return moods[kind] || "care";
  }

  return {
    SCALES,
    emptyLog,
    kgToLb,
    lbToKg,
    cmToFtIn,
    ftInToCm,
    bmi,
    bmiLabel,
    getLog,
    upsertLog,
    series,
    values,
    avg,
    conditionScore,
    mindScore,
    bodyScore,
    trendSummary,
    sparklinePoints,
    analyze,
    senkoKind,
    senkoMood,
    gradeFromScore,
    latestWeight,
  };
})();
