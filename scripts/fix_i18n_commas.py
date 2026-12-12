# -*- coding: utf-8 -*-
from pathlib import Path
import re

path = Path(__file__).resolve().parents[1] / "js" / "i18n-25.js"
lines = path.read_text(encoding="utf-8").splitlines()
# Fix missing commas: line ends with " and next line starts with "
fixed = 0
out = []
for i, line in enumerate(lines):
    s = line.rstrip()
    nxt = lines[i + 1].lstrip() if i + 1 < len(lines) else ""
    if (
        re.match(r'^\s*"[^"]+"\s*:\s*".*"$', s)
        and not s.endswith(",")
        and nxt.startswith('"')
    ):
        out.append(s + ",")
        fixed += 1
        print(f"fixed L{i+1}: {s[:80]}")
    else:
        out.append(line)
path.write_text("\n".join(out) + "\n", encoding="utf-8")
print("total fixed", fixed)
