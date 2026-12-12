# -*- coding: utf-8 -*-
from pathlib import Path

p = Path(__file__).resolve().parents[1] / "css" / "style.css"
text = p.read_text(encoding="utf-8")
marker_start = "/* ── MINIMAL skin: strip the house to one calm room ── */"
marker_end = 'html[data-skin="library"] .tabs .tab[data-tab="books"]'
i = text.find(marker_start)
j = text.find(marker_end)
print("start", i, "end", j)
if i < 0 or j < 0 or j <= i:
    raise SystemExit("markers not found")

replacement = r'''/* Skin layout removed — shell.css owns structure (body.shell-v2).
   Skins keep accent tokens above + light surface tweaks here. */

html[data-skin="minifox"] {
  --skin-glow: rgba(232, 149, 90, 0.18);
}

/* Calm Today surface (minimal / minifox modes) */
html[data-skin="minimal"] .today-hero,
html[data-skin="minifox"] .today-hero {
  border: 0;
  box-shadow: none;
  background: transparent;
  padding: 0.25rem 0 0;
}
html[data-skin="minimal"] .today-intro,
html[data-skin="minimal"] .today-extra,
html[data-skin="minifox"] .today-intro,
html[data-skin="minifox"] .today-extra {
  display: none;
}
html[data-skin="minimal"] .today-assert,
html[data-skin="minifox"] .today-assert {
  font-size: 1.25rem;
  font-weight: 500;
  letter-spacing: -0.02em;
}
html[data-skin="minimal"] .today-tasks-block .task-item,
html[data-skin="minifox"] .today-tasks-block .task-item {
  border: 0;
  border-bottom: 1px solid var(--line);
  border-radius: 0;
  box-shadow: none;
  background: transparent;
  padding: 0.6rem 0;
}
html[data-skin="minimal"] .today-add-form input[type="text"],
html[data-skin="minifox"] .today-add-form input[type="text"] {
  border: 0;
  border-bottom: 1px solid var(--line);
  border-radius: 0;
  background: transparent;
  padding-left: 0;
  box-shadow: none;
}
html[data-skin="minimal"] .today-block-preview,
html[data-skin="minifox"] .today-block-preview {
  border: 0;
  background: transparent;
  padding: 0.2rem 0;
  color: var(--muted);
}
html[data-skin="minimal"] .today-start-btn,
html[data-skin="minifox"] .today-start-btn {
  border-radius: 999px;
  background: var(--ink);
  border-color: var(--ink);
  color: #fffaf4;
  box-shadow: none;
}
html[data-theme="dark"][data-skin="minimal"] .today-start-btn,
html[data-theme="dark"][data-skin="minifox"] .today-start-btn {
  background: var(--fox);
  border-color: var(--fox);
  color: #1a120c;
}
html[data-skin="minimal"] .panel-intro.help-box,
html[data-skin="minifox"] .panel-intro.help-box {
  display: none;
}
html[data-skin="minimal"] .card,
html[data-skin="minifox"] .card {
  box-shadow: none;
}

'''

new = text[:i] + replacement + text[j:]
p.write_text(new, encoding="utf-8")
print("lines", text.count("\n") + 1, "->", new.count("\n") + 1)
print("removed chars", len(text) - len(new))
