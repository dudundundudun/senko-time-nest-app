# -*- coding: utf-8 -*-
from pathlib import Path
import re

i18n = Path(r"C:/Users/Alexey/time-nest/js/i18n.js").read_text(encoding="utf-8")
# extract ru block
m = re.search(r"\n    ru: \{([\s\S]*?)\n    \},", i18n)
if not m:
    print("NO RU BLOCK")
else:
    ru = m.group(1)
    print("ru len", len(ru))
    print("Сэнко", ru.count("Сэнко"))
    for key in ["do.intro", "sfw.help", "footer", "health.trendNeed", "companion.name", "btn.clarify"]:
        mm = re.search(rf'"{re.escape(key)}":\s*[\'"`](.+?)[\'"`],', ru)
        if mm:
            val = mm.group(1).replace("\\n", "\n")[:100]
            print(f"OK {key}: {val}")
        else:
            print(f"MISSING {key}")
