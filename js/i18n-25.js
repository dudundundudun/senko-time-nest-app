/**
 * TimeNest 2.5/8 — strings for Matvey Severyanin principles.
 * Merges into NestI18n.dict (overrides guide + tab copy).
 */
(() => {
  if (typeof NestI18n === "undefined" || !NestI18n.dict) return;

  const en = {
    "brand.sub": "2.5/8 · TODAY",
    "goal.title": "Today’s goal",
    "goal.count": "{done} / {target} done today",
    "goal.howMany": "How many?",
    "goal.help":
      "<strong>Today’s scoreboard.</strong> Pick a number (e.g. 3). Each time you finish a real “mine” task, the bar moves. When it’s full — today is a win. (Senko can unlock fun outfits then.)",
    "insight.0": "Tip: if you don’t know where you’re going, any road feels wrong.",
    "insight.1": "Tip: time only goes one way — spend it on purpose.",
    "insight.2": "Tip: fix one weak thing first (sleep, time, energy) — the rest often follows.",
    "insight.3": "Tip: put important work in the calendar and protect it.",
    "insight.4": "Tip: stop work that is already dead. Not everything must be finished.",
    "insight.5": "Tip: looking busy is not the same as finishing.",
    "insight.6": "Tip: open Help (More → Help) if anything feels foggy.",

    "tab.today": "Today",
    "tab.guide": "Help",
    "tab.goals": "Goals",
    "tab.day": "Day",
    "tab.monsters": "Monsters",
    "tab.resources": "Resources",
    "tab.focus": "Focus",
    "tab.books": "Books",
    "tab.condition": "Health",
    "tab.more": "More",
    "tab.moreTitle": "More rooms",

    "backup.title": "Backup",
    "backup.help": "Export everything: goals, day, health, settings, Senko prefs, and your imported books. Import overwrites local data and reloads.",
    "backup.includeBooks": "Include my book files (larger file)",
    "backup.export": "Export JSON",
    "backup.import": "Import…",
    "backup.exportOk": "Saved backup ({keys} keys, {books} books, ~{mb} MB).",
    "backup.exportLight": "Saved light backup ({keys} keys, no book files).",
    "backup.importConfirm": "Replace ALL local TimeNest data with this backup? The page will reload.",
    "backup.importOk": "Restored. Reloading…",
    "backup.invalid": "Not a valid TimeNest backup file.",
    "backup.noFile": "No file selected.",
    "backup.fail": "Backup failed: {err}",

    "goal.chipLabel": "Goal",
    "goal.close": "Close",
    "outfit.open": "Outfits",
    "outfit.openTitle": "Change outfit",
    "outfit.drawerTitle": "Senko · outfits",

    "skin.pickerTitle": "Mode — change anytime",
    "skin.minimal.name": "Minimal",
    "skin.minimal.blurb": "",
    "skin.minifox.name": "Daily + Senko",
    "skin.minifox.blurb": "",
    "skin.today.name": "Daily loop",
    "skin.today.blurb": "",
    "skin.full.name": "Full stage",
    "skin.full.blurb": "",
    "skin.library.name": "Reading",
    "skin.library.blurb": "",
    "skin.den.name": "Fox den",
    "skin.den.blurb": "",


    "today.title": "Now",
    "today.intro": "Simple path: a short pep-talk → a few real tasks → protect time → start the timer.",
    "today.tasksEmpty": "Write one small thing you can do today.",
    "today.goalMini": "{done}/{target}",
    "today.blockNone": "Nothing on the schedule yet — add 25 min",
    "today.block25": "+25 min",
    "today.block50": "+50",
    "today.blockDefaultTitle": "Focus time",
    "today.goDay": "Full day",
    "today.startFocus": "Start timer",

    "dayPulse.title": "Day clock",
    "dayPulse.note": "We don’t watch your screen. We only use the clock, your schedule, and focus-timer minutes. “Loose” ≈ time that already passed without a schedule slot.",
    "dayPulse.askSenko": "What does Senko say?",
    "dayPulse.window": "Wake {from}–{to} · now {now}",
    "dayPulse.gone": "Gone: {t} ({pct}%)",
    "dayPulse.left": "Left: {t}",
    "dayPulse.loose": "Loose: {t} · planned {planned} · focus {focus}",
    "dayPulse.min": "{m} min",
    "dayPulse.hours": "{h} h",
    "dayPulse.hoursMin": "{h} h {m} min",
    "dayPulse.senko.fresh": "Day’s still fresh. We still have {left}. One small step?",
    "dayPulse.senko.mid": "{gone} already behind us, {left} left. Goal {done}/{target}. I’m watching.",
    "dayPulse.senko.loose": "{gone} of the day burned without a plan. About {loose} “empty”. Put one thing on the schedule or start the timer. We have {left}.",
    "dayPulse.senko.solid": "Not bad: {gone} gone, {planned} on the schedule, {focus} on the timer. {left} left — keep going.",
    "dayPulse.senko.nudge": "Hey. {loose} already drifted without a plan. {left} left. One real task. Now.",
    "dayPulse.senko.late": "Almost evening: {gone} gone, {left} left. Score {done}/{target}. Finish one thing for me.",

    "week.title": "Your last 7 days",
    "week.help": "A simple report card: how many days you hit the daily goal, how many tasks you finished, how long you focused. Not for shame — for truth.",
    "week.goalsMet": "good days",
    "week.tasksDone": "tasks done",
    "week.focusMin": "focus minutes",
    "week.streak": "streak 🔥",
    "week.sessions": "{n} timer sessions",
    "week.slices": "{n} honest notes",
    "week.willing": "{n}/7 “I’m ready”",
    "week.monsters": "{people} people · {tasks} task-thieves · {dead} dead projects",
    "week.due": "Time to look",
    "week.markDone": "I looked at my week",
    "week.seeMonsters": "Time thieves",
    "week.pillLabel": "Week",
    "week.pillVal": "{met}/7 good days · {min}m focus",
    "week.lastOk": "Last look: {date}",
    "week.range": "{from} → {to}",
    "week.insight.strong": "Strong week. Do the same simple things again.",
    "week.insight.ok": "Okay week. Tomorrow: one protected block is better than a perfect plan.",
    "week.insight.weak": "Few good days. Remove one time-thief first — free some hours.",
    "week.insight.empty": "Not enough data yet. Finish today’s small tasks; the week will fill in.",
    "week.insight.busy": "You timed focus, but few goal days. Busy ≠ finished — do tasks that fill the bar.",
    "week.insight.mark": "Week noted. Put one protected block on the calendar for next week.",
    "week.dayTitle": "{dow} · {done} done{goal}",
    "week.goalMark": " · goal ✓",



    "books.intro":
      "<strong>Books</strong> — bundled titles + import PDF, TXT, MD, HTML, FB2, EPUB, DOCX, ODT, RTF. TOC, search, bookmarks, focus/fullscreen. Local only.",
    "books.libraryTitle": "Library",
    "books.add": "Add book",
    "books.addHelp": "PDF, TXT, MD, HTML, FB2, EPUB, DOCX, ODT, RTF. Stored only on this device.",
    "books.empty": "Empty — add a book or open a bundled title.",
    "books.importOk": "Added {n} book(s).",
    "books.importPartial": "Added {added}, skipped {skipped} unsupported file(s).",
    "books.toc": "Contents",
    "books.tocEmpty": "No chapters detected for this file.",
    "books.search": "Search",
    "books.searchPh": "Find in book…",
    "books.searchGo": "Find",
    "books.searchPdfHint": "Search works in text formats (EPUB, FB2, DOCX…). PDF: use page scrubber.",
    "books.bookmark": "Bookmark",
    "books.bookmarks": "Bookmarks",
    "books.bookmarkAdd": "Bookmark here",
    "books.bookmarkEmpty": "No bookmarks yet.",
    "books.stats": "~{words} words · ~{mins} min",

    "books.open": "Read",
    "books.delete": "Delete",
    "books.deleteConfirm": "Delete this book from the library? The file will be removed from local storage.",
    "books.deleteOk": "Book deleted.",
    "books.hide": "Remove",
    "books.hideConfirm": "Hide this built-in book from your library? You can restore it later.",
    "books.hideOk": "Book hidden from library.",
    "books.restoreHidden": "Restore hidden built-in books ({n})",
    "books.restoreOk": "Built-in books restored.",
    "books.bundled": "In app",
    "books.yours": "Yours",
    "books.back": "Library",
    "books.go": "Go",
    "books.loading": "Opening…",
    "books.loadError": "Could not open this book. Try re-adding the file.",
    "books.pageOf": "Page {page} / {total}",
    "books.progressPage": "Page {page} / {total}",
    "books.progressPageSimple": "Page {page}",
    "books.progressPct": "{pct}% read",
    "books.progressNew": "Not started",
    "books.textMode": "Text",
    "books.immersive": "Focus mode (hide app)",
    "books.immersiveExit": "Exit focus mode",
    "books.fullscreen": "Browser fullscreen",
    "books.fullscreenExit": "Exit fullscreen",
    "books.settings": "Reader settings",
    "books.theme": "Theme",
    "books.themePaper": "Paper",
    "books.themeSepia": "Sepia",
    "books.themeNight": "Night",
    "books.zoom": "Zoom",
    "books.fitWidth": "Fit width",
    "books.fitPage": "Fit page",
    "books.viewMode": "View",
    "books.viewPage": "Page",
    "books.viewScroll": "Scroll",
    "books.clickMode": "Mouse click",
    "books.clickEdges": "Edges",
    "books.clickSides": "Sides",
    "books.clickOff": "No click",
    "books.clickHintEdges": "Click left/right edges to turn pages",
    "books.clickHintSides": "Click left half = prev · right half = next",
    "books.wheelMode": "Mouse wheel",
    "books.wheelPage": "Wheel: page",
    "books.wheelScroll": "Wheel: scroll",
    "books.wheelZoom": "Wheel: zoom",
    "books.dblFit": "Double-click = fit page to screen",
    "books.fontSize": "Font size",
    "books.lineHeight": "Line height",
    "books.columnWidth": "Column",
    "books.widthNarrow": "Narrow",
    "books.widthNormal": "Normal",
    "books.widthWide": "Wide",
    "books.toTop": "Top",
    "books.keysHint": "← → pages · F focus · C contents · Ctrl+F search · Ctrl+B bookmark · Esc exit · T theme · S settings",




    "senko.defaultLine": "What do we do first today? One small real step is enough.",
    "footer": "Only on this device · simple daily helper · Senko is the fox friend",

    "goals.intro":
      "<strong>Goals</strong> answer: where do I want to go? Without that, the day is just random busyness. Write big dreams, then 3 goals for this year.",
    "goals.lifeTitle": "Life goals (dream list)",
    "goals.lifeHelp": "Write anything you want someday — even silly things. 20–30 is great. Nobody has to see this list.",
    "goals.lifePh": "e.g. visit the sea, write a book, learn guitar…",
    "goals.add": "Add",
    "goals.yearTitle": "3 goals for this year",
    "goals.yearHelp": "Pick only three for this year. The “Desire” slider asks: do you really want this (0 = meh, 10 = fire)?",
    "goals.saveYear": "Save year",
    "goals.yearSaved": "Year goals saved.",
    "goals.desire": "How much I want it",
    "goals.happyTitle": "Am I in a good place?",
    "goals.happyHelp": "A simple check: if all three are true, life usually feels more “right”.",
    "goals.hapHelp": "I help people",
    "goals.hapLove": "I do work I like",
    "goals.hapMoney": "I earn enough money",
    "goals.happyScore": "Checkmarks: {n} / 3",
    "goals.jmdTitle": "Want → Know → Do",
    "goals.jmdHelp":
      "First: do you <strong>want</strong> it? Then: do you <strong>know how</strong>? Then: <strong>do</strong> a piece today. If you don’t want it, don’t force fake busywork — change the goal.",
    "goals.done": "Done",
    "goals.delete": "Delete",
    "goals.emptyLife": "No dreams yet. Write one fun wish.",

    "day.intro":
      "<strong>Day</strong> is today’s plan: a short list of real actions and a schedule (from–to).",
    "day.assertTitle": "A short pep-talk",
    "day.assertNext": "Another",
    "day.assertHelp": "A simple line for your head — like “I can do this.” Not magic. Just a starting push.",
    "day.willing": "I’m ready to act today",
    "day.cubesTitle": "Time cubes",
    "day.cubesHelp": "1 cube = 10 minutes. The bar shows hours you already put in today’s schedule below — not “all 100 spent”, only what you planned.",
    "day.cubesUsed": "in schedule",
    "day.cubesLeft": "not planned yet",
    "day.cubesMinutes": "planned time",
    "day.cubesMinUnit": "min",
    "day.cubesHoursMin": "{h}h {m}m",
    "day.cubesMinOnly": "{m} min",
    "day.cubesExplainEmpty": "No time blocks yet — the bar is empty. Add a from–to slot below.",
    "day.cubesExplain": "{used} cubes = {minutes} min in {n} slot(s). Tap a row to jump to the schedule.",
    "day.cubesAria": "{used} of {total} cubes planned ({pct}%), {left} free",
    "day.cubesGoBlocks": "Go to schedule ↓",
    "day.budget": "~{cubes} cubes · ~{min} min awake",
    "day.doTitle": "Do today",
    "day.doHelp": "Write small real steps. <strong>Mine</strong> = you do it (counts for today’s score). <strong>Others</strong> / <strong>Not mine</strong> = can list them, but they don’t fill the goal bar.",
    "day.doPh": "One small concrete step…",
    "day.doAdd": "Add",
    "day.doEmpty": "List is empty. What is one small step toward a goal?",
    "day.zoneMine": "Mine",
    "day.zoneOthers": "Others’",
    "day.zoneUniverse": "Not mine",
    "day.easyWin": "Easy win",
    "day.blockTitle": "Schedule (from–to)",
    "day.blockHelp": "Just plan when you’ll do important work — like a calendar entry. Example: 12:00–14:00 “write”.",
    "day.blockPh": "What will you do? (e.g. write 2 pages)",
    "day.blockAdd": "Add to schedule",
    "day.blockEmpty": "Nothing scheduled yet. Add one time slot.",
    "day.auditTitle": "Honest notes (~every 20 min)",
    "day.auditHelp": "Write what you really did — not the perfect plan. If you see “scrolled phone again”, that’s useful truth.",
    "day.auditPh": "What am I doing right now?",
    "day.auditAdd": "Save note",

    "monsters.intro":
      "<strong>Time thieves</strong> (we call them monsters). Write who and what steals your day. Naming them is already half the win.",
    "monsters.peopleTitle": "People who eat time",
    "monsters.peopleHelp": "Who always pulls you away? You can still love them — just limit when and how long.",
    "monsters.taskTitle": "Tasks that eat time",
    "monsters.taskHelp": "Chores or habits that burn hours and don’t move a goal (endless cleaning when you’re avoiding real work…).",
    "monsters.add": "Add",
    "monsters.deadTitle": "Dead project (get off the horse)",
    "monsters.deadHelp": "Something you keep forcing even though it’s already over. Write it. Give yourself permission to stop.",
    "monsters.deadPh": "What am I still dragging that is already dead?",
    "monsters.deadAdd": "Stop it",
    "monsters.typesTitle": "Three kinds of thieves",
    "monsters.type1":
      "<strong>Fakers</strong> — look busy but don’t finish. Measure results, not motion.",
    "monsters.type2":
      "<strong>Stretchers</strong> — one task expands forever. Use short timers and real end times.",
    "monsters.type3":
      "<strong>Thieves</strong> — people and habits that swallow hours. Fence them or drop them.",

    "res.intro":
      "<strong>Four fuels of life:</strong> Time, Energy, Money, Respect/Status. Score each 1–10. Improve one first — often sleep/energy or free time.",
    "res.scoresTitle": "How full is each fuel? (1–10)",
    "res.save": "Save",
    "res.saved": "Saved.",
    "res.focusTitle": "What do we improve first?",
    "res.focusHelp": "Pick one. Don’t fix everything at once.",
    "res.time": "Time",
    "res.energy": "Energy",
    "res.money": "Money",
    "res.status": "Respect / status",

    "focus.intro":
      "<strong>Timer</strong> = a kitchen timer for your brain. When you don’t feel like starting, the clock starts for you. One task only.",
    "focus.title": "Focus timer",
    "focus.tip": "One thing. Phone away. 20 minutes is enough to begin. Don’t do three things at once.",
    "focus.workShort": "Short focus",
    "focus.workLong": "Long focus",
    "focus.break": "Break",
    "focus.start": "Start",
    "focus.pause": "Pause",
    "focus.reset": "Reset",
    "focus.sessions": "sessions",
    "focus.minutes": "focus min",

    "health.intro":
      "<strong>How do I feel?</strong> Sleep, energy, mood — that is fuel for the whole app. Check in; Senko may tease you, then offer one real step. Not medical advice.",
    "health.mind": "Mind",
    "health.bodyScore": "Body",
    "health.senkoSays": "Senko says",
    "health.senkoAgain": "Roast again",
    "health.senkoEmpty": "Log a check-in — then the fox speaks.",
    "health.cta.why": "Instead of only roasting — one step:",
    "health.cta.add": "+ to Day",
    "health.cta.focusNow": "Focus 20",
    "health.cta.goDay": "Open Day",
    "health.cta.added": "Added to Day (mine).",
    "health.cta.dup": "Already on today’s list.",
    "health.cta.checkin": "Fill today’s check-in first (sleep, energy, mood).",
    "health.cta.task.sleep": "Wind down · lights out on time (no screens 25 min)",
    "health.cta.task.stress": "15-min walk without phone — reset the nervous system",
    "health.cta.task.mood": "One small kind act for myself (shower / sun / call a friend)",
    "health.cta.task.energy": "20-min nap or real meal — stop running on fumes",
    "health.cta.task.focus": "One 20-min scheduled slot on the real priority",
    "health.cta.task.wrecked": "Minimum viable day: sleep plan + one easy win only",
    "health.cta.task.move": "30-min body move (walk / stretch / train) — no heroics",
    "health.cta.task.body": "Body reset: water + 10-min stretch + earlier night",
    "health.cta.task.mind": "Brain dump 10 min on paper, then one tiny next action",
    "health.cta.task.decline": "Stop the slide: one easy win + protect sleep tonight",
    "health.cta.task.solid": "Put one from–to slot on today’s schedule — keep the streak",
    "health.cta.task.neutral": "One mine task that moves a year goal — not busywork",
    "health.cta.task.empty": "Do a health check-in so Senko has something true to say",
    "health.daysLogged": "{n}/7 days logged",
    "health.avgSleep": "sleep ~{v}h",
    "health.avgMood": "mood ~{v}",
    "health.avgStress": "stress ~{v}",
    "health.avgScore": "week Σ ~{v}",
    "health.flag.empty": "No check-in yet",
    "health.flag.sleepLow": "Sleep too low",
    "health.flag.sleepHigh": "Sleep too long",
    "health.flag.sleepOk": "Sleep in range",
    "health.flag.energyLow": "Energy bottomed out",
    "health.flag.moodLow": "Mood in the basement",
    "health.flag.moodHigh": "Mood strong",
    "health.flag.stressHigh": "Stress spiking",
    "health.flag.focusLow": "Focus mush",
    "health.flag.focusHigh": "Focus sharp",
    "health.flag.weightUp": "Weight trending up",
    "health.flag.weightDown": "Weight trending down",
    "health.flag.bmiHigh": "BMI high range",
    "health.flag.bmiSoft": "BMI getting soft",
    "health.flag.bmiOk": "BMI in range",
    "health.flag.declining": "2-week decline",
    "health.flag.improving": "2-week improvement",
    "health.flag.solid": "Solid day",
    "health.flag.wrecked": "Rough day overall",
    "health.flag.mindRough": "Mind under pressure",
    "health.flag.bodyRough": "Body needs care",


    "guide.html": `
      <h2>TimeNest — explained simply</h2>
      <p class="lead">This app helps you <strong>spend your day on purpose</strong>. You don’t need to have read any book. Everything stays only on your device. The fox (Senko) is a friend who cheers and sometimes pokes you.</p>

      <h3>The big idea in one minute</h3>
      <p>Everyone has about the same number of hours. The difference is <strong>what you spend them on</strong>.</p>
      <ol class="guide-tabs-list">
        <li><strong>Know where you’re going</strong> (goals).</li>
        <li><strong>Do a few real things today</strong> (not “busy for show”).</li>
        <li><strong>Put important work on the schedule</strong> (like a calendar entry).</li>
        <li><strong>Notice what steals time</strong> (people, habits, dead projects).</li>
        <li><strong>Take care of sleep and energy</strong> — without them nothing works.</li>
      </ol>

      <h3>What is a “time cube”?</h3>
      <p>Imagine LEGO bricks of <strong>10 minutes</strong>. A normal day has about <strong>100 bricks</strong> while you’re awake. A 1-hour protected block uses 6 bricks. The app just helps you see: “did I spend bricks on my real goals, or on nothing?”</p>

      <h3>What you see in the app</h3>
      <div class="guide-steps">
        <div class="guide-step"><span class="guide-n">1</span><div><strong>Now</strong> — the front door. Pep-talk → a few tasks → protect time → start timer. Use this every day.</div></div>
        <div class="guide-step"><span class="guide-n">2</span><div><strong>Day</strong> — full day: list, protected blocks, honest notes, week report, and time thieves at the bottom.</div></div>
        <div class="guide-step"><span class="guide-n">3</span><div><strong>Focus</strong> — a timer so you start even when you don’t feel like it. One task only.</div></div>
        <div class="guide-step"><span class="guide-n">4</span><div><strong>Goals</strong> (More) — dream list + 3 goals for this year + “do I like my life?” checkboxes + fuels (time, energy, money, respect).</div></div>
        <div class="guide-step"><span class="guide-n">5</span><div><strong>Health</strong> — how you feel. Senko may tease, then suggest one step into Day.</div></div>
        <div class="guide-step"><span class="guide-n">6</span><div><strong>Books</strong> — optional reading. You can ignore books and still use the app.</div></div>
        <div class="guide-step"><span class="guide-n">7</span><div><strong>Goal chip</strong> (top) — “3 things done today”. Change the number if you want. Fill it with <em>mine</em> tasks.</div></div>
        <div class="guide-step"><span class="guide-n">8</span><div><strong>Backup</strong> (More) — save all your data to a file so nothing is lost.</div></div>
      </div>

      <h3>Words you’ll see</h3>
      <ul class="guide-tabs-list">
        <li><strong>Mine / Others / Not mine</strong> — who can actually do this task? Only “Mine” fills today’s score.</li>
        <li><strong>Easy win</strong> — a tiny task so you feel progress (send one message, tidy one corner).</li>
        <li><strong>Schedule</strong> — “from–to” slots for important work (like a calendar).</li>
        <li><strong>Time thieves / monsters</strong> — who or what steals hours.</li>
        <li><strong>Dead project</strong> — something you should stop, not polish forever.</li>
        <li><strong>Want → Know → Do</strong> — do you want it? do you know how? then do a piece today.</li>
      </ul>

      <h3>A good day looks like this</h3>
      <ol class="guide-tabs-list">
        <li>Open <strong>Now</strong>.</li>
        <li>Add 1–3 small real tasks.</li>
        <li>Put 25–50 minutes on the schedule.</li>
        <li>Press <strong>Start timer</strong> and do one thing.</li>
        <li>Check off tasks. Watch the top goal chip fill.</li>
        <li>Once a week, open Day and look at the week card.</li>
      </ol>

      <div class="guide-cta">
        <button type="button" class="btn primary" id="guideStartGoals">Write a goal</button>
        <button type="button" class="btn" id="guideStartDay">Go to Day</button>
      </div>
      <p class="muted tiny" style="margin-top:1rem">Ideas are inspired by simple time books. You don’t need to read them. This is your personal tool.</p>
    `,
  };

  const ru = {
    "brand.sub": "2.5/8 · СЕГОДНЯ",
    "goal.title": "Цель на сегодня",
    "goal.count": "{done} / {target} сделано сегодня",
    "goal.howMany": "Сколько?",
    "goal.help":
      "<strong>Счёт дня.</strong> Выбери число (например 3). Каждый раз, когда закрываешь реальное дело из «моё», полоска растёт. Заполнилась — день удался. (Потом Сэнко может открыть весёлые наряды.)",
    "insight.0": "Совет: если не знаешь, куда идёшь, любая дорога кажется неправильной.",
    "insight.1": "Совет: время идёт только вперёд — трать его с умыслом.",
    "insight.2": "Совет: почини одно слабое место (сон, время, силы) — остальное часто подтянется.",
    "insight.3": "Совет: важное впиши в календарь и не отменяй «просто так».",
    "insight.4": "Совет: бросай мёртвое. Не всё нужно доделывать.",
    "insight.5": "Совет: «выглядеть занятым» — не то же самое, что закончить.",
    "insight.6": "Совет: открой Справку (Ещё → Справка), если что-то непонятно.",

    "tab.today": "Сейчас",
    "tab.guide": "Справка",
    "tab.goals": "Цели",
    "tab.day": "День",
    "tab.monsters": "Монстры",
    "tab.resources": "Ресурсы",
    "tab.focus": "Фокус",
    "tab.books": "Книги",
    "tab.condition": "Здоровье",
    "tab.more": "Ещё",
    "tab.moreTitle": "Ещё разделы",

    "backup.title": "Резервная копия",
    "backup.help": "Экспорт всего: цели, день, здоровье, настройки, Сэнко и твои книги. Импорт перезапишет данные и перезагрузит страницу.",
    "backup.includeBooks": "Включить файлы моих книг (файл больше)",
    "backup.export": "Скачать JSON",
    "backup.import": "Импорт…",
    "backup.exportOk": "Бэкап сохранён ({keys} ключей, {books} книг, ~{mb} МБ).",
    "backup.exportLight": "Лёгкий бэкап ({keys} ключей, без файлов книг).",
    "backup.importConfirm": "Заменить ВСЕ локальные данные TimeNest этим бэкапом? Страница перезагрузится.",
    "backup.importOk": "Восстановлено. Перезагрузка…",
    "backup.invalid": "Это не файл бэкапа TimeNest.",
    "backup.noFile": "Файл не выбран.",
    "backup.fail": "Ошибка бэкапа: {err}",

    "goal.chipLabel": "Цель",
    "goal.close": "Закрыть",
    "outfit.open": "Наряды",
    "outfit.openTitle": "Сменить наряд",
    "outfit.drawerTitle": "Сэнко · наряды",

    "skin.pickerTitle": "Режим — можно менять",
    "skin.minimal.name": "Минимал",
    "skin.minimal.blurb": "",
    "skin.minifox.name": "День + Сэнко",
    "skin.minifox.blurb": "",
    "skin.today.name": "Цикл дня",
    "skin.today.blurb": "",
    "skin.full.name": "Большая сцена",
    "skin.full.blurb": "",
    "skin.library.name": "Чтение",
    "skin.library.blurb": "",
    "skin.den.name": "Нора",
    "skin.den.blurb": "",


    "today.title": "Сейчас",
    "today.intro": "Простой путь: короткая фраза-поддержка → несколько реальных дел → защити время → запусти таймер.",
    "today.tasksEmpty": "Напиши одно маленькое дело на сегодня.",
    "today.goalMini": "{done}/{target}",
    "today.blockNone": "В расписании пока пусто — добавь 25 мин",
    "today.block25": "+25 мин",
    "today.block50": "+50",
    "today.blockDefaultTitle": "Время на фокус",
    "today.goDay": "Весь день",
    "today.startFocus": "Запустить таймер",

    "dayPulse.title": "Часы дня",
    "dayPulse.note": "За экраном не следим. Считаем по часам, расписанию и минутам таймера. «Без плана» ≈ сколько уже прошло, но не было в расписании.",
    "dayPulse.askSenko": "Что скажет Сэнко?",
    "dayPulse.window": "День {from}–{to} · сейчас {now}",
    "dayPulse.gone": "Ушло: {t} ({pct}%)",
    "dayPulse.left": "Осталось: {t}",
    "dayPulse.loose": "Без плана: {t} · в расписании {planned} · фокус {focus}",
    "dayPulse.min": "{m} мин",
    "dayPulse.hours": "{h} ч",
    "dayPulse.hoursMin": "{h} ч {m} мин",
    "dayPulse.senko.fresh": "День только начался. У нас ещё {left}. Один маленький шаг?",
    "dayPulse.senko.mid": "Уже {gone} позади, осталось {left}. Цель {done}/{target}. Я смотрю.",
    "dayPulse.senko.loose": "Уже {gone} дня сгорело без плана. Около {loose} «в пустоте». Впиши одно дело в расписание или запусти таймер. Осталось {left}.",
    "dayPulse.senko.solid": "Неплохо: {gone} ушло, {planned} было в расписании, {focus} на таймере. Осталось {left} — давай дальше.",
    "dayPulse.senko.nudge": "Эй. Уже {loose} уплыло без плана. Осталось {left}. Одно настоящее дело. Сейчас.",
    "dayPulse.senko.late": "Почти вечер: {gone} ушло, {left} осталось. Счёт {done}/{target}. Закрой одно дело ради меня.",

    "week.title": "Твои последние 7 дней",
    "week.help": "Простой отчёт: сколько дней закрыл цель, сколько дел сделал, сколько минут с таймером. Не для стыда — для правды.",
    "week.goalsMet": "удачных дней",
    "week.tasksDone": "дел сделано",
    "week.focusMin": "мин фокуса",
    "week.streak": "серия 🔥",
    "week.sessions": "{n} запусков таймера",
    "week.slices": "{n} честных заметок",
    "week.willing": "{n}/7 «я готов»",
    "week.monsters": "{people} людей · {tasks} дел-воров · {dead} мёртвых дел",
    "week.due": "Пора глянуть",
    "week.markDone": "Я посмотрел неделю",
    "week.seeMonsters": "Воры времени",
    "week.pillLabel": "Неделя",
    "week.pillVal": "{met}/7 удачных · {min}м фокуса",
    "week.lastOk": "Смотрел: {date}",
    "week.range": "{from} → {to}",
    "week.insight.strong": "Сильная неделя. Делай то же простое ещё раз.",
    "week.insight.ok": "Нормально. Завтра один слот в расписании важнее идеального плана.",
    "week.insight.weak": "Мало удачных дней. Убери одного «вора времени» — освободи часы.",
    "week.insight.empty": "Пока мало данных. Закрой сегодня пару маленьких дел — неделя наполнится.",
    "week.insight.busy": "Таймер крутил, а дней с целью мало. Занят ≠ сделал — бери дела, что заполняют полоску.",
    "week.insight.mark": "Неделю отметил. Поставь один слот «с–до» на следующую.",
    "week.dayTitle": "{dow} · {done} дел{goal}",
    "week.goalMark": " · цель ✓",



    "books.intro":
      "<strong>Книги</strong> — вшитые + импорт PDF, TXT, MD, HTML, FB2, EPUB, DOCX, ODT, RTF. Оглавление, поиск, закладки, полноэкран. Всё локально.",
    "books.libraryTitle": "Библиотека",
    "books.add": "Добавить книгу",
    "books.addHelp": "PDF, TXT, MD, HTML, FB2, EPUB, DOCX, ODT, RTF. Только на этом устройстве.",
    "books.empty": "Пока пусто — добавь книгу или открой встроенную.",
    "books.importOk": "Добавлено книг: {n}.",
    "books.importPartial": "Добавлено {added}, пропущено (формат) {skipped}.",
    "books.toc": "Содержание",
    "books.tocEmpty": "Оглавление не найдено в этом файле.",
    "books.search": "Поиск",
    "books.searchPh": "Найти в книге…",
    "books.searchGo": "Найти",
    "books.searchPdfHint": "Поиск — в текстовых форматах (EPUB, FB2, DOCX…). PDF: ползунок страниц.",
    "books.bookmark": "Закладка",
    "books.bookmarks": "Закладки",
    "books.bookmarkAdd": "Закладка здесь",
    "books.bookmarkEmpty": "Закладок пока нет.",
    "books.stats": "~{words} слов · ~{mins} мин",

    "books.open": "Читать",
    "books.delete": "Удалить",
    "books.deleteConfirm": "Удалить книгу из библиотеки? Файл будет стёрт из локального хранилища.",
    "books.deleteOk": "Книга удалена.",
    "books.hide": "Убрать",
    "books.hideConfirm": "Скрыть встроенную книгу из библиотеки? Потом можно вернуть.",
    "books.hideOk": "Книга скрыта из библиотеки.",
    "books.restoreHidden": "Вернуть скрытые встроенные ({n})",
    "books.restoreOk": "Встроенные книги возвращены.",
    "books.bundled": "В приложении",
    "books.yours": "Своя",
    "books.back": "К списку",
    "books.go": "Перейти",
    "books.loading": "Открываю…",
    "books.loadError": "Не удалось открыть книгу. Попробуй добавить файл снова.",
    "books.pageOf": "Стр. {page} / {total}",
    "books.progressPage": "Стр. {page} / {total}",
    "books.progressPageSimple": "Стр. {page}",
    "books.progressPct": "Прочитано ~{pct}%",
    "books.progressNew": "Ещё не открывал",
    "books.textMode": "Текст",
    "books.immersive": "Режим чтения (скрыть приложение)",
    "books.immersiveExit": "Выйти из режима чтения",
    "books.fullscreen": "На весь экран",
    "books.fullscreenExit": "Выйти из полного экрана",
    "books.settings": "Настройки читалки",
    "books.theme": "Тема",
    "books.themePaper": "Бумага",
    "books.themeSepia": "Сепия",
    "books.themeNight": "Ночь",
    "books.zoom": "Масштаб",
    "books.fitWidth": "По ширине",
    "books.fitPage": "На экран",
    "books.viewMode": "Вид",
    "books.viewPage": "Страница",
    "books.viewScroll": "Лента",
    "books.clickMode": "Клик мыши",
    "books.clickEdges": "Края",
    "books.clickSides": "Половины",
    "books.clickOff": "Без клика",
    "books.clickHintEdges": "Клик по краям — листать",
    "books.clickHintSides": "Левая половина = назад · правая = вперёд",
    "books.wheelMode": "Колесо мыши",
    "books.wheelPage": "Колесо: страница",
    "books.wheelScroll": "Колесо: прокрутка",
    "books.wheelZoom": "Колесо: масштаб",
    "books.dblFit": "Двойной клик = страница на экран",
    "books.fontSize": "Шрифт",
    "books.lineHeight": "Интервал",
    "books.columnWidth": "Ширина",
    "books.widthNarrow": "Узко",
    "books.widthNormal": "Норм",
    "books.widthWide": "Широко",
    "books.toTop": "Вверх",
    "books.keysHint": "← → страницы · F режим · C содержание · Ctrl+F поиск · Ctrl+B закладка · Esc выход · T тема · S настройки",




    "senko.defaultLine": "Что сделаем первым сегодня? Одного маленького шага уже достаточно.",
    "footer": "Только на этом устройстве · простой помощник дня · Сэнко — лиса-подруга",

    "goals.intro":
      "<strong>Цели</strong> отвечают: куда я хочу прийти? Без этого день — просто суета. Напиши мечты, потом 3 цели на этот год.",
    "goals.lifeTitle": "Цели на жизнь (список мечтаний)",
    "goals.lifeHelp": "Пиши всё, что хочешь когда-нибудь — даже глупое. 20–30 пунктов — отлично. Никому показывать не обязан.",
    "goals.lifePh": "напр. море, написать книгу, выучить гитару…",
    "goals.add": "Добавить",
    "goals.yearTitle": "3 цели на этот год",
    "goals.yearHelp": "Только три на год. Ползунок «Насколько хочу»: 0 = «ну такое», 10 = «горит».",
    "goals.saveYear": "Сохранить год",
    "goals.yearSaved": "Цели года сохранены.",
    "goals.desire": "Насколько хочу",
    "goals.happyTitle": "Жизнь на месте?",
    "goals.happyHelp": "Простая проверка: если все три галочки — обычно живётся «правильнее».",
    "goals.hapHelp": "Помогаю людям",
    "goals.hapLove": "Делаю то, что нравится",
    "goals.hapMoney": "Хватает денег",
    "goals.happyScore": "Галочек: {n} / 3",
    "goals.jmdTitle": "Хочу → Знаю → Делаю",
    "goals.jmdHelp":
      "Сначала: <strong>хочешь</strong> ли? Потом: <strong>знаешь как</strong>? Потом: <strong>сделай</strong> кусочек сегодня. Не хочешь — не изображай занятость, смени цель.",
    "goals.done": "Готово",
    "goals.delete": "Удалить",
    "goals.emptyLife": "Мечтаний пока нет. Напиши одно желание.",

    "day.intro":
      "<strong>День</strong> — план на сегодня: список дел и расписание «с–до».",
    "day.assertTitle": "Короткая поддержка",
    "day.assertNext": "Другое",
    "day.assertHelp": "Простая фраза для головы — вроде «я справлюсь». Не магия. Просто толчок, чтобы начать.",
    "day.willing": "Я готов(а) действовать сегодня",
    "day.cubesTitle": "Кубики времени",
    "day.cubesHelp": "1 кубик = 10 минут. Полоска = сколько часов ты уже вписал в расписание ниже. Не «все 100 потратил», а «сколько запланировал».",
    "day.cubesUsed": "в расписании",
    "day.cubesLeft": "ещё не в плане",
    "day.cubesMinutes": "запланировано",
    "day.cubesMinUnit": "мин",
    "day.cubesHoursMin": "{h} ч {m} мин",
    "day.cubesMinOnly": "{m} мин",
    "day.cubesExplainEmpty": "Пока нет слотов в расписании — полоска пустая. Добавь «с–до» ниже.",
    "day.cubesExplain": "{used} кубиков = {minutes} мин в {n} слот(ах). Нажми строку — к расписанию.",
    "day.cubesAria": "{used} из {total} кубиков в плане ({pct}%), свободно {left}",
    "day.cubesGoBlocks": "К расписанию ↓",
    "day.budget": "~{cubes} кубиков · ~{min} мин бодрствования",
    "day.doTitle": "Сделай сегодня",
    "day.doHelp": "Пиши маленькие шаги. <strong>Моё</strong> — делаешь сам (идёт в счёт дня). <strong>Чужое</strong> / <strong>Не моё</strong> — можно записать, но в цель дня не считается.",
    "day.doPh": "Один маленький конкретный шаг…",
    "day.doAdd": "Добавить",
    "day.doEmpty": "Список пуст. Какой один маленький шаг к цели?",
    "day.zoneMine": "Моё",
    "day.zoneOthers": "Чужое",
    "day.zoneUniverse": "Не моё",
    "day.easyWin": "Лёгкая победа",
    "day.blockTitle": "Расписание (с–до)",
    "day.blockHelp": "Просто запиши, когда чем займёшься — как в календаре. Пример: 12:00–14:00 «работа».",
    "day.blockPh": "Чем займёшься? (напр. 2 страницы)",
    "day.blockAdd": "В расписание",
    "day.blockEmpty": "Пока пусто. Добавь хотя бы один отрезок «с–до».",
    "day.auditTitle": "Честные заметки (~каждые 20 мин)",
    "day.auditHelp": "Пиши, что реально делал — не идеальный план. Увидел «опять телефон» — уже полезная правда.",
    "day.auditPh": "Чем я сейчас занят?",
    "day.auditAdd": "Записать",

    "monsters.intro":
      "<strong>Воры времени</strong> (мы зовём их монстрами). Запиши, кто и что крадёт день. Назвать — уже полдела.",
    "monsters.peopleTitle": "Люди, которые едят время",
    "monsters.peopleHelp": "Кто вечно отвлекает? Можно любить их — но ограничить когда и насколько.",
    "monsters.taskTitle": "Дела, которые едят время",
    "monsters.taskHelp": "Привычки и рутина, что жрут часы и не к цели (бесконечная уборка, когда избегаешь настоящего дела…).",
    "monsters.add": "Добавить",
    "monsters.deadTitle": "Мёртвое дело (слезь с лошади)",
    "monsters.deadHelp": "То, что ты всё ещё тащишь, хотя оно уже умерло. Запиши. Разреши себе остановиться.",
    "monsters.deadPh": "Что я всё ещё тащу, хотя уже мертво?",
    "monsters.deadAdd": "Хватит",
    "monsters.typesTitle": "Три вида воров",
    "monsters.type1":
      "<strong>Притворщики</strong> — выглядят занятыми, но не заканчивают. Считай результат, не суету.",
    "monsters.type2":
      "<strong>Растягиватели</strong> — одно дело раздувается навсегда. Короткие таймеры и реальный конец.",
    "monsters.type3":
      "<strong>Воры</strong> — люди и привычки, глотающие часы. Ограничь или убери.",

    "res.intro":
      "<strong>Четыре топлива жизни:</strong> Время, Силы (энергия), Деньги, Уважение/статус. Оцени 1–10. Улучши сначала одно — часто сон/силы или свободное время.",
    "res.scoresTitle": "Насколько полно топливо? (1–10)",
    "res.save": "Сохранить",
    "res.saved": "Сохранено.",
    "res.focusTitle": "Что улучшаем первым?",
    "res.focusHelp": "Выбери одно. Не чини всё сразу.",
    "res.time": "Время",
    "res.energy": "Силы",
    "res.money": "Деньги",
    "res.status": "Уважение / статус",

    "focus.intro":
      "<strong>Таймер</strong> = кухонный таймер для мозга. Когда не хочется начинать, часы начинают за тебя. Только одно дело.",
    "focus.title": "Таймер фокуса",
    "focus.tip": "Одно дело. Телефон в сторону. 20 минут уже достаточно, чтобы начать. Не три дела сразу.",
    "focus.workShort": "Короткий фокус",
    "focus.workLong": "Длинный фокус",
    "focus.break": "Перерыв",
    "focus.start": "Старт",
    "focus.pause": "Пауза",
    "focus.reset": "Сброс",
    "focus.sessions": "сессий",
    "focus.minutes": "мин фокуса",

    "health.intro":
      "<strong>Как я себя чувствую?</strong> Сон, силы, настроение — топливо для всего приложения. Сделай чек-ин; Сэнко может подколоть и предложить один реальный шаг. Не совет врача.",
    "health.mind": "Голова",
    "health.bodyScore": "Тело",
    "health.senkoSays": "Сэнко говорит",
    "health.senkoAgain": "Ещё раз",
    "health.senkoEmpty": "Сделай чек-ин — и лиса выскажется.",
    "health.cta.why": "Вместо только рёва — один шаг:",
    "health.cta.add": "+ в День",
    "health.cta.focusNow": "Фокус 20",
    "health.cta.goDay": "К делам",
    "health.cta.added": "Добавлено в День (моё).",
    "health.cta.dup": "Уже есть в сегодняшнем списке.",
    "health.cta.checkin": "Сначала заполни чек-ин (сон, энергия, настроение).",
    "health.cta.task.sleep": "Затухание · лечь вовремя (25 мин без экранов)",
    "health.cta.task.stress": "15 мин прогулки без телефона — сброс нервной системы",
    "health.cta.task.mood": "Одно маленькое доброе дело для себя (душ / солнце / звонок)",
    "health.cta.task.energy": "20 мин сна или нормальная еда — хватит ехать на парах",
    "health.cta.task.focus": "Один слот 20 мин в расписании на главное дело",
    "health.cta.task.wrecked": "Минимум дня: план сна + одна лёгкая победа",
    "health.cta.task.move": "30 мин телу (ходьба / растяжка / тренировка) — без героизма",
    "health.cta.task.body": "Сброс тела: вода + 10 мин растяжки + раньше спать",
    "health.cta.task.mind": "Слить голову 10 мин на бумагу, потом один крошечный шаг",
    "health.cta.task.decline": "Остановить сползание: лёгкая победа + защитить сон",
    "health.cta.task.solid": "Поставь один слот «с–до» на сегодня — держи серию",
    "health.cta.task.neutral": "Одно «моё» дело к годовой цели — не суета",
    "health.cta.task.empty": "Сделай чек-ин здоровья — чтобы Сэнко говорила по делу",
    "health.daysLogged": "{n}/7 дней с записями",
    "health.avgSleep": "сон ~{v} ч",
    "health.avgMood": "настрой ~{v}",
    "health.avgStress": "стресс ~{v}",
    "health.avgScore": "неделя Σ ~{v}",
    "health.flag.empty": "Чек-ина ещё нет",
    "health.flag.sleepLow": "Мало сна",
    "health.flag.sleepHigh": "Слишком много сна",
    "health.flag.sleepOk": "Сон в норме",
    "health.flag.energyLow": "Энергия на нуле",
    "health.flag.moodLow": "Настрой в подвале",
    "health.flag.moodHigh": "Настрой сильный",
    "health.flag.stressHigh": "Стресс скачет",
    "health.flag.focusLow": "Фокус каша",
    "health.flag.focusHigh": "Фокус острый",
    "health.flag.weightUp": "Вес ползёт вверх",
    "health.flag.weightDown": "Вес ползёт вниз",
    "health.flag.bmiHigh": "ИМТ высокий",
    "health.flag.bmiSoft": "ИМТ смягчается",
    "health.flag.bmiOk": "ИМТ в диапазоне",
    "health.flag.declining": "Спад за 2 недели",
    "health.flag.improving": "Рост за 2 недели",
    "health.flag.solid": "Крепкий день",
    "health.flag.wrecked": "Тяжёлый день",
    "health.flag.mindRough": "Голова под прессом",
    "health.flag.bodyRough": "Телу нужен уход",


    "guide.html": `
      <h2>TimeNest — простыми словами</h2>
      <p class="lead">Эта программа помогает <strong>тратить день с умыслом</strong>. Книжки читать не обязательно. Всё хранится только у тебя на устройстве. Лиса Сэнко — подруга: подбадривает и иногда подталкивает.</p>

      <h3>Главная мысль за минуту</h3>
      <p>У всех примерно одинаково часов. Разница — <strong>на что ты их тратишь</strong>.</p>
      <ol class="guide-tabs-list">
        <li><strong>Понять, куда идёшь</strong> (цели).</li>
        <li><strong>Сделать сегодня пару настоящих дел</strong> (не «занятость для вида»).</li>
        <li><strong>Вписать важное в расписание</strong> (как встречу в календаре).</li>
        <li><strong>Заметить, кто/что крадёт время</strong>.</li>
        <li><strong>Беречь сон и силы</strong> — без них ничего не едет.</li>
      </ol>

      <h3>Что такое «кубик времени»?</h3>
      <p>Представь LEGO-кирпичики по <strong>10 минут</strong>. Пока ты не спишь, их примерно <strong>100</strong>. Защищённый час = 6 кирпичиков. Программа просто помогает увидеть: «кирпичики ушли в цель или в пустоту?»</p>

      <h3>Что где лежит</h3>
      <div class="guide-steps">
        <div class="guide-step"><span class="guide-n">1</span><div><strong>Сейчас</strong> — входная дверь. Поддержка → дела → защити время → таймер. Сюда заходи каждый день.</div></div>
        <div class="guide-step"><span class="guide-n">2</span><div><strong>День</strong> — полный день: список, расписание «с–до», честные заметки, отчёт недели, воры времени внизу.</div></div>
        <div class="guide-step"><span class="guide-n">3</span><div><strong>Фокус</strong> — таймер, чтобы начать, даже когда лень. Только одно дело.</div></div>
        <div class="guide-step"><span class="guide-n">4</span><div><strong>Цели</strong> (Ещё) — мечты + 3 цели на год + «нравится ли жизнь?» + топлива (время, силы, деньги, уважение).</div></div>
        <div class="guide-step"><span class="guide-n">5</span><div><strong>Здоровье</strong> — как ты себя чувствуешь. Сэнко может подколоть и кинуть шаг в День.</div></div>
        <div class="guide-step"><span class="guide-n">6</span><div><strong>Книги</strong> — по желанию. Можно не читать и всё равно пользоваться программой.</div></div>
        <div class="guide-step"><span class="guide-n">7</span><div><strong>Чип «цель»</strong> (вверху) — «сколько дел закрыто сегодня». Меняй число. Заполняется делами из зоны «моё».</div></div>
        <div class="guide-step"><span class="guide-n">8</span><div><strong>Резервная копия</strong> (Ещё) — сохрани все данные в файл, чтобы ничего не пропало.</div></div>
      </div>

      <h3>Слова, которые встретятся</h3>
      <ul class="guide-tabs-list">
        <li><strong>Моё / Чужое / Не моё</strong> — кто реально может это сделать? В счёт дня идёт только «Моё».</li>
        <li><strong>Лёгкая победа</strong> — крошечное дело, чтобы почувствовать прогресс.</li>
        <li><strong>Защищённое время</strong> — «с–до», которое не отменяешь из-за ерунды.</li>
        <li><strong>Воры времени / монстры</strong> — кто или что крадёт часы.</li>
        <li><strong>Мёртвое дело</strong> — то, что пора бросить, а не полировать вечно.</li>
        <li><strong>Хочу → Знаю → Делаю</strong> — хочешь? знаешь как? тогда сделай кусочек сегодня.</li>
      </ul>

      <h3>Хороший день выглядит так</h3>
      <ol class="guide-tabs-list">
        <li>Открой <strong>Сейчас</strong>.</li>
        <li>Добавь 1–3 маленьких реальных дела.</li>
        <li>Впиши в расписание 25–50 минут.</li>
        <li>Нажми <strong>Запустить таймер</strong> и делай одно.</li>
        <li>Ставь галочки. Смотри, как заполняется чип цели вверху.</li>
        <li>Раз в неделю открой День и глянь карточку недели.</li>
      </ol>

      <div class="guide-cta">
        <button type="button" class="btn primary" id="guideStartGoals">Написать цель</button>
        <button type="button" class="btn" id="guideStartDay">К Дню</button>
      </div>
      <p class="muted tiny" style="margin-top:1rem">Идеи навеяны простыми книгами про время. Читать их не обязательно. Это твой личный инструмент.</p>
    `,
  };

  Object.assign(NestI18n.dict.en, en);
  Object.assign(NestI18n.dict.ru, ru);
})();
