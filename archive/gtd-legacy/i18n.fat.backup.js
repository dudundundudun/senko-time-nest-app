/**
 * TimeNest i18n — English / Russian
 */
const NestI18n = (() => {
  const KEY = "timenest.lang";
  let lang = "en";

  const dict = {
    en: {
      "brand.sub": "TODAY",
      "goal.title": "Today's goal",
      "goal.count": "{done} / {target} tasks done today",
      "goal.howMany": "How many?",
      "goal.help":
        "<strong>What is this?</strong> Pick a small number of real tasks to finish today (try 3). Check them off on the <em>Do</em> tab. When the bar fills, you win the day — and Senko may unlock outfits.",
      "insight.0": "Tip: finished tasks beat looking busy.",
      "insight.1": "Tip: do important calm work, not only fires.",
      "insight.2": "Tip: dump thoughts first, sort them second.",
      "insight.3": "Tip: one quiet focus block beats ten distracted minutes.",
      "insight.4": "Tip: sleep is a productivity tool. Seriously.",
      "insight.5": "Tip: a few high-impact tasks beat a long fake list.",
      "insight.6": "Tip: open Help if any tab confuses you.",

      "tab.guide": "Help",
      "tab.today": "Do",
      "tab.capture": "Inbox",
      "tab.matrix": "Sort",
      "tab.focus": "Focus",
      "tab.plan": "Schedule",
      "tab.review": "Weekly",
      "tab.condition": "Health",
      "tab.projects": "Life areas",

      "theme.light": "Switch to dark mode",
      "theme.dark": "Switch to light mode",
      "lang.toggle": "RU",
      "lang.toggleTitle": "Switch language / Сменить язык",

      "sfw.label": "Safe outfits",
      "sfw.title": "When on, flirty outfits stay locked until you finish today's goal",
      "sfw.locked": "🔒 Locked until goal",
      "sfw.unlocked": "✨ Unlocked today",
      "sfw.open": "✨ All outfits open",
      "sfw.help": "Scroll her outfits. Finish your daily goal to unlock the flirty ones (if Safe outfits is on).",
      "outfit.surprise": "Surprise me",
      "senko.defaultLine": "Hey. Dump your brain, pick one small step, and I will cheer. Open Help if you are lost.",

      "do.intro":
        "<strong>Do tab</strong> = your “ready list.” Only stuff you already clarified shows here. Tick the box when finished. That counts toward today's goal.",
      "do.ready": "Ready to do",
      "do.addThought": "+ Add thought",
      "do.readyHelp": "These are small next steps — not huge vague projects.",
      "do.empty": "Nothing ready yet. Go to Inbox, add thoughts, then press Make doable on each.",
      "do.important": "Important (not rushed)",
      "do.importantTag": "best kind of work",
      "do.importantHelp":
        "Big life stuff that isn't on fire: health, planning, real projects, people you care about. Try to do some of this, not only emergencies.",
      "do.q2Empty": "When you clarify a task, tick Important and leave Urgent off to put it here.",
      "do.schedule": "Today's schedule",
      "do.edit": "Edit",
      "do.blocksEmpty": "No time blocks yet. Use Schedule to save quiet hours for real work.",

      "inbox.intro":
        "<strong>Inbox</strong> = brain dump. Type fast. Don't sort yet. After dumping, use <strong>Make doable</strong> so each thing becomes one clear step.",
      "inbox.dump": "Brain dump",
      "inbox.step1": "step 1",
      "inbox.dumpHelp": "What is stuck in your head? Tasks, worries, ideas, errands — all fine.",
      "inbox.placeholder": "Type one thing, press Enter, repeat…",
      "inbox.save": "Save to inbox",
      "inbox.tips": "More tips",
      "inbox.hint": "Tip: one thought per line. “Call dentist” is better than “health stuff.”",
      "inbox.needs": "Needs clarifying",
      "inbox.needsHelp":
        "Press <strong>Make doable</strong>. Answer: what is the very next tiny step? Then save. Or trash it if it doesn't matter.",
      "inbox.empty": "Inbox empty. Nice — either dump more, or go to the Do tab.",
      "inbox.sorted": "Already sorted",
      "inbox.filterHelp": "Filter the list if it's long. “High-impact” = the few tasks that matter most.",
      "inbox.sortedEmpty": "Nothing here yet. Clarify something from the inbox above.",
      "filter.next": "Ready to do",
      "filter.waiting": "Waiting on someone",
      "filter.someday": "Someday / maybe",
      "filter.open": "All open",
      "filter.leverage": "High-impact only",
      "filter.done": "Done",
      "filter.allAreas": "All life areas",

      "sort.intro":
        "<strong>Sort</strong> shows four boxes. You set Important / Urgent when you clarify a task. <strong>Try to live in “Important, not rushed”</strong> — that's planning, health, real progress. Less time on fake-urgent noise and pure time-wasters.",
      "sort.title": "Four boxes",
      "sort.tag": "simple priority map",
      "q.1.name": "On fire",
      "q.1.short": "Fire",
      "q.1.blurb": "Important AND urgent — do it, then try to stop living only here.",
      "q.2.name": "Matters (calm)",
      "q.2.short": "Calm",
      "q.2.blurb": "Important but not rushed — health, real projects, people. Best place to spend time.",
      "q.3.name": "Fake urgent",
      "q.3.short": "Noise",
      "q.3.blurb": "Feels urgent but isn't really yours — other people's chaos. Say no more often.",
      "q.4.name": "Meh / waste",
      "q.4.short": "Meh",
      "q.4.blurb": "Not important, not urgent — scroll, busywork. Cut it when you can.",
      "q.2.empty": "Empty — mark a task Important (not Urgent) when you clarify.",
      "q.empty": "Empty.",

      "focus.intro":
        "<strong>Focus</strong> is a quiet timer. Pick one task, start the clock, don't switch tabs for fun. When it ends, stretch. That is it.",
      "focus.title": "Focus timer",
      "focus.workShort": "Short focus",
      "focus.workLong": "Long focus",
      "focus.break": "Break time",
      "focus.tip": "Tip: 25 min if you are rusty, 50 if you can sit still longer.",
      "focus.what": "What are you working on? (optional)",
      "focus.free": "— just focus, no task linked —",
      "focus.start": "Start",
      "focus.pause": "Pause",
      "focus.reset": "Reset",
      "focus.min25": "25 min",
      "focus.min50": "50 min",
      "focus.min90": "90 min",
      "focus.break10": "Break 10",
      "focus.sessions": "sessions today",
      "focus.minutes": "focus min today",

      "plan.intro":
        "<strong>Schedule</strong> = put work on the clock so it actually happens. Example: 9:00–10:30 “Write report”. Big chunks beat tiny scraps of time.",
      "plan.title": "Protect time",
      "plan.placeholder": "What will you do? (e.g. Study chapter 3)",
      "plan.save": "Save block",
      "plan.empty": "No blocks yet. Try one 60–90 minute block for something that matters.",

      "review.intro":
        "<strong>Weekly</strong> is your cleanup day. Tick the boxes (do the things for real), then press complete. Below: how many quiet focus minutes you actually got this week.",
      "review.title": "Weekly cleanup",
      "review.tag": "about once a week",
      "review.never": "Last cleanup: never. Do one when you can.",
      "review.today": "Last cleanup: today. Nice.",
      "review.ago": "Last cleanup: {days} day(s) ago.",
      "review.due": " You're due for one.",
      "review.c1": "Empty inbox (dump + clarify leftover stuff)",
      "review.c2": "Look at “ready to do” list — still true?",
      "review.c3": "Anything waiting on other people? Nudge them",
      "review.c4": "Someday list — keep, promote, or delete",
      "review.c5": "Put 1–2 “important not rushed” blocks on next week",
      "review.c6": "Mark which few tasks would move the needle most",
      "review.c7": "Delete or drop busywork that doesn't matter",
      "review.complete": "Mark weekly cleanup done",
      "review.auditTitle": "Focus time this week",
      "review.auditTag": "last 7 days",
      "review.auditSummary": "Quiet focus this week: {total} minutes total. More is usually better for hard work.",
      "review.auditLine": "{sessions} sessions · {completed} done",

      "health.intro":
        "<strong>Health</strong> = how you are doing in your body and head. Fill profile once. Then log a short check-in most days. After a week you'll see little graphs. This is for <em>you</em>, not a doctor app.",
      "health.scoreTitle": "How am I doing? (score)",
      "health.scoreBlurbEmpty": "Save a check-in below. Higher score = better day overall.",
      "health.scoreBlurb": "Made from sleep, energy, mood, stress, focus, anxiety, body feel. Higher is better.",
      "health.trendNeed": "Trend: log about a week to compare.",
      "health.trendUp": "↑ +{d} vs last week — getting better",
      "health.trendDown": "↓ {d} vs last week — be gentle, look at sleep/stress",

      "health.trendFlat": "→ About the same as last week",
      "health.profile": "About you",
      "health.profileTag": "set once",
      "health.name": "Your name (optional)",
      "health.namePh": "What should Senko call the vibe",
      "health.units": "Units",
      "health.metric": "Metric (kg, cm)",
      "health.imperial": "Imperial (lb, ft/in)",
      "health.sex": "Sex (optional, BMI context only)",
      "health.sexNone": "Prefer not to say",
      "health.sexF": "Female",
      "health.sexM": "Male",
      "health.sexO": "Other",
      "health.heightCm": "Height (cm)",
      "health.weightGoalKg": "Weight goal (kg)",
      "health.heightFt": "Height (ft)",
      "health.heightIn": "Height (in)",
      "health.weightGoalLb": "Weight goal (lb)",
      "health.sleepGoal": "Sleep goal (hours)",
      "health.baseline": "Notes about you (optional)",
      "health.baselinePh": "Private on this device. e.g. goals, injuries, ADHD, training plan…",
      "health.saveProfile": "Save about you",
      "health.bmiEmpty": "BMI: — (add height + a weight check-in · rough number only, not medical advice)",
      "health.bmiLine": "BMI: {b} · {label} · not medical advice",
      "health.checkin": "Daily check-in",
      "health.checkinHelp": "Be honest. Sliders: 1 = low / bad, 5 = high / good (for stress & anxiety, lower is better).",
      "health.weightKg": "Weight (kg)",
      "health.weightLb": "Weight (lb)",
      "health.sleepH": "Sleep (hours)",
      "health.sleepQ": "Sleep quality",
      "health.energy": "Energy",
      "health.mood": "Mood",
      "health.stress": "Stress",
      "health.focus": "Focus clarity",
      "health.anxiety": "Anxiety",
      "health.body": "Body feel",
      "health.steps": "Steps",
      "health.exercise": "Exercise (min)",
      "health.water": "Water (glasses)",
      "health.caffeine": "Caffeine (cups)",
      "health.alcohol": "Alcohol (drinks)",
      "health.thoughts": "Head notes (thoughts, mood story)",
      "health.thoughtsPh": "Brain fog, wins, anxiety, therapy note…",
      "health.bodyNotes": "Body notes",
      "health.bodyNotesPh": "Sore, sick, period, diet trial…",
      "health.saveCheckin": "Save check-in",
      "health.history": "Past days",
      "health.historyTag": "last 28 · click a row to edit",
      "health.historyEmpty": "No check-ins yet. One honest day starts the chart.",
      "health.spark.weight": "Weight",
      "health.spark.sleep": "Sleep h",
      "health.spark.energy": "Energy",
      "health.spark.mood": "Mood",
      "health.spark.stress": "Stress",
      "health.spark.focus": "Focus",
      "health.spark.exercise": "Exercise",
      "health.spark.need": "Need 2+ points",
      "bmi.under": "Underweight range",
      "bmi.ok": "Healthy range (general)",
      "bmi.over": "Overweight range",
      "bmi.high": "Higher range — track trend, not shame",

      "areas.intro":
        "<strong>Life areas</strong> are simple labels: Work, Home, Health, Friends… When you clarify a task you can put it in an area so lists stay tidy.",
      "areas.title": "Your life areas",
      "areas.tag": "optional labels",
      "areas.ph": "e.g. Side project, Gym, Family",
      "areas.add": "Add",
      "areas.open": "{n} open",

      "footer": "Stays on this device · Open Help anytime · Senko is watching (kindly)",

      "btn.clarify": "Make doable",
      "btn.edit": "Edit",
      "btn.delete": "Delete",
      "btn.complete": "Complete",

      "clarify.title": "Make it doable",
      "clarify.help": "Turn a vague thought into one small step you could actually start.",
      "clarify.next": "Next tiny step",
      "clarify.nextPh": "e.g. Call dentist, open the PDF, text Sam…",
      "clarify.outcome": "Done looks like… (optional)",
      "clarify.outcomePh": "What is true when this is finished?",
      "clarify.area": "Life area",
      "clarify.important": "Important (matters for real life)",
      "clarify.urgent": "Urgent (deadline / on fire)",
      "clarify.leverage": "High-impact (big result for the effort)",
      "clarify.where": "Where does it go?",
      "clarify.statusNext": "Ready to do",
      "clarify.statusWaiting": "Waiting on someone",
      "clarify.statusSomeday": "Someday / maybe later",
      "clarify.due": "Due date (optional)",
      "clarify.trash": "Delete it",
      "clarify.cancel": "Cancel",
      "clarify.save": "Save step",

      "edit.title": "Edit task",
      "edit.original": "Original thought",
      "edit.next": "Next tiny step",
      "edit.outcome": "Done looks like…",
      "edit.area": "Life area",
      "edit.status": "Status",
      "edit.statusInbox": "Still in inbox",
      "edit.statusNext": "Ready to do",
      "edit.statusWaiting": "Waiting on someone",
      "edit.statusSomeday": "Someday / maybe",
      "edit.important": "Important",
      "edit.urgent": "Urgent",
      "edit.leverage": "High-impact",
      "edit.due": "Due",
      "edit.cancel": "Cancel",
      "edit.save": "Save",

      "status.next": "next",
      "status.waiting": "waiting",
      "status.someday": "someday",
      "status.inbox": "inbox",
      "badge.today": "Today",
      "badge.overdue": "Overdue {date}",
      "badge.8020": "80/20",

      "guide.html": "", // filled below after object - use function
      "tip.0": "Tip: one thought each time. “Call dentist” beats “fix my health.”",
      "tip.1": "Tip: dump tasks, worries, ideas, errands — if it nags you, type it.",
      "tip.2": "Tip: don't sort while dumping. Empty first, organize second.",
      "tip.3": "Tip: vague is OK for now. You'll pick a tiny step when you Make doable.",
      "tip.4": "Tip: go fast and messy. Pretty lists come later.",

      "notify.focusDone": "Focus block complete. Stretch — Senko insists.",
      "notify.breakDone": "Break over. Ready for another block?",
      "companion.name": "Senko",
      "fb.fab": "Flag",
      "fb.title": "Flag a mistake",
      "fb.help": "Wrong text, bad wording, unclear button, or a bug? Save a note. It stays on this device. Later export the list to fix things.",
      "fb.kind": "What kind?",
      "fb.kindText": "Wrong / awkward text",
      "fb.kindTr": "Translation",
      "fb.kindUi": "Unclear UI",
      "fb.kindBug": "Bug / broken",
      "fb.kindOther": "Other",
      "fb.where": "Where? (tab, button, phrase…)",
      "fb.wherePh": "e.g. Health tab, button label",
      "fb.wrong": "What's wrong?",
      "fb.wrongPh": "Paste the bad text or describe the bug",
      "fb.better": "How should it be? (optional)",
      "fb.betterPh": "Better wording or expected behavior",
      "fb.note": "Extra note (optional)",
      "fb.notePh": "Anything else",
      "fb.list": "My flags",
      "fb.cancel": "Cancel",
      "fb.save": "Save flag",
      "fb.listTitle": "Saved flags",
      "fb.listHelp": "Open items wait to be fixed. Export JSON when you want corrections done.",
      "fb.export": "Export JSON",
      "fb.clearFixed": "Clear fixed",
      "fb.close": "Close",
      "fb.empty": "No flags yet.",
      "fb.saved": "Saved. Thanks — we can fix it later.",
      "fb.markFixed": "Mark fixed",
      "fb.reopen": "Reopen",
      "fb.delete": "Delete",
      "fb.ctx": "Auto: tab {tab} · lang {lang} · theme {theme}",
      "fb.statusOpen": "open",
      "fb.statusFixed": "fixed",

    },

    ru: {
      "brand.sub": 'СЕГОДНЯ',
      "goal.title": 'Цель на сегодня',
      "goal.count": '{done} / {target} дел сделано сегодня',
      "goal.howMany": 'Сколько?',
      "goal.help": '<strong>Что это?</strong> Выбери, сколько реальных дел хочешь закрыть сегодня (например, 3). Отмечай их на вкладке <em>Дела</em>. Когда полоска заполнится — день удался, и Сэнко может открыть наряды.',
      "insight.0": 'Совет: лучше довести дело до конца, чем весь день «быть занятым».',
      "insight.1": 'Совет: делай и важное спокойное, не только авралы.',
      "insight.2": 'Совет: сначала выпиши мысли, потом разбирай.',
      "insight.3": 'Совет: один спокойный час фокуса лучше десяти рваных минут.',
      "insight.4": 'Совет: сон — тоже про продуктивность. Серьёзно.',
      "insight.5": 'Совет: пара сильных дел лучше длинного пустого списка.',
      "insight.6": 'Совет: если запутался — открой «Справку».',
      "tab.guide": 'Справка',
      "tab.today": 'Дела',
      "tab.capture": 'Входящие',
      "tab.matrix": 'Сортировка',
      "tab.focus": 'Фокус',
      "tab.plan": 'Расписание',
      "tab.review": 'Неделя',
      "tab.condition": 'Здоровье',
      "tab.projects": 'Сферы жизни',
      "theme.light": 'Тёмная тема',
      "theme.dark": 'Светлая тема',
      "lang.toggle": 'EN',
      "lang.toggleTitle": 'Сменить язык / Switch language',
      "sfw.label": 'Скрыть пикантное',
      "sfw.title": 'Если включено, пикантные наряды закрыты, пока не выполнена цель дня',
      "sfw.locked": '🔒 Закрыто до цели',
      "sfw.unlocked": '✨ Сегодня открыто',
      "sfw.open": '✨ Все наряды открыты',
      "sfw.help": 'Листай образы Сэнко. Выполни цель дня — и откроются пикантные (если стоит «Скрыть пикантное»).',
      "outfit.surprise": 'Случайный',
      "senko.defaultLine": 'Привет. Выпиши, что крутится в голове, выбери маленький шаг — я поддержу. Запутался? Открой «Справку».',
      "companion.name": 'Сэнко',
      "fb.fab": "Флаг",
      "fb.title": "Отметить неточность",
      "fb.help": "Кривой текст, странный перевод, непонятная кнопка или баг? Запиши здесь. Всё на этом устройстве. Потом можно выгрузить список и поправить.",
      "fb.kind": "Что это?",
      "fb.kindText": "Кривой / странный текст",
      "fb.kindTr": "Перевод",
      "fb.kindUi": "Непонятный интерфейс",
      "fb.kindBug": "Баг / не работает",
      "fb.kindOther": "Другое",
      "fb.where": "Где? (вкладка, кнопка, фраза…)",
      "fb.wherePh": "напр. Здоровье, подпись кнопки",
      "fb.wrong": "Что не так?",
      "fb.wrongPh": "Вставь плохой текст или опиши баг",
      "fb.better": "Как лучше? (необязательно)",
      "fb.betterPh": "Нормальная формулировка или ожидаемое поведение",
      "fb.note": "Ещё заметка (необяз.)",
      "fb.notePh": "Что угодно ещё",
      "fb.list": "Мои флаги",
      "fb.cancel": "Отмена",
      "fb.save": "Сохранить",
      "fb.listTitle": "Сохранённые флаги",
      "fb.listHelp": "Открытые ждут правки. Выгрузи JSON, когда захочешь, чтобы всё поправили.",
      "fb.export": "Выгрузить JSON",
      "fb.clearFixed": "Убрать исправленные",
      "fb.close": "Закрыть",
      "fb.empty": "Флагов пока нет.",
      "fb.saved": "Сохранила. Спасибо — потом поправим.",
      "fb.markFixed": "Исправлено",
      "fb.reopen": "Снова открыть",
      "fb.delete": "Удалить",
      "fb.ctx": "Авто: вкладка {tab} · язык {lang} · тема {theme}",
      "fb.statusOpen": "открыто",
      "fb.statusFixed": "исправлено",

      "do.intro": '<strong>Дела</strong> — список того, что уже можно делать. Здесь только понятные шаги. Поставил галочку — засчиталось в цель дня.',
      "do.ready": 'Можно делать',
      "do.addThought": '+ Добавить мысль',
      "do.readyHelp": 'Это маленькие следующие шаги, а не огромные размытые проекты.',
      "do.empty": 'Пока пусто. Зайди во «Входящие», накидай мысли и нажми «Сделать шагом».',
      "do.important": 'Важное (не горит)',
      "do.importantTag": 'лучшая работа',
      "do.importantHelp": 'То, что важно для жизни, но без пожара: здоровье, планы, настоящие проекты, близкие. Старайся делать и это, не только авралы.',
      "do.q2Empty": 'Когда превращаешь мысль в шаг, отметь «Важно» и не ставь «Срочно» — она попадёт сюда.',
      "do.schedule": 'Расписание на сегодня',
      "do.edit": 'Изменить',
      "do.blocksEmpty": 'Блоков пока нет. В «Расписании» забронируй тихие часы для нормальной работы.',
      "inbox.intro": '<strong>Входящие</strong> — выгрузка из головы. Пиши быстро, не сортируй. Потом нажми <strong>Сделать шагом</strong>, чтобы из мысли получилось одно ясное действие.',
      "inbox.dump": 'Выгрузка из головы',
      "inbox.step1": 'шаг 1',
      "inbox.dumpHelp": 'Что крутится в голове? Дела, тревоги, идеи, поручения — всё подходит.',
      "inbox.placeholder": 'Одно дело — Enter — следующее…',
      "inbox.save": 'Во входящие',
      "inbox.tips": 'Ещё советы',
      "inbox.hint": 'Совет: одна мысль за раз. «Позвонить стоматологу» лучше, чем «здоровье».',
      "inbox.needs": 'Нужно уточнить',
      "inbox.needsHelp": 'Жми <strong>Сделать шагом</strong>. Напиши самый маленький следующий шаг. Сохрани. Или удали, если не важно.',
      "inbox.empty": 'Входящие пусты. Можно накидать ещё — или идти во вкладку «Дела».',
      "inbox.sorted": 'Уже разобрано',
      "inbox.filterHelp": 'Если список длинный — включи фильтр. «Сильный эффект» — те дела, что дают больше всего.',
      "inbox.sortedEmpty": 'Пока пусто. Преврати что-нибудь из входящих в шаг.',
      "filter.next": 'Можно делать',
      "filter.waiting": 'Жду кого-то',
      "filter.someday": 'Когда-нибудь',
      "filter.open": 'Все открытые',
      "filter.leverage": 'Только сильный эффект',
      "filter.done": 'Сделано',
      "filter.allAreas": 'Все сферы',
      "sort.intro": '<strong>Сортировка</strong> — четыре коробки. «Важно» и «Срочно» ты ставишь, когда делаешь шаг из мысли. <strong>Старайся чаще быть в «Важно, но не горит»</strong> — там планы, здоровье и настоящий прогресс. Меньше ложной срочности и пустой суеты.',
      "sort.title": 'Четыре коробки',
      "sort.tag": 'простые приоритеты',
      "q.1.name": 'Горит',
      "q.1.short": 'Огонь',
      "q.1.blurb": 'Важно и срочно — сделай, но не живи только здесь.',
      "q.2.name": 'Важно (спокойно)',
      "q.2.short": 'Спокойноно',
      "q.2.blurb": 'Важно, но не горит — здоровье, проекты, люди. Лучшее место для времени.',
      "q.3.name": 'Кажется срочным',
      "q.3.short": 'Шум',
      "q.3.blurb": 'Орёт, но часто это чужой хаос. Чаще говори «нет».',
      "q.4.name": 'Ерунда',
      "q.4.short": 'Ерунда',
      "q.4.blurb": 'Не важно и не срочно — лента, псевдоработа. Режь, когда можешь.',
      "q.2.empty": 'Пусто — при уточнении отметь «Важно» (без «Срочно»).',
      "q.empty": 'Пусто.',
      "focus.intro": '<strong>Фокус</strong> — тихий таймер. Одно дело, старт, не прыгай по вкладкам. Кончилось — потянись. Всё.',
      "focus.title": 'Таймер фокуса',
      "focus.workShort": 'Короткий фокус',
      "focus.workLong": 'Длинный фокус',
      "focus.break": 'Перерыв',
      "focus.tip": 'Совет: 25 минут, если только раскачиваешься; 50 — если можешь сидеть дольше.',
      "focus.what": 'Над чем работаешь? (необязательно)',
      "focus.free": '— просто фокус, без привязки —',
      "focus.start": 'Старт',
      "focus.pause": 'Пауза',
      "focus.reset": 'Сброс',
      "focus.min25": '25 мин',
      "focus.min50": '50 мин',
      "focus.min90": '90 мин',
      "focus.break10": 'Перерыв 10',
      "focus.sessions": 'сессий сегодня',
      "focus.minutes": 'мин фокуса сегодня',
      "plan.intro": '<strong>Расписание</strong> — поставь работу на часы, чтобы она случилась. Пример: 9:00–10:30 «Писать отчёт». Большие куски лучше мелких обрывков.',
      "plan.title": 'Забронировать время',
      "plan.placeholder": 'Что будешь делать? (например: глава 3)',
      "plan.save": 'Сохранить блок',
      "plan.empty": 'Блоков пока нет. Попробуй один на 60–90 минут для чего-то важного.',
      "review.intro": '<strong>Неделя</strong> — день лёгкой уборки. Отметь пункты (лучше реально сделать), потом нажми «готово». Ниже — сколько тихих минут фокуса набралось за неделю.',
      "review.title": 'Недельная уборка',
      "review.tag": 'примерно раз в неделю',
      "review.never": 'Последняя уборка: ещё не было. Сделай, когда сможешь.',
      "review.today": 'Последняя уборка: сегодня. Отлично.',
      "review.ago": 'Последняя уборка: {days} дн. назад.',
      "review.due": ' Пора бы сделать.',
      "review.c1": 'Очистить входящие (выгрузить и разобрать остатки)',
      "review.c2": 'Список «можно делать» — всё ещё актуально?',
      "review.c3": 'Жду кого-то? Напомнить им',
      "review.c4": 'Список «когда-нибудь» — оставить, поднять или удалить',
      "review.c5": 'Поставить 1–2 блока «важно, не горит» на следующую неделю',
      "review.c6": 'Отметить, какие немногие дела сильнее всего двигают результат',
      "review.c7": 'Убрать суету, которая не важна',
      "review.complete": 'Отметить уборку сделанной',
      "review.auditTitle": 'Фокус за неделю',
      "review.auditTag": 'последние 7 дней',
      "review.auditSummary": 'Тихий фокус за неделю: {total} мин. Обычно чем больше — тем лучше для сложной работы.',
      "review.auditLine": '{sessions} сессий · {completed} сделано',
      "health.intro": '<strong>Здоровье</strong> — как ты в теле и в голове. Один раз заполни «О тебе». Потом почти каждый день короткий чек-ин. Через неделю появятся графики. Это для <em>тебя</em>, не замена врачу.',
      "health.scoreTitle": 'Как я сегодня?',
      "health.scoreBlurbEmpty": 'Сохрани чек-ин ниже. Чем выше оценка — тем лучше день в среднем.',
      "health.scoreBlurb": 'Считается из сна, энергии, настроения, стресса, фокуса, тревоги и ощущения тела. Выше — лучше.',
      "health.trendNeed": 'Тренд: веди записи примерно неделю, чтобы было с чем сравнить.',
      "health.trendUp": '↑ +{d} к прошлой неделе — становится лучше',
      "health.trendDown": '↓ {d} к прошлой неделе — мягко глянь на сон и стресс',
      "health.trendFlat": '→ Примерно как на прошлой неделе',
      "health.profile": 'О тебе',
      "health.profileTag": 'один раз',
      "health.name": 'Имя (необязательно)',
      "health.namePh": 'Как к тебе обращаться',
      "health.units": 'Единицы',
      "health.metric": 'Метрические (кг, см)',
      "health.imperial": 'Американские (фунты, футы)',
      "health.sex": 'Пол (необязательно, только для ИМТ)',
      "health.sexNone": 'Не указывать',
      "health.sexF": 'Женский',
      "health.sexM": 'Мужской',
      "health.sexO": 'Другое',
      "health.heightCm": 'Рост (см)',
      "health.weightGoalKg": 'Цель по весу (кг)',
      "health.heightFt": 'Рост (футы)',
      "health.heightIn": 'Рост (дюймы)',
      "health.weightGoalLb": 'Цель по весу (фунты)',
      "health.sleepGoal": 'Цель сна (часы)',
      "health.baseline": 'Заметки о себе (необязательно)',
      "health.baselinePh": 'Только на этом устройстве. Цели, травмы, особенности, план тренировок…',
      "health.saveProfile": 'Сохранить',
      "health.bmiEmpty": 'ИМТ: — (добавь рост и вес · грубая цифра, не совет врача)',
      "health.bmiLine": 'ИМТ: {b} · {label} · не совет врача',
      "health.checkin": 'Чек-ин дня',
      "health.checkinHelp": 'Честно. Ползунки: 1 — мало/плохо, 5 — много/хорошо (стресс и тревога: чем ниже, тем лучше).',
      "health.weightKg": 'Вес (кг)',
      "health.weightLb": 'Вес (фунты)',
      "health.sleepH": 'Сон (часы)',
      "health.sleepQ": 'Качество сна',
      "health.energy": 'Энергия',
      "health.mood": 'Настроение',
      "health.stress": 'Стресс',
      "health.focus": 'Ясность в голове',
      "health.anxiety": 'Тревога',
      "health.body": 'Ощущение тела',
      "health.steps": 'Шаги',
      "health.exercise": 'Движение (мин)',
      "health.water": 'Вода (стаканы)',
      "health.caffeine": 'Кофеин (чашки)',
      "health.alcohol": 'Алкоголь (порции)',
      "health.thoughts": 'Заметки про голову',
      "health.thoughtsPh": 'Туман, победы, тревога, мысль после разговора…',
      "health.bodyNotes": 'Заметки про тело',
      "health.bodyNotesPh": 'Болит, болею, цикл, эксперимент с едой…',
      "health.saveCheckin": 'Сохранить чек-ин',
      "health.history": 'Прошлые дни',
      "health.historyTag": '28 дней · нажми на строку, чтобы править',
      "health.historyEmpty": 'Чек-инов пока нет. Один честный день — и график начнётся.',
      "health.spark.weight": 'Вес',
      "health.spark.sleep": 'Сон, ч',
      "health.spark.energy": 'Энергия',
      "health.spark.mood": 'Настрой',
      "health.spark.stress": 'Стресс',
      "health.spark.focus": 'Фокус',
      "health.spark.exercise": 'Движение',
      "health.spark.need": 'Нужно 2+ записи',
      "bmi.under": 'ниже обычного диапазона',
      "bmi.ok": 'в обычном диапазоне',
      "bmi.over": 'чуть выше обычного',
      "bmi.high": 'выше — смотри тренд, не стыд',
      "areas.intro": '<strong>Сферы жизни</strong> — простые ярлыки: Работа, Дом, Здоровье, Друзья… Когда делаешь шаг из мысли, можно повесить ярлык — списки будут понятнее.',
      "areas.title": 'Твои сферы',
      "areas.tag": 'необязательные ярлыки',
      "areas.ph": 'например: Побочный проект, Зал, Семья',
      "areas.add": 'Добавить',
      "areas.open": '{n} открыто',
      "footer": 'Всё на этом устройстве · «Справка» всегда рядом · Сэнко рядом — и по-доброму',
      "btn.clarify": 'Сделать шагом',
      "btn.edit": 'Изменить',
      "btn.delete": 'Удалить',
      "btn.complete": 'Готово',
      "clarify.title": 'Сделать шагом',
      "clarify.help": 'Преврати размытую мысль в один маленький шаг, с которого реально начать.',
      "clarify.next": 'Следующий маленький шаг',
      "clarify.nextPh": 'например: позвонить стоматологу, открыть PDF, написать Саше…',
      "clarify.outcome": 'Когда будет готово… (необязательно)',
      "clarify.outcomePh": 'Что станет правдой, когда закончишь?',
      "clarify.area": 'Сфера жизни',
      "clarify.important": 'Важно (для реальной жизни)',
      "clarify.urgent": 'Срочно (срок / горит)',
      "clarify.leverage": 'Сильный эффект (много толку на усилия)',
      "clarify.where": 'Куда положить?',
      "clarify.statusNext": 'Можно делать',
      "clarify.statusWaiting": 'Жду кого-то',
      "clarify.statusSomeday": 'Когда-нибудь / может быть',
      "clarify.due": 'Срок (необязательно)',
      "clarify.trash": 'Удалить',
      "clarify.cancel": 'Отмена',
      "clarify.save": 'Сохранить шаг',
      "edit.title": 'Изменить задачу',
      "edit.original": 'Исходная мысль',
      "edit.next": 'Следующий маленький шаг',
      "edit.outcome": 'Когда будет готово…',
      "edit.area": 'Сфера жизни',
      "edit.status": 'Статус',
      "edit.statusInbox": 'Ещё во входящих',
      "edit.statusNext": 'Можно делать',
      "edit.statusWaiting": 'Жду кого-то',
      "edit.statusSomeday": 'Когда-нибудь',
      "edit.important": 'Важно',
      "edit.urgent": 'Срочно',
      "edit.leverage": 'Сильный эффект',
      "edit.due": 'Срок',
      "edit.cancel": 'Отмена',
      "edit.save": 'Сохранить',
      "status.next": 'к делу',
      "status.waiting": 'жду',
      "status.someday": 'потом',
      "status.inbox": 'входящие',
      "badge.today": 'Сегодня',
      "badge.overdue": 'Просрочено {date}',
      "badge.8020": 'эффект',
      "tip.0": 'Совет: одна мысль за раз. «Позвонить стоматологу» лучше, чем «разобраться со здоровьем».',
      "tip.1": 'Совет: пиши дела, тревоги, идеи, поручения — если грызёт, выгружай.',
      "tip.2": 'Совет: не сортируй, пока выгружаешь. Сначала пусто в голове, потом порядок.',
      "tip.3": 'Совет: размыто — нормально. Маленький шаг выберешь кнопкой «Сделать шагом».',
      "tip.4": 'Совет: быстро и неидеально. Красивые списки — потом.',
      "notify.focusDone": 'Фокус закончен. Потянись — Сэнко настаивает.',
      "notify.breakDone": 'Перерыв кончился. Готов к ещё одному блоку?',
      "guide.html": `
    <div class="card-head"><h2>Справка — начни здесь</h2><span class="muted tiny">простой гид</span></div>
    <p class="lead"><strong>TimeNest</strong> помогает не держать всё в голове.
    Ты выписываешь мысли, превращаешь их в маленькие шаги, делаешь несколько в день
    и смотришь, как себя чувствуешь со временем.
    <strong>Сэнко</strong> (лисичка) — поддерживает и иногда мягко пинает.</p>
    <div class="guide-steps">
      <article class="guide-step"><h3><span class="step-num">1</span> Входящие — выгрузи голову</h3>
      <p>Пиши всё, что грызёт. По одному. Enter. <em>Не</em> сортируй. Просто выгружай.</p>
      <p class="muted tiny">Хорошо: «Написать маме» · Плохо: «Исправить всю жизнь»</p></article>
      <article class="guide-step"><h3><span class="step-num">2</span> Сделать шагом</h3>
      <p>На каждый пункт жми <strong>Сделать шагом</strong>. Напиши <em>следующий маленький шаг</em>
      (то, с чего можно начать за пару минут).</p>
      <p class="muted tiny">Пример: «Сдать налоги» → «Скачать выписку из банка»</p></article>
      <article class="guide-step"><h3><span class="step-num">3</span> Дела — отмечай</h3>
      <p>Открой <strong>Дела</strong>. Выбери одно. Сделай. Галочка. Повторяй, пока полоска цели не заполнится.</p></article>
      <article class="guide-step"><h3><span class="step-num">4</span> Фокус — тихая работа</h3>
      <p>Телефон в сторону. Таймер 25 или 50 минут. Одно дело, пока не прозвенит.</p></article>
      <article class="guide-step"><h3><span class="step-num">5</span> Здоровье — тело и настроение</h3>
      <p>Раз в день: сон, энергия, настроение, вес по желанию. Через недели увидишь линии. Без стыда — просто данные.</p></article>
      <article class="guide-step"><h3><span class="step-num">6</span> Неделя — лёгкая уборка</h3>
      <p>Раз в неделю открой <strong>Неделя</strong>, отметь список, нажми готово. Чтобы приложение не превратилось в свалку.</p></article>
    </div>
    <h3 class="guide-h">Что значат вкладки</h3>
    <ul class="guide-tabs-list">
      <li><strong>Справка</strong> — эта страница</li>
      <li><strong>Дела</strong> — готовый список + важное спокойное</li>
      <li><strong>Входящие</strong> — выгрузка мыслей, потом шаги</li>
      <li><strong>Сортировка</strong> — 4 коробки: срочно / важно. Лучше «важно, но не горит»</li>
      <li><strong>Фокус</strong> — тихий таймер против многозадачности</li>
      <li><strong>Расписание</strong> — блоки времени (встреча с собой)</li>
      <li><strong>Неделя</strong> — уборка + куда ушло время фокуса</li>
      <li><strong>Здоровье</strong> — вес, сон, настроение, заметки</li>
      <li><strong>Сферы жизни</strong> — ярлыки: Работа / Дом / Здоровье</li>
    </ul>
    <h3 class="guide-h">Слова, которые могут встретиться</h3>
    <dl class="guide-glossary">
      <div><dt>Следующий шаг</dt><dd>Конкретное действие. Не название огромного проекта.</dd></div>
      <div><dt>Важно</dt><dd>Имеет значение для жизни и целей — даже если никто не орёт.</dd></div>
      <div><dt>Срочно</dt><dd>Есть срок или прямо сейчас «горит».</dd></div>
      <div><dt>Сильный эффект</dt><dd>Немногие дела, которые дают большую часть результата.</dd></div>
      <div><dt>Скрыть пикантное</dt><dd>Пикантные картинки Сэнко закрыты, пока не выполнена цель дня.</dd></div>
    </dl>
    <h3 class="guide-h">Очень простой день</h3>
    <ol class="guide-routine">
      <li>Открой <strong>Входящие</strong> → выгрузи 5 мыслей</li>
      <li>Сделай 2–3 из них шагами</li>
      <li>Открой <strong>Дела</strong> → добей число цели дня</li>
      <li>По желанию: один <strong>Фокус</strong></li>
      <li>По желанию: <strong>Здоровье</strong> вечером</li>
    </ol>
    <p class="help-box"><strong>Всё хранится на этом устройстве</strong>. Без аккаунта и облака.
    Если почистить данные браузера — список может пропасть.</p>
    <div class="guide-actions">
      <button type="button" class="btn primary" id="guideStartInbox">Старт: Входящие</button>
      <button type="button" class="btn" id="guideStartDo">Уже есть дела → Дела</button>
    </div>`,
    },
  };


  
  function t(key, vars) {
    const table = dict[lang] || dict.en;
    let s = table[key] ?? dict.en[key] ?? key;
    if (vars && typeof s === "string") {
      Object.keys(vars).forEach((k) => {
        s = s.replace(new RegExp(`\\{${k}\\}`, "g"), String(vars[k]));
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

    // Guide body
    const guide = document.getElementById("guideBody");
    if (guide) {
      guide.innerHTML = t("guide.html");
    }

    // Lang button shows the *other* language code
    const langBtn = document.getElementById("langToggleLabel");
    if (langBtn) langBtn.textContent = t("lang.toggle");
    const langToggle = document.getElementById("langToggle");
    if (langToggle) langToggle.title = t("lang.toggleTitle");

    // Theme button titles depend on current theme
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

  // Snapshot English lines for Senko once speech is loaded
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
