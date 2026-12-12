"""Build lean i18n.js from fat backup, supporting single- and double-quoted entries."""
import json
import re
from pathlib import Path

root = Path(__file__).resolve().parents[1]
fat = root / "js" / "i18n.fat.backup.js"
if not fat.exists():
    fat = Path(r"C:\Users\Alexey\time-nest-backup-2026-07-09_0859\js\i18n.js")
text = fat.read_text(encoding="utf-8")


def parse_lang_block(lang: str) -> dict:
    m = re.search(rf"\n\s*{lang}:\s*\{{", text)
    if not m:
        return {}
    start = m.end() - 1
    depth = 0
    block = ""
    for i in range(start, len(text)):
        if text[i] == "{":
            depth += 1
        elif text[i] == "}":
            depth -= 1
            if depth == 0:
                block = text[start : i + 1]
                break
    d = {}

    def unesc(v: str) -> str:
        try:
            return json.loads('"' + v.replace("\n", "\\n").replace("\r", "") + '"')
        except Exception:
            return (
                v.replace("\\n", "\n")
                .replace("\\t", "\t")
                .replace('\\"', '"')
                .replace("\\'", "'")
            )

    # "key": "value"
    for km in re.finditer(r'"([^"\\]+)"\s*:\s*"((?:\\.|[^"\\])*)"', block):
        d[km.group(1)] = unesc(km.group(2))
    # 'key': 'value'
    for km in re.finditer(r"'([^'\\]+)'\s*:\s*'((?:\\.|[^'\\])*)'", block):
        d[km.group(1)] = unesc(km.group(2))
    # "key": 'value'
    for km in re.finditer(r"\"([^\"\\]+)\"\s*:\s*'((?:\\.|[^'\\])*)'", block):
        d[km.group(1)] = unesc(km.group(2))
    # 'key': "value"
    for km in re.finditer(r"'([^'\\]+)'\s*:\s*\"((?:\\.|[^\"\\])*)\"", block):
        d[km.group(1)] = unesc(km.group(2))
    # backticks
    for km in re.finditer(r"[\"']([^\"'\\]+)[\"']\s*:\s*`([\s\S]*?)`", block):
        d[km.group(1)] = km.group(2)
    return d


en = parse_lang_block("en")
ru = parse_lang_block("ru")
print("parsed", len(en), len(ru))

used = set()
html = (root / "index.html").read_text(encoding="utf-8")
for m in re.finditer(r'data-i18n(?:-html|-placeholder|-title|-aria)?="([^"]+)"', html):
    used.add(m.group(1))
skip = {"app.js", "frameworks.js", "i18n.js", "i18n-25.js", "senko-wisdom.js"}
for p in (root / "js").glob("*.js"):
    if p.name in skip:
        continue
    t = p.read_text(encoding="utf-8", errors="replace")
    for m in re.finditer(r"""(?:^|[^.\w])t\(\s*['"]([^'"]+)['"]""", t):
        used.add(m.group(1))
    for m in re.finditer(r"""NestI18n\.t\(\s*['"]([^'"]+)['"]""", t):
        used.add(m.group(1))

extras = """
companion.name theme.light theme.dark lang.toggle lang.toggleTitle
sfw.label sfw.title sfw.locked sfw.unlocked sfw.open sfw.help outfit.surprise senko.defaultLine
goal.count goal.title goal.howMany goal.help footer
notify.focusDone notify.breakDone focus.workLong focus.workShort focus.break focus.title focus.start focus.pause focus.reset focus.sessions focus.minutes focus.intro focus.tip
bmi.under bmi.ok bmi.over bmi.high
health.bmiEmpty health.bmiLine health.scoreTitle health.scoreBlurb health.scoreBlurbEmpty
health.trendNeed health.trendUp health.trendDown health.trendFlat
health.profile health.name health.units health.metric health.imperial health.heightCm health.sleepGoal health.baseline health.saveProfile
health.checkin health.weightKg health.sleepH health.energy health.mood health.stress health.focus health.thoughts health.saveCheckin
health.history health.historyEmpty
health.spark.weight health.spark.sleep health.spark.energy health.spark.mood health.spark.stress health.spark.focus health.spark.need
fb.fab fb.title fb.help fb.kind fb.kindText fb.kindTr fb.kindUi fb.kindBug fb.kindOther
fb.where fb.wherePh fb.wrong fb.wrongPh fb.better fb.betterPh fb.note fb.notePh
fb.list fb.cancel fb.save fb.listTitle fb.listHelp fb.export fb.clearFixed fb.close fb.empty fb.saved
fb.markFixed fb.reopen fb.delete fb.ctx fb.statusOpen fb.statusFixed
res.time res.energy res.money res.status
""".split()
used.update(extras)

core_en = {k: en[k] for k in sorted(used) if k in en}
core_ru = {k: ru[k] for k in sorted(used) if k in ru}
# ensure companion
core_en.setdefault("companion.name", "Senko")
core_ru.setdefault("companion.name", "Сэнко")
core_en.setdefault("theme.light", "Switch to dark mode")
core_en.setdefault("theme.dark", "Switch to light mode")
core_ru.setdefault("theme.light", "Тёмная тема")
core_ru.setdefault("theme.dark", "Светлая тема")

print("core", len(core_en), len(core_ru))

engine = r'''/**
 * TimeNest i18n engine + lean shared strings.
 * Feature copy (2.5/8, books, skins, today) lives in i18n-25.js and merges over this.
 * GTD-era dictionary removed (dead code cleanup).
 */
const NestI18n = (() => {
  const KEY = "timenest.lang";
  let lang = "en";

  const dict = {
    en: __EN__,
    ru: __RU__,
  };

  function t(key, vars) {
    const table = dict[lang] || dict.en;
    let s = table[key] ?? dict.en[key] ?? key;
    if (vars && typeof s === "string") {
      Object.keys(vars).forEach((k) => {
        s = s.replace(new RegExp("\\{" + k + "\\}", "g"), String(vars[k]));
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
    if (guide) guide.innerHTML = t("guide.html");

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
'''

out = engine.replace("__EN__", json.dumps(core_en, ensure_ascii=False, indent=2)).replace(
    "__RU__", json.dumps(core_ru, ensure_ascii=False, indent=2)
)
out_path = root / "js" / "i18n.js"
out_path.write_text(out, encoding="utf-8")
print("wrote", out_path, "bytes", out_path.stat().st_size)
