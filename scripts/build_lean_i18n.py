"""Build lean js/i18n.js with only keys the live app needs (from fat i18n.js)."""
import json
import re
from pathlib import Path

root = Path(__file__).resolve().parents[1]
text = (root / "js" / "i18n.js").read_text(encoding="utf-8")


def parse_lang_block(lang: str) -> dict:
    m = re.search(rf"\n\s*{lang}:\s*\{{", text)
    if not m:
        return {}
    start = m.end() - 1
    depth = 0
    i = start
    while i < len(text):
        c = text[i]
        if c == "{":
            depth += 1
        elif c == "}":
            depth -= 1
            if depth == 0:
                block = text[start : i + 1]
                break
        i += 1
    else:
        return {}
    d = {}
    for km in re.finditer(r'"([^"\\]+)"\s*:\s*"((?:\\.|[^"\\])*)"', block):
        raw = km.group(2)
        try:
            d[km.group(1)] = json.loads('"' + raw + '"')
        except Exception:
            d[km.group(1)] = raw.encode("utf-8").decode("unicode_escape")
    for km in re.finditer(r'"([^"\\]+)"\s*:\s*`([\s\S]*?)`', block):
        d[km.group(1)] = km.group(2)
    return d


en = parse_lang_block("en")
ru = parse_lang_block("ru")

used = set()
html = (root / "index.html").read_text(encoding="utf-8")
for m in re.finditer(r'data-i18n(?:-html|-placeholder|-title|-aria)?="([^"]+)"', html):
    used.add(m.group(1))

skip = {"app.js", "frameworks.js", "i18n.js", "i18n-25.js", "senko-wisdom.js", "senko-condition.js"}
for p in (root / "js").glob("*.js"):
    if p.name in skip:
        continue
    t = p.read_text(encoding="utf-8", errors="replace")
    for m in re.finditer(r"""(?:^|[^.\w])t\(\s*['"]([^'"]+)['"]""", t):
        used.add(m.group(1))
    for m in re.finditer(r"""NestI18n\.t\(\s*['"]([^'"]+)['"]""", t):
        used.add(m.group(1))

# Always keep shared shell keys
used.update(
    {
        "companion.name",
        "theme.light",
        "theme.dark",
        "lang.toggle",
        "lang.toggleTitle",
        "sfw.label",
        "sfw.title",
        "sfw.locked",
        "sfw.unlocked",
        "sfw.open",
        "sfw.help",
        "outfit.surprise",
        "senko.defaultLine",
        "goal.count",
        "goal.title",
        "goal.howMany",
        "goal.help",
        "footer",
        "notify.focusDone",
        "notify.breakDone",
        "focus.workLong",
        "focus.workShort",
        "focus.break",
        "bmi.under",
        "bmi.ok",
        "bmi.over",
        "bmi.high",
        "health.bmiEmpty",
        "health.bmiLine",
        "health.scoreTitle",
        "health.scoreBlurb",
        "health.scoreBlurbEmpty",
        "health.trendNeed",
        "health.trendUp",
        "health.trendDown",
        "health.trendFlat",
        "health.profile",
        "health.name",
        "health.units",
        "health.metric",
        "health.imperial",
        "health.heightCm",
        "health.sleepGoal",
        "health.baseline",
        "health.saveProfile",
        "health.checkin",
        "health.weightKg",
        "health.sleepH",
        "health.energy",
        "health.mood",
        "health.stress",
        "health.focus",
        "health.thoughts",
        "health.saveCheckin",
        "health.history",
        "health.historyEmpty",
        "health.spark.weight",
        "health.spark.sleep",
        "health.spark.energy",
        "health.spark.mood",
        "health.spark.stress",
        "health.spark.focus",
        "health.spark.need",
        "fb.fab",
        "fb.title",
        "fb.help",
        "fb.kind",
        "fb.kindText",
        "fb.kindTr",
        "fb.kindUi",
        "fb.kindBug",
        "fb.kindOther",
        "fb.where",
        "fb.wherePh",
        "fb.wrong",
        "fb.wrongPh",
        "fb.better",
        "fb.betterPh",
        "fb.note",
        "fb.notePh",
        "fb.list",
        "fb.cancel",
        "fb.save",
        "fb.listTitle",
        "fb.listHelp",
        "fb.export",
        "fb.clearFixed",
        "fb.close",
        "fb.empty",
        "fb.saved",
        "fb.markFixed",
        "fb.reopen",
        "fb.delete",
        "fb.ctx",
        "fb.statusOpen",
        "fb.statusFixed",
        "res.time",
        "res.energy",
        "res.money",
        "res.status",
    }
)

i25 = (root / "js" / "i18n-25.js").read_text(encoding="utf-8")
i25_keys = set(re.findall(r'"([^"\\]+)"\s*:', i25))

core_en = {}
core_ru = {}
missing = []
for k in sorted(used):
    if k in ("res.",) or k.endswith("."):
        continue
    # Prefer keeping shared shell in core even if i18n-25 also has them (i18n-25 wins on merge)
    if k in en:
        core_en[k] = en[k]
    elif k not in i25_keys:
        missing.append(("en", k))
    if k in ru:
        core_ru[k] = ru[k]
    elif k not in i25_keys and k in en:
        # use en as fallback later in engine
        pass
    elif k not in i25_keys:
        missing.append(("ru", k))

# Manual fallbacks for missing critical keys
manual_en = {
    "companion.name": "Senko",
    "theme.light": "Switch to dark mode",
    "theme.dark": "Switch to light mode",
}
manual_ru = {
    "companion.name": "Сэнко",
    "theme.light": "Тёмная тема",
    "theme.dark": "Светлая тема",
}
for k, v in manual_en.items():
    core_en.setdefault(k, v)
for k, v in manual_ru.items():
    core_ru.setdefault(k, v)

out_path = root / "js" / "i18n.js"
header = """/**
 * TimeNest i18n engine + lean shared strings.
 * App-specific 2.5/8 / books / skins copy lives in i18n-25.js (merged after this).
 * GTD-era dictionary was removed (dead code cleanup).
 */
const NestI18n = (() => {
  const KEY = "timenest.lang";
  let lang = "en";

  const dict = {
    en: %s,
    ru: %s,
  };

  function t(key, vars) {
    const table = dict[lang] || dict.en;
    let s = table[key] ?? dict.en[key] ?? key;
    if (vars && typeof s === "string") {
      Object.keys(vars).forEach((k) => {
        s = s.replace(new RegExp(`\\\\{${k}\\\\}`, "g"), String(vars[k]));
      });
    }
    return s;
  }

  function getLang() {
    return lang;
  }

  function setLang(next, opts = {}) {
    lang = next === "ru" ? "ru" : "en";
    try {
      localStorage.setItem(KEY, lang);
    } catch {
      /* ignore */
    }
    document.documentElement.lang = lang === "ru" ? "ru" : "en";
    applyDom();
    if (typeof window.__onLangChange === "function" && !opts.silent) {
      window.__onLangChange(lang);
    }
    return lang;
  }

  function applyDom() {
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (!key) return;
      el.textContent = t(key);
    });
    document.querySelectorAll("[data-i18n-html]").forEach((el) => {
      const key = el.getAttribute("data-i18n-html");
      if (!key) return;
      el.innerHTML = t(key);
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      if (key) el.setAttribute("placeholder", t(key));
    });
    document.querySelectorAll("[data-i18n-title]").forEach((el) => {
      const key = el.getAttribute("data-i18n-title");
      if (key) el.setAttribute("title", t(key));
    });
    document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
      const key = el.getAttribute("data-i18n-aria");
      if (key) el.setAttribute("aria-label", t(key));
    });

    const guide = document.getElementById("guideBody");
    if (guide) {
      guide.innerHTML = t("guide.html");
    }

    const langBtn = document.getElementById("langToggleLabel");
    if (langBtn) langBtn.textContent = t("lang.toggle");
    const langToggle = document.getElementById("langToggle");
    if (langToggle) langToggle.title = t("lang.toggleTitle");

    if (window.TimeNestTheme) {
      const dark = document.documentElement.getAttribute("data-theme") === "dark";
      const tb = document.getElementById("themeToggle");
      if (tb) tb.title = dark ? t("theme.dark") : t("theme.light");
    }
  }

  function init() {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved === "ru" || saved === "en") lang = saved;
    } catch {
      /* ignore */
    }
    document.documentElement.lang = lang === "ru" ? "ru" : "en";
    applyDom();

    document.getElementById("langToggle")?.addEventListener("click", () => {
      setLang(lang === "ru" ? "en" : "ru");
    });
  }

  function snapshotSenkoEn() {
    if (!window.SENKO_LINES_EN && window.SENKO_LINES) {
      window.SENKO_LINES_EN = window.SENKO_LINES;
    }
    if (!window.SENKO_OUTFIT_LINES_EN && window.SENKO_OUTFIT_LINES) {
      window.SENKO_OUTFIT_LINES_EN = window.SENKO_OUTFIT_LINES;
    }
  }

  return { t, getLang, setLang, applyDom, init, snapshotSenkoEn, dict };
})();

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => NestI18n.init());
} else {
  NestI18n.init();
}
""" % (
    json.dumps(core_en, ensure_ascii=False, indent=2),
    json.dumps(core_ru, ensure_ascii=False, indent=2),
)

# Fix the accidental double-escape in template - I used \\\\ in the f-string wrong
# The header used %s so the function t has broken regex. Fix after write.
header = header.replace(
    "s = s.replace(new RegExp(`\\\\\\\\{${k}\\\\\\\\}`, \"g\"), String(vars[k]));",
    "s = s.replace(new RegExp(`\\\\{${k}\\\\}`, \"g\"), String(vars[k]));",
)
# Actually we need: new RegExp(`\\{${k}\\}`, "g") in the JS source
# In Python string for writing file: "s = s.replace(new RegExp(`\\\\{${k}\\\\}`, \"g\"), String(vars[k]));"

out_path.write_text(header, encoding="utf-8")
# post-fix the replace line properly
fixed = out_path.read_text(encoding="utf-8")
fixed = re.sub(
    r"s = s\.replace\(new RegExp\(`.*?`.*?\)",
    's = s.replace(new RegExp(`\\\\{${k}\\\\}`, "g")',
    fixed,
    count=1,
)
out_path.write_text(fixed, encoding="utf-8")

print("Wrote", out_path)
print("core_en", len(core_en), "core_ru", len(core_ru))
print("missing sample", missing[:15], "n=", len(missing))
print("old i18n size was large; new size", out_path.stat().st_size)
