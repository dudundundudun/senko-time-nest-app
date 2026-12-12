"""Extract core i18n keys still needed by live app from fat i18n.js into a slim core dict print."""
import re
from pathlib import Path

root = Path(__file__).resolve().parents[1]
i18n_path = root / "js" / "i18n.js"
text = i18n_path.read_text(encoding="utf-8")

# Parse en and ru objects crudely via key lines
def parse_lang_block(lang):
    # find en: { ... }, or ru: {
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
    # extract "key": "value" or 'key': `...` or multiline
    d = {}
    # simple string values
    for km in re.finditer(r'"([^"\\]+)"\s*:\s*"((?:\\.|[^"\\])*)"', block):
        d[km.group(1)] = bytes(km.group(2), "utf-8").decode("unicode_escape") if "\\" in km.group(2) else km.group(2)
    # template literals for guide etc - skip if not needed
    for km in re.finditer(r'"([^"\\]+)"\s*:\s*`([\s\S]*?)`', block):
        d[km.group(1)] = km.group(2)
    return d

en = parse_lang_block("en")
ru = parse_lang_block("ru")
print("parsed en", len(en), "ru", len(ru))

# used keys from list script + extras dynamic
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

extras = {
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
    "focus.title",
    "focus.start",
    "focus.pause",
    "focus.reset",
    "focus.sessions",
    "focus.minutes",
    "focus.intro",
    "focus.tip",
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
used |= extras

# i18n-25 keys (will override)
i25 = (root / "js" / "i18n-25.js").read_text(encoding="utf-8")
i25_keys = set(re.findall(r'"([^"\\]+)"\s*:', i25))

core_en = {}
core_ru = {}
missing = []
for k in sorted(used):
    if k.endswith(".") or k == "res.":
        continue
    if k in en:
        core_en[k] = en[k]
    elif k not in i25_keys:
        missing.append(k)
    if k in ru:
        core_ru[k] = ru[k]

print("core_en", len(core_en), "core_ru", len(core_ru))
print("missing from both bases", missing[:40], "count", len(missing))

# emit JS snippet for inspection
out = root / "scripts" / "_core_i18n_snippet.js"
def esc(s):
    return s.replace("\\", "\\\\").replace('"', '\\"').replace("\n", "\\n").replace("\r", "")

lines = ["// auto core keys\n"]
lines.append("const CORE_EN = {\n")
for k, v in sorted(core_en.items()):
    lines.append(f'  "{k}": "{esc(v)}",\n')
lines.append("};\nconst CORE_RU = {\n")
for k, v in sorted(core_ru.items()):
    lines.append(f'  "{k}": "{esc(v)}",\n')
lines.append("};\n")
out.write_text("".join(lines), encoding="utf-8")
print("wrote", out, "bytes", out.stat().st_size)
