"""Verify live app i18n keys resolve after lean i18n + i18n-25 merge (static check)."""
import json
import re
from pathlib import Path

root = Path(__file__).resolve().parents[1]


def extract_object_after(marker: str, src: str) -> dict:
    # For i18n-25: Object.assign(NestI18n.dict.en, en) where en = { ... }
    # Simpler: pull all "key": "value" from file
    d = {}
    for km in re.finditer(r'"([^"\\]+)"\s*:\s*"((?:\\.|[^"\\])*)"', src):
        try:
            d[km.group(1)] = json.loads('"' + km.group(2) + '"')
        except Exception:
            d[km.group(1)] = km.group(2)
    for km in re.finditer(r'"([^"\\]+)"\s*:\s*`([\s\S]*?)`', src):
        d[km.group(1)] = km.group(2)
    return d


def load_i18n_core():
    t = (root / "js" / "i18n.js").read_text(encoding="utf-8")
    # en / ru via JSON blocks after "en: " and "ru: "
    def grab(lang):
        m = re.search(rf"\n\s*{lang}:\s*(\{{)", t)
        if not m:
            return {}
        start = m.start(1)
        depth = 0
        for i in range(start, len(t)):
            if t[i] == "{":
                depth += 1
            elif t[i] == "}":
                depth -= 1
                if depth == 0:
                    return json.loads(t[start : i + 1])
        return {}

    return grab("en"), grab("ru")


en_core, ru_core = load_i18n_core()
i25 = (root / "js" / "i18n-25.js").read_text(encoding="utf-8")
# split en / ru assigns roughly by const en = and const ru =
en_m = re.search(r"const en = \{([\s\S]*?)\n  \};\s*\n\s*const ru = \{", i25)
ru_m = re.search(r"const ru = \{([\s\S]*?)\n  \};\s*\n\s*Object\.assign", i25)
en25 = extract_object_after("en", "{" + (en_m.group(1) if en_m else "") + "}")
ru25 = extract_object_after("ru", "{" + (ru_m.group(1) if ru_m else "") + "}")

en = {**en_core, **en25}
ru = {**ru_core, **ru25}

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

missing_en = []
missing_ru = []
for k in sorted(used):
    if k in ("res.",) or k.endswith("."):
        continue
    # dynamic res.*
    if k.startswith("res.") and k == "res.":
        continue
    if k not in en:
        missing_en.append(k)
    if k not in ru:
        missing_ru.append(k)

# res.time etc.
for r in ("time", "energy", "money", "status"):
    kk = "res." + r
    if kk not in en:
        missing_en.append(kk)
    if kk not in ru:
        missing_ru.append(kk)

print("used", len(used))
print("en dict", len(en), "ru dict", len(ru))
print("missing_en", missing_en)
print("missing_ru", missing_ru[:30], "count", len(missing_ru))
if missing_en:
    raise SystemExit(1)
print("OK")
