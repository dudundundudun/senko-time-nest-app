# -*- coding: utf-8 -*-
from pathlib import Path
import re

i18n = Path(r"C:/Users/Alexey/time-nest/js/i18n.js").read_text(encoding="utf-8")
speech = Path(r"C:/Users/Alexey/time-nest/js/senko-speech-ru.js").read_text(encoding="utf-8")
print("Сэнко in i18n:", i18n.count("Сэнко"))
print("Сенко leftover i18n:", i18n.count("Сенко"))
print("sparingly in speech:", "sparingly" in speech)
m = re.search(r'"companion\.name":\s*[\'"]([^\'"]+)[\'"]', i18n)
print("companion names:", re.findall(r'"companion\.name":\s*[\'"]([^\'"]+)[\'"]', i18n))
m2 = re.search(r'"health\.trendNeed":\s*[\'"]([^\'"]+)[\'"]', i18n)
print("trendNeed:", m2.group(1) if m2 else None)
# sample a few ru strings
for key in ["do.intro", "sfw.help", "footer"]:
    mm = re.search(rf'"{re.escape(key)}":\s*[\'"](.+?)[\'"],', i18n)
    print(key, "=>", (mm.group(1)[:80] + "…") if mm else "MISSING")
