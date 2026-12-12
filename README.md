# TimeNest · 2.5/8

Local-only time app (goals, day cubes, focus, health, books) with Senko.

## Run

```bash
python -m http.server 5173
```

Open http://localhost:5173

## Live stack

| Entry | Role |
|-------|------|
| `index.html` | UI |
| `js/app-25.js` | Main app (Severyanin 2.5/8) |
| `js/severyanin.js` | Data model |
| `js/skins.js` | Skins / home modes |
| `js/i18n.js` | Lean i18n engine + shared strings |
| `js/i18n-25.js` | Feature strings (merge) |
| `js/books.js` + `books-formats.js` | Reader |
| `js/companion.js` + `senko-*.js` | Senko |

## Legacy

Pre-2.5/8 GTD code is under `archive/gtd-legacy/` (not loaded).
