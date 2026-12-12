/**
 * TimeNest modes (skins) — home tab + companion presentation.
 * Shell is always: topbar · companion · primary nav · stage · More.
 */
const NestSkins = (() => {
  const KEY = "timenest.skin";

  /**
   * companion: "strip" | "stage" | "off"
   * primaryTabs: shown in main nav (plus More)
   */
  const SKINS = {
    minifox: {
      id: "minifox",
      nameKey: "skin.minifox.name",
      blurbKey: "skin.minifox.blurb",
      home: "today",
      companion: "strip",
      primaryTabs: ["today", "focus", "day"],
    },
    minimal: {
      id: "minimal",
      nameKey: "skin.minimal.name",
      blurbKey: "skin.minimal.blurb",
      home: "today",
      companion: "off",
      primaryTabs: ["today", "focus", "day"],
    },
    today: {
      id: "today",
      nameKey: "skin.today.name",
      blurbKey: "skin.today.blurb",
      home: "today",
      companion: "strip",
      primaryTabs: ["today", "focus", "day"],
    },
    full: {
      id: "full",
      nameKey: "skin.full.name",
      blurbKey: "skin.full.blurb",
      home: "day",
      companion: "stage",
      primaryTabs: ["today", "focus", "day"],
    },
    library: {
      id: "library",
      nameKey: "skin.library.name",
      blurbKey: "skin.library.blurb",
      home: "books",
      companion: "strip",
      primaryTabs: ["today", "focus", "books"],
    },
    den: {
      id: "den",
      nameKey: "skin.den.name",
      blurbKey: "skin.den.blurb",
      home: "today",
      companion: "strip",
      primaryTabs: ["today", "focus", "condition"],
    },
  };

  let current = "minifox";
  let onChange = null;

  function list() {
    return Object.values(SKINS);
  }

  function get(id) {
    return SKINS[id] || SKINS.minifox;
  }

  function getId() {
    return current;
  }

  function load() {
    try {
      const s = localStorage.getItem(KEY);
      if (s && SKINS[s]) current = s;
      else current = "minifox";
    } catch {
      current = "minifox";
    }
    return current;
  }

  function apply(id, opts = {}) {
    const skin = get(id);
    current = skin.id;
    try {
      localStorage.setItem(KEY, current);
    } catch {
      /* ignore */
    }

    document.documentElement.setAttribute("data-skin", current);
    document.documentElement.setAttribute("data-companion", skin.companion || "strip");
    document.body.classList.toggle("companion-off", skin.companion === "off");
    document.body.classList.toggle("companion-stage", skin.companion === "stage");
    document.body.classList.toggle("companion-strip", skin.companion === "strip" || !skin.companion);

    // Primary tab visibility (library/den promote books/condition into main nav)
    const primary = skin.primaryTabs || ["today", "focus", "day"];
    document.querySelectorAll(".primary-tabs .tab[data-tab]").forEach((tab) => {
      if (tab.classList.contains("tab-more") || tab.id === "moreMenuBtn") return;
      const name = tab.dataset.tab;
      if (!name) return;
      const isPrimary = primary.includes(name);
      tab.hidden = !isPrimary;
      tab.classList.toggle("is-secondary", !isPrimary);
    });

    // More grid: dim items already in primary nav
    document.querySelectorAll("#moreGrid .more-item").forEach((btn) => {
      const t = btn.dataset.moreTab;
      const inPrimary = primary.includes(t);
      btn.classList.toggle("is-primary-mode", inPrimary);
      btn.hidden = inPrimary;
    });

    const sel = document.getElementById("skinSelect");
    if (sel && sel.value !== current) sel.value = current;

    const blurb = document.getElementById("skinBlurb");
    if (blurb) {
      blurb.hidden = true; // shell is self-explanatory
    }

    if (typeof onChange === "function" && !opts.silent) {
      onChange(skin, opts);
    }
    return skin;
  }

  function setOnChange(fn) {
    onChange = fn;
  }

  function fillSelect(selectEl) {
    if (!selectEl) return;
    const t = (k) => (typeof NestI18n !== "undefined" ? NestI18n.t(k) : k);
    selectEl.innerHTML = list()
      .map((s) => `<option value="${s.id}">${escapeHtml(t(s.nameKey))}</option>`)
      .join("");
    selectEl.value = current;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function init() {
    load();
    apply(current, { silent: true });
    fillSelect(document.getElementById("skinSelect"));
    document.getElementById("skinSelect")?.addEventListener("change", (e) => {
      apply(e.target.value, { user: true });
    });
  }

  return {
    SKINS,
    list,
    get,
    getId,
    load,
    apply,
    setOnChange,
    fillSelect,
    init,
  };
})();
