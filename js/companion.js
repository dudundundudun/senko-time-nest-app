/**
 * Senko — fox companion for TimeNest.
 * Soft, doting, spoiling… until you neglect what needed doing.
 * Then: blush, pout, crossed arms, and "i-it's not like I care!"
 * Always on stage, big portrait, outfit gallery for the weeb soul.
 */
const Senko = (() => {
  /**
   * Curated slots from your reference pack (+ a few mood variants).
   * Full pack (149) is merged from window.SENKO_GALLERY.
   */
  const CORE_OUTFITS = [
    { id: "cute", name: "Apron", src: "icons/senko/cute.png", group: "daily", sfw: true },
    { id: "idle", name: "Miko", src: "icons/senko/idle.png", group: "daily", sfw: true },
    { id: "care", name: "Caring", src: "icons/senko/care.jpg", group: "mood", sfw: true },
    { id: "celebrate", name: "Yay", src: "icons/senko/celebrate.png", group: "mood", sfw: false },
    { id: "proud", name: "Dress", src: "icons/senko/dress.png", group: "mood", sfw: true },
    { id: "encourage", name: "Cheer", src: "icons/senko/cheer.jpg", group: "mood", sfw: true },
    { id: "flustered", name: "Flustered", src: "icons/senko/flustered.png", group: "mood", sfw: true },
    { id: "pout", name: "Pout", src: "icons/senko/pout.png", group: "mood", sfw: false },
    { id: "nag", name: "Hmph", src: "icons/senko/nag.png", group: "mood", sfw: true },
    { id: "worry", name: "Worry", src: "icons/senko/worry.jpg", group: "mood", sfw: true },
    { id: "cozy", name: "Hoodie", src: "icons/senko/cozy.png", group: "cozy", sfw: false },
    { id: "robe", name: "Robe", src: "icons/senko/robe.png", group: "cozy", sfw: false },
    { id: "lingerie", name: "Lingerie", src: "icons/senko/lingerie.png", group: "spicy", sfw: false },
    { id: "lingerie2", name: "Lingerie 2", src: "icons/senko/lingerie2.png", group: "spicy", sfw: false },
    { id: "bikini", name: "Bikini", src: "icons/senko/bikini.jpg", group: "spicy", sfw: false },
    { id: "base", name: "Base", src: "icons/senko/base.png", group: "spicy", sfw: false },
  ];

  const gallery = Array.isArray(window.SENKO_GALLERY) ? window.SENKO_GALLERY : [];
  const OUTFITS = [
    ...CORE_OUTFITS,
    ...gallery
      .filter((g) => !CORE_OUTFITS.some((c) => c.src === g.src))
      .map((g) => ({ ...g, sfw: false, group: g.group || "ref" })),
  ];

  const MOODS = Object.fromEntries(OUTFITS.map((o) => [o.id, o.src]));

  /** SFW fallbacks when a mood portrait is spicy but still locked. */
  const SFW_MOOD_FALLBACK = {
    celebrate: "encourage",
    pout: "nag",
    proud: "proud",
    flustered: "flustered",
    care: "care",
    encourage: "encourage",
    idle: "idle",
    nag: "nag",
    worry: "worry",
    cozy: "cute",
    robe: "cute",
    lingerie: "cute",
    lingerie2: "cute",
    bikini: "encourage",
    base: "cute",
  };

  /** Moods that auto-swap to a fun reward outfit sometimes. */
  const REWARD_OUTFITS = {
    celebrate: ["bikini", "lingerie", "celebrate", "lingerie2", "base"],
    proud: ["dress", "lingerie", "bikini", "proud"],
    flustered: ["lingerie", "cozy", "flustered", "robe"],
    care: ["care", "cute", "robe"],
    encourage: ["encourage", "cute", "cheer"],
  };

  const REWARD_OUTFITS_SFW = {
    celebrate: ["encourage", "cute", "proud"],
    proud: ["proud", "dress", "encourage"],
    flustered: ["flustered", "cute", "care"],
    care: ["care", "cute"],
    encourage: ["encourage", "cute", "cheer"],
  };

  /** Default mood when a line kind is used without an explicit mood. */
  const KIND_MOOD = {
    greet: "idle",
    greetMorning: "care",
    greetAfternoon: "encourage",
    greetLate: "nag",
    greetNight: "care",
    taskAdd: "idle",
    taskDone: "celebrate",
    taskDoneAfterNag: "flustered",
    taskUndo: "pout",
    taskDelete: "care",
    goalMet: "proud",
    goalBehind: "pout",
    streak: "celebrate",
    streakBroken: "worry",
    focusStart: "encourage",
    focusDone: "proud",
    focusAbort: "nag",
    breakStart: "care",
    breakDone: "encourage",
    plan: "idle",
    planEmpty: "nag",
    empty: "care",
    overdue: "pout",
    highPriorityLeft: "nag",
    procrastinate: "pout",
    eveningBehind: "worry",
    catchUp: "flustered",
    idle: "care",
    idleSoft: "idle",
    tsundere: "pout",
    tsundereSoft: "flustered",
    proud: "proud",
    encourage: "encourage",
    spoil: "care",
    foxSpirit: "idle",
    tease: "nag",
    midnight: "worry",
    victory: "celebrate",
    comfort: "care",
    spicy: "flustered",
    spicyLocked: "pout",
    spicyUnlock: "flustered",
    sfwOn: "care",
    sfwOnUnlocked: "idle",
    sfwOff: "flustered",
    random: "idle",
  };

  /**
   * Sibling speech patterns for variety (2.5/8 app — no GTD-era kinds).
   */
  const SPEECH_FLAVORS = {
    greet: ["greet", "greet", "foxSpirit", "tease", "spoil"],
    greetMorning: ["greetMorning", "greetMorning", "encourage", "spoil", "idleSoft"],
    greetAfternoon: ["greetAfternoon", "tease", "goalBehind", "encourage"],
    greetLate: ["greetLate", "tsundere", "procrastinate", "tease"],
    greetNight: ["greetNight", "midnight", "comfort", "idleSoft"],
    taskAdd: ["taskAdd", "tease", "idleSoft"],
    taskDone: ["taskDone", "taskDone", "proud", "victory", "spoil"],
    taskDoneAfterNag: ["taskDoneAfterNag", "tsundereSoft", "spoil", "flustered"],
    goalMet: ["goalMet", "victory", "proud", "spicyUnlock"],
    goalBehind: ["goalBehind", "tsundere", "procrastinate"],
    overdue: ["overdue", "tsundere", "nag"],
    focusStart: ["focusStart", "encourage", "plan"],
    focusDone: ["focusDone", "proud", "victory"],
    focusAbort: ["focusAbort", "tsundere", "tease"],
    idle: ["idle", "idleSoft", "foxSpirit", "random", "comfort", "encourage"],
    procrastinate: ["procrastinate", "tsundere", "tease", "goalBehind"],
    empty: ["empty", "spoil", "idleSoft", "comfort"],
    streak: ["streak", "proud", "victory"],
    streakBroken: ["streakBroken", "comfort", "encourage"],
    plan: ["plan", "encourage", "idle"],
  };

  function activeLines() {
    if (typeof NestI18n !== "undefined" && NestI18n.snapshotSenkoEn) {
      NestI18n.snapshotSenkoEn();
    }
    const lang = typeof NestI18n !== "undefined" ? NestI18n.getLang() : "en";
    if (lang === "ru" && window.SENKO_LINES_RU) return window.SENKO_LINES_RU;
    return window.SENKO_LINES_EN || window.SENKO_LINES || { idle: ["…"] };
  }

  function activeOutfitLines() {
    const lang = typeof NestI18n !== "undefined" ? NestI18n.getLang() : "en";
    if (lang === "ru" && window.SENKO_OUTFIT_LINES_RU) return window.SENKO_OUTFIT_LINES_RU;
    return window.SENKO_OUTFIT_LINES_EN || window.SENKO_OUTFIT_LINES || {};
  }

  const lines = activeLines(); // initial; say() re-reads
  const OUTFIT_LINES = activeOutfitLines();

  let lastLine = "";
  let lastKind = "";
  let elImg = null;
  let elLine = null;
  let elCard = null;
  let elOutfitBar = null;
  let elOutfitLabel = null;
  let elSfwToggle = null;
  let elSfwStatus = null;
  /** Tracks whether Senko recently scolded — used for softer "after nag" praise. */
  let nagHeat = 0;
  let lastSituationAt = 0;
  let currentOutfitId = "cute";
  /** When true, mood changes won't steal a user-picked outfit for a bit. */
  let userPinnedUntil = 0;
  /** Safe mode: spicy locked until daily goal (default on). */
  let sfwMode = true;
  /** True after today's goal is met (or safe mode is off). */
  let spicyUnlocked = false;
  let onSfwModeChange = null;

  function isSpicyOutfit(o) {
    if (!o) return false;
    if (o.sfw === true) return false;
    if (o.sfw === false) return true;
    if (o.group === "spicy" || o.group === "ref") return true;
    return false;
  }

  function spicyAllowed() {
    return !sfwMode || spicyUnlocked;
  }

  function visibleOutfits() {
    // Always list all in the bar; locked ones show 🔒 and refuse selection
    return OUTFITS;
  }

  function selectableOutfits() {
    if (spicyAllowed()) return OUTFITS;
    return OUTFITS.filter((o) => !isSpicyOutfit(o));
  }

  function clampToAllowed(id) {
    const o = outfitById(id);
    if (!isSpicyOutfit(o) || spicyAllowed()) return o.id;
    return SFW_MOOD_FALLBACK[id] || "cute";
  }

  function tt(key, fb) {
    return typeof NestI18n !== "undefined" && NestI18n.t ? NestI18n.t(key) : fb;
  }

  function updateSfwStatus() {
    if (!elSfwStatus) return;
    elSfwStatus.classList.remove("is-locked", "is-unlocked", "is-open");
    if (!sfwMode) {
      elSfwStatus.textContent = tt("sfw.open", "✨ All outfits open");
      elSfwStatus.classList.add("is-open");
    } else if (spicyUnlocked) {
      elSfwStatus.textContent = tt("sfw.unlocked", "✨ Unlocked today");
      elSfwStatus.classList.add("is-unlocked");
    } else {
      elSfwStatus.textContent = tt("sfw.locked", "🔒 Locked until goal");
      elSfwStatus.classList.add("is-locked");
    }
    if (elSfwToggle) elSfwToggle.checked = !!sfwMode;
  }

  function setSfwMode(on, opts = {}) {
    sfwMode = !!on;
    updateSfwStatus();
    // Drop spicy portrait if now locked
    if (!spicyAllowed() && isSpicyOutfit(outfitById(currentOutfitId))) {
      applyOutfit("cute", { silent: true });
    } else {
      renderOutfitBar();
    }
    if (typeof onSfwModeChange === "function" && !opts.silent) {
      onSfwModeChange(sfwMode);
    }
    if (!opts.silent) {
      if (sfwMode && !spicyUnlocked) say("sfwOn", "care");
      else if (sfwMode && spicyUnlocked) say("sfwOnUnlocked", "idle");
      else say("sfwOff", "flustered");
    }
  }

  function setSpicyUnlocked(on, opts = {}) {
    const was = spicyUnlocked;
    spicyUnlocked = !!on;
    updateSfwStatus();
    renderOutfitBar();
    if (opts.announce && spicyUnlocked && !was && sfwMode) {
      say("spicyUnlock", "flustered");
      const reward = pick(["bikini", "lingerie", "lingerie2", "cozy", "robe"]);
      applyOutfit(reward, { pin: true, silent: true });
    }
  }

  function setLineOnly(text) {
    lastLine = text;
    if (elLine) {
      elLine.style.opacity = "0";
      setTimeout(() => {
        elLine.textContent = text;
        elLine.style.opacity = "1";
      }, 100);
    }
  }

  function init(opts = {}) {
    elImg = document.getElementById("companionImg");
    elLine = document.getElementById("companionLine");
    elCard = document.getElementById("companionCard");
    elOutfitBar = document.getElementById("outfitBar");
    elOutfitLabel = document.getElementById("outfitLabel");
    elSfwToggle = document.getElementById("sfwModeToggle");
    elSfwStatus = document.getElementById("sfwStatus");

    if (typeof opts.sfwMode === "boolean") sfwMode = opts.sfwMode;
    if (typeof opts.spicyUnlocked === "boolean") spicyUnlocked = opts.spicyUnlocked;
    if (typeof opts.onSfwModeChange === "function") onSfwModeChange = opts.onSfwModeChange;

    try {
      const saved = localStorage.getItem("timenest.senko.outfit");
      if (saved && OUTFITS.some((o) => o.id === saved)) currentOutfitId = saved;
      else currentOutfitId = "cute";
    } catch {
      currentOutfitId = "cute";
    }

    currentOutfitId = clampToAllowed(currentOutfitId);
    updateSfwStatus();
    renderOutfitBar();
    applyOutfit(currentOutfitId, { silent: true });

    document.getElementById("outfitPrev")?.addEventListener("click", () => cycleOutfit(-1));
    document.getElementById("outfitNext")?.addEventListener("click", () => cycleOutfit(1));
    document.getElementById("outfitRandom")?.addEventListener("click", () => {
      const pool = selectableOutfits();
      const pickId = pool[Math.floor(Math.random() * pool.length)].id;
      applyOutfit(pickId, { pin: true, announce: true });
    });

    elSfwToggle?.addEventListener("change", () => {
      setSfwMode(elSfwToggle.checked);
    });
  }

  function outfitById(id) {
    return OUTFITS.find((o) => o.id === id) || OUTFITS[0];
  }

  function renderOutfitBar() {
    if (!elOutfitBar) return;
    elOutfitBar.innerHTML = "";
    const allowed = spicyAllowed();
    visibleOutfits().forEach((o) => {
      const locked = isSpicyOutfit(o) && !allowed;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `outfit-thumb${o.id === currentOutfitId ? " active" : ""}${locked ? " is-locked" : ""}`;
      btn.title = locked ? `${o.name} — finish daily goal to unlock` : o.name;
      btn.setAttribute("role", "option");
      btn.setAttribute("aria-selected", o.id === currentOutfitId ? "true" : "false");
      btn.setAttribute("aria-disabled", locked ? "true" : "false");
      btn.style.backgroundImage = `url("${o.src.replace(/"/g, "%22")}")`;
      btn.style.backgroundSize = "cover";
      btn.style.backgroundPosition = "top center";
      btn.addEventListener("click", () => {
        if (locked) {
          say("spicyLocked", "pout");
          applyOutfit("nag", { silent: true });
          return;
        }
        applyOutfit(o.id, { pin: true, announce: true });
      });
      elOutfitBar.appendChild(btn);
    });
  }

  function applyOutfit(id, opts = {}) {
    let o = outfitById(id);
    if (isSpicyOutfit(o) && !spicyAllowed() && !opts.force) {
      if (opts.announce) say("spicyLocked", "pout");
      o = outfitById(clampToAllowed(id));
    }
    currentOutfitId = o.id;
    if (opts.pin) userPinnedUntil = Date.now() + 90_000;
    try {
      localStorage.setItem("timenest.senko.outfit", o.id);
    } catch {
      /* ignore */
    }
    if (elImg) {
      elImg.style.opacity = "0.55";
      const next = o.src;
      const img = new Image();
      img.onload = () => {
        elImg.src = next;
        elImg.style.opacity = "1";
      };
      img.onerror = () => {
        elImg.src = next;
        elImg.style.opacity = "1";
      };
      img.src = next;
    }
    if (elOutfitLabel) {
      elOutfitLabel.textContent = o.name + (isSpicyOutfit(o) ? " · ✨" : "");
    }
    renderOutfitBar();

    if (opts.announce && !opts.silent) {
      const OL = activeOutfitLines();
      const L = activeLines();
      const pool =
        OL[o.id] ||
        (o.group === "spicy" || o.group === "ref" ? L.spicy || L.tsundereSoft : null) ||
        (o.group === "cozy" ? OL.cozy || OL.robe : null) ||
        L.tease;
      if (pool) {
        const text = pick(pool, lastLine);
        lastLine = text;
        if (elLine) {
          elLine.style.opacity = "0";
          setTimeout(() => {
            elLine.textContent = text;
            elLine.style.opacity = "1";
          }, 100);
        }
      }
      if (o.group === "spicy" || o.group === "ref") setMoodClass("flustered");
      else if (o.id === "pout" || o.id === "nag") setMoodClass("pout");
      else if (o.id === "celebrate" || o.id === "proud") setMoodClass("celebrate");
    }
    return o;
  }

  function cycleOutfit(dir) {
    const pool = selectableOutfits();
    if (!pool.length) return;
    let i = pool.findIndex((o) => o.id === currentOutfitId);
    if (i < 0) i = 0;
    const next = pool[(i + dir + pool.length) % pool.length];
    applyOutfit(next.id, { pin: true, announce: true });
  }

  function pick(arr, avoid) {
    if (!arr || !arr.length) return "";
    if (arr.length === 1) return arr[0];
    let s;
    let guard = 0;
    do {
      s = arr[Math.floor(Math.random() * arr.length)];
      guard++;
    } while (s === avoid && guard < 10);
    return s;
  }

  function setMoodClass(mood) {
    if (!elCard) return;
    elCard.classList.remove(
      "mood-pout",
      "mood-celebrate",
      "mood-worry",
      "mood-flustered"
    );
    if (mood === "pout" || mood === "nag") elCard.classList.add("mood-pout");
    else if (mood === "celebrate" || mood === "proud") elCard.classList.add("mood-celebrate");
    else if (mood === "worry") elCard.classList.add("mood-worry");
    else if (mood === "flustered") elCard.classList.add("mood-flustered");
  }

  function resolvePortrait(mood, kind) {
    const pinned = Date.now() < userPinnedUntil;
    const rewardKinds = ["goalMet", "streak", "taskDoneAfterNag", "focusDone"];
    const table = spicyAllowed() ? REWARD_OUTFITS : REWARD_OUTFITS_SFW;
    if (rewardKinds.includes(kind) || (!pinned && table[mood])) {
      const pool = table[mood];
      if (pool && Math.random() < (rewardKinds.includes(kind) ? 0.85 : 0.45)) {
        return clampToAllowed(pick(pool));
      }
    }
    if (pinned) return clampToAllowed(currentOutfitId);
    if (MOODS[mood]) return clampToAllowed(mood);
    return clampToAllowed(currentOutfitId);
  }

  function resolveKind(kind) {
    const flavors = SPEECH_FLAVORS[kind];
    if (!flavors || flavors.length < 2 || Math.random() > 0.42) return kind;
    return flavors[Math.floor(Math.random() * flavors.length)];
  }

  function say(kind, mood) {
    const L = activeLines();
    const flavored = resolveKind(kind);
    const pool = L[flavored] || L[kind] || L.idle || ["…"];
    const text = pick(pool, lastLine);
    lastLine = text;
    lastKind = flavored;
    const resolvedMood = mood || KIND_MOOD[flavored] || KIND_MOOD[kind] || "idle";

    if (["overdue", "goalBehind", "procrastinate", "tsundere", "highPriorityLeft", "eveningBehind", "planEmpty", "focusAbort", "tease", "spicyLocked"].includes(flavored) ||
        ["overdue", "goalBehind", "procrastinate", "tsundere", "highPriorityLeft", "eveningBehind", "planEmpty", "focusAbort"].includes(kind)) {
      nagHeat = Math.min(5, nagHeat + 1);
    }
    if (["taskDone", "goalMet", "focusDone", "catchUp", "taskDoneAfterNag", "victory", "spoil", "proud", "spicyUnlock"].includes(flavored) ||
        ["taskDone", "goalMet", "focusDone", "catchUp", "taskDoneAfterNag"].includes(kind)) {
      nagHeat = Math.max(0, nagHeat - 1);
    }

    if (elLine) {
      elLine.style.opacity = "0";
      setTimeout(() => {
        elLine.textContent = text;
        elLine.style.opacity = "1";
      }, 120);
    }

    const portraitId = resolvePortrait(resolvedMood, kind);
    applyOutfit(portraitId, { silent: true });
    setMoodClass(resolvedMood);
    return text;
  }

  function hourNow() {
    return new Date().getHours();
  }

  function greet(ctx = {}) {
    const h = hourNow();
    if (ctx.overdueCount > 0 || (ctx.goalBehind && (ctx.openCount || 0) > 0 && h >= 12)) {
      return say("greetLate", "nag");
    }
    if (h >= 5 && h < 11) return say("greetMorning", "care");
    if (h >= 11 && h < 17) return say("greetAfternoon", "encourage");
    if (h >= 17 && h < 21) {
      return say(ctx.goalBehind ? "eveningBehind" : "greet", ctx.goalBehind ? "worry" : "idle");
    }
    if (h >= 21 || h < 5) return say("greetNight", "care");
    return say("greet", "idle");
  }

  /**
   * Situation snapshot from the app.
   * @param {object} ctx
   * @param {number} ctx.overdueCount
   * @param {number} ctx.openCount
   * @param {number} ctx.highPriorityOpen
   * @param {number} ctx.doneToday
   * @param {number} ctx.goalTarget
   * @param {boolean} ctx.goalMet
   * @param {number} ctx.blocksToday
   * @param {number} ctx.sessionsToday
   * @param {boolean} ctx.streakBroken
   * @param {boolean} [ctx.force]
   */
  function reactToSituation(ctx = {}) {
    const now = Date.now();
    if (!ctx.force && now - lastSituationAt < 45_000) return null;
    lastSituationAt = now;

    const goalBehind = !ctx.goalMet && (ctx.doneToday || 0) < (ctx.goalTarget || 3);
    const h = hourNow();

    if (ctx.streakBroken) return say("streakBroken", "worry");
    if ((ctx.overdueCount || 0) > 0) {
      // mix pure overdue with tsundere
      return Math.random() < 0.45 ? say("tsundere", "pout") : say("overdue", "pout");
    }
    if ((ctx.highPriorityOpen || 0) > 0 && goalBehind) {
      return say("highPriorityLeft", "nag");
    }
    if (h >= 17 && goalBehind && (ctx.openCount || 0) > 0) {
      return say("eveningBehind", "worry");
    }
    if (goalBehind && (ctx.openCount || 0) > 0 && (ctx.sessionsToday || 0) === 0 && h >= 12) {
      return Math.random() < 0.5 ? say("procrastinate", "pout") : say("goalBehind", "nag");
    }
    if (goalBehind && (ctx.openCount || 0) > 0) {
      return say("goalBehind", "pout");
    }
    if ((ctx.blocksToday || 0) === 0 && (ctx.openCount || 0) >= 3) {
      return say("planEmpty", "nag");
    }
    if ((ctx.openCount || 0) === 0) return say("empty", "care");
    const ambient = [
      "idle",
      "idleSoft",
      "encourage",
      "tease",
      "foxSpirit",
      "random",
      "comfort",
      "plan",
    ];
    return say(ambient[Math.floor(Math.random() * ambient.length)], Math.random() < 0.5 ? "care" : "encourage");
  }

  function onTaskDone(opts = {}) {
    if (opts.goalJustMet) {
      // Unlock first so reward portraits can go spicy
      setSpicyUnlocked(true, { announce: false });
      if (sfwMode) {
        // flavor system may pick spicyUnlock or goalMet
        return Math.random() < 0.45 ? say("spicyUnlock", "flustered") : say("goalMet", "proud");
      }
      return say("goalMet", "proud");
    }
    if (opts.streakUp) return say("streak", "celebrate");
    if (nagHeat > 0 || opts.wasOverdue || opts.afterNag) {
      return say("taskDoneAfterNag", "flustered");
    }
    return say("taskDone", Math.random() < 0.35 ? "proud" : "celebrate");
  }

  function onIdleTick(ctx) {
    if (ctx.timerRunning) return null;
    return reactToSituation({ ...ctx, force: true });
  }

  function wasNagging() {
    return nagHeat > 0;
  }

  /**
   * Roast / care based on NestCondition.analyze()
   * Mean-cute fox wife: wants you fit, sharp, not a soft failure.
   */
  function commentCondition(analysis, opts = {}) {
    const C = typeof NestCondition !== "undefined" ? NestCondition : null;
    let kind = "condEmpty";
    let mood = "nag";
    if (C && analysis) {
      kind = C.senkoKind(analysis);
      mood = C.senkoMood(kind);
    }
    // severity bumps nag heat so later praise softens
    if (analysis?.severity >= 2) nagHeat = Math.min(5, nagHeat + 1);
    if (analysis?.severity === 0) nagHeat = Math.max(0, nagHeat - 1);

    const text = say(kind, opts.mood || mood);
    return { kind, mood: opts.mood || mood, text, analysis };
  }

  /** Free-form line (app-driven day clock, etc.) + optional mood portrait */
  function speak(text, mood) {
    if (text) setLineOnly(String(text));
    if (mood) {
      setMoodClass(mood);
      const portraitId = resolvePortrait(mood, "idle");
      applyOutfit(portraitId, { silent: true });
    }
    return text;
  }

  return {
    init,
    say,
    speak,
    greet,
    reactToSituation,
    onTaskDone,
    onIdleTick,
    wasNagging,
    commentCondition,
    applyOutfit,
    cycleOutfit,
    setSfwMode,
    setSpicyUnlocked,
    spicyAllowed,
    isSpicyOutfit,
    OUTFITS,
    MOODS,
    lines,
  };
})();

// Back-compat if anything still calls Senna
const Senna = Senko;
