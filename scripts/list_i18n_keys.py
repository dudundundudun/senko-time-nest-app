import re
from pathlib import Path

root = Path(__file__).resolve().parents[1]
keys = set()
html = (root / "index.html").read_text(encoding="utf-8")
for m in re.finditer(r'data-i18n(?:-html|-placeholder|-title|-aria)?="([^"]+)"', html):
    keys.add(m.group(1))

skip = {"app.js", "frameworks.js", "i18n.js", "i18n-25.js", "senko-wisdom.js"}
for p in (root / "js").glob("*.js"):
    if p.name in skip:
        continue
    text = p.read_text(encoding="utf-8", errors="replace")
    for m in re.finditer(r"""(?:^|[^.\w])t\(\s*['"]([^'"]+)['"]""", text):
        keys.add(m.group(1))
    for m in re.finditer(r"""NestI18n\.t\(\s*['"]([^'"]+)['"]""", text):
        keys.add(m.group(1))

print("count", len(keys))
for k in sorted(keys):
    print(k)
