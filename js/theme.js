/**
 * TimeNest theme — light / dark, persists + syncs meta theme-color.
 */
const TimeNestTheme = (() => {
  const KEY = "timenest.theme";

  function current() {
    return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }

  function apply(theme) {
    const t = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", t);
    try {
      localStorage.setItem(KEY, t);
    } catch {
      /* ignore */
    }
    const meta = document.getElementById("metaThemeColor");
    if (meta) meta.content = t === "dark" ? "#0e0c0b" : "#e8955a";
    const icon = document.getElementById("themeToggleIcon");
    if (icon) icon.textContent = t === "dark" ? "☀" : "☾";
    const btn = document.getElementById("themeToggle");
    if (btn) btn.title = t === "dark" ? "Switch to light mode" : "Switch to dark mode";
    return t;
  }

  function toggle() {
    return apply(current() === "dark" ? "light" : "dark");
  }

  function init() {
    const saved = (() => {
      try {
        return localStorage.getItem(KEY);
      } catch {
        return null;
      }
    })();
    if (saved === "dark" || saved === "light") apply(saved);
    else
      apply(
        window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light"
      );

    document.getElementById("themeToggle")?.addEventListener("click", () => {
      toggle();
      if (typeof Senko !== "undefined" && Senko.say) {
        Senko.say(current() === "dark" ? "idleSoft" : "idle", "care");
      }
    });

    // Optional: follow OS if user never set preference — only when no KEY
    try {
      if (!localStorage.getItem(KEY) && window.matchMedia) {
        window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => {
          if (!localStorage.getItem(KEY)) apply(e.matches ? "dark" : "light");
        });
      }
    } catch {
      /* ignore */
    }
  }

  return { init, apply, toggle, current };
})();

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => TimeNestTheme.init());
} else {
  TimeNestTheme.init();
}
