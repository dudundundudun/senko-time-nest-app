/**
 * TimeNest i18n engine + lean shared strings.
 * Feature copy (2.5/8, books, skins, today) lives in i18n-25.js and merges over this.
 * GTD-era dictionary removed (dead code cleanup).
 */
const NestI18n = (() => {
  const KEY = "timenest.lang";
  let lang = "en";

  const dict = {
    en: {
  "bmi.high": "Higher range — track trend, not shame",
  "bmi.ok": "Healthy range (general)",
  "bmi.over": "Overweight range",
  "bmi.under": "Underweight range",
  "companion.name": "Senko",
  "fb.better": "How should it be? (optional)",
  "fb.betterPh": "Better wording or expected behavior",
  "fb.cancel": "Cancel",
  "fb.clearFixed": "Clear fixed",
  "fb.close": "Close",
  "fb.ctx": "Auto: tab {tab} · lang {lang} · theme {theme}",
  "fb.delete": "Delete",
  "fb.empty": "No flags yet.",
  "fb.export": "Export JSON",
  "fb.fab": "Flag",
  "fb.help": "Wrong text, bad wording, unclear button, or a bug? Save a note. It stays on this device. Later export the list to fix things.",
  "fb.kind": "What kind?",
  "fb.kindBug": "Bug / broken",
  "fb.kindOther": "Other",
  "fb.kindText": "Wrong / awkward text",
  "fb.kindTr": "Translation",
  "fb.kindUi": "Unclear UI",
  "fb.list": "My flags",
  "fb.listHelp": "Open items wait to be fixed. Export JSON when you want corrections done.",
  "fb.listTitle": "Saved flags",
  "fb.markFixed": "Mark fixed",
  "fb.note": "Extra note (optional)",
  "fb.notePh": "Anything else",
  "fb.reopen": "Reopen",
  "fb.save": "Save flag",
  "fb.saved": "Saved. Thanks — we can fix it later.",
  "fb.statusFixed": "fixed",
  "fb.statusOpen": "open",
  "fb.title": "Flag a mistake",
  "fb.where": "Where? (tab, button, phrase…)",
  "fb.wherePh": "e.g. Health tab, button label",
  "fb.wrong": "What's wrong?",
  "fb.wrongPh": "Paste the bad text or describe the bug",
  "focus.break": "Break time",
  "focus.intro": "<strong>Focus</strong> is a quiet timer. Pick one task, start the clock, don't switch tabs for fun. When it ends, stretch. That is it.",
  "focus.minutes": "focus min today",
  "focus.pause": "Pause",
  "focus.reset": "Reset",
  "focus.sessions": "sessions today",
  "focus.start": "Start",
  "focus.tip": "Tip: 25 min if you are rusty, 50 if you can sit still longer.",
  "focus.title": "Focus timer",
  "focus.workLong": "Long focus",
  "focus.workShort": "Short focus",
  "footer": "Stays on this device · Open Help anytime · Senko is watching (kindly)",
  "goal.count": "{done} / {target} tasks done today",
  "goal.help": "<strong>What is this?</strong> Pick a small number of real tasks to finish today (try 3). Check them off on the <em>Do</em> tab. When the bar fills, you win the day — and Senko may unlock outfits.",
  "goal.howMany": "How many?",
  "goal.title": "Today's goal",
  "guide.html": "",
  "health.baseline": "Notes about you (optional)",
  "health.bmiEmpty": "BMI: — (add height + a weight check-in · rough number only, not medical advice)",
  "health.bmiLine": "BMI: {b} · {label} · not medical advice",
  "health.checkin": "Daily check-in",
  "health.energy": "Energy",
  "health.focus": "Focus clarity",
  "health.heightCm": "Height (cm)",
  "health.history": "Past days",
  "health.historyEmpty": "No check-ins yet. One honest day starts the chart.",
  "health.imperial": "Imperial (lb, ft/in)",
  "health.intro": "<strong>Health</strong> = how you are doing in your body and head. Fill profile once. Then log a short check-in most days. After a week you'll see little graphs. This is for <em>you</em>, not a doctor app.",
  "health.metric": "Metric (kg, cm)",
  "health.mood": "Mood",
  "health.name": "Your name (optional)",
  "health.profile": "About you",
  "health.saveCheckin": "Save check-in",
  "health.saveProfile": "Save about you",
  "health.scoreBlurb": "Made from sleep, energy, mood, stress, focus, anxiety, body feel. Higher is better.",
  "health.scoreBlurbEmpty": "Save a check-in below. Higher score = better day overall.",
  "health.scoreTitle": "How am I doing? (score)",
  "health.sleepGoal": "Sleep goal (hours)",
  "health.sleepH": "Sleep (hours)",
  "health.spark.energy": "Energy",
  "health.spark.focus": "Focus",
  "health.spark.mood": "Mood",
  "health.spark.need": "Need 2+ points",
  "health.spark.sleep": "Sleep h",
  "health.spark.stress": "Stress",
  "health.spark.weight": "Weight",
  "health.stress": "Stress",
  "health.thoughts": "Head notes (thoughts, mood story)",
  "health.trendDown": "↓ {d} vs last week — be gentle, look at sleep/stress",
  "health.trendFlat": "→ About the same as last week",
  "health.trendNeed": "Trend: log about a week to compare.",
  "health.trendUp": "↑ +{d} vs last week — getting better",
  "health.units": "Units",
  "health.weightKg": "Weight (kg)",
  "lang.toggle": "RU",
  "lang.toggleTitle": "Switch language / Сменить язык",
  "notify.breakDone": "Break over. Ready for another block?",
  "notify.focusDone": "Focus block complete. Stretch — Senko insists.",
  "outfit.surprise": "Surprise me",
  "senko.defaultLine": "Hey. Dump your brain, pick one small step, and I will cheer. Open Help if you are lost.",
  "sfw.help": "Scroll her outfits. Finish your daily goal to unlock the flirty ones (if Safe outfits is on).",
  "sfw.label": "Safe outfits",
  "sfw.locked": "🔒 Locked until goal",
  "sfw.open": "✨ All outfits open",
  "sfw.title": "When on, flirty outfits stay locked until you finish today's goal",
  "sfw.unlocked": "✨ Unlocked today",
  "tab.condition": "Health",
  "tab.focus": "Focus",
  "tab.guide": "Help",
  "tab.today": "Do",
  "theme.dark": "Switch to light mode",
  "theme.light": "Switch to dark mode"
},
    ru: {
  "bmi.high": "выше — смотри тренд, не стыд",
  "bmi.ok": "в обычном диапазоне",
  "bmi.over": "чуть выше обычного",
  "bmi.under": "ниже обычного диапазона",
  "companion.name": "Сэнко",
  "fb.better": "Как лучше? (необязательно)",
  "fb.betterPh": "Нормальная формулировка или ожидаемое поведение",
  "fb.cancel": "Отмена",
  "fb.clearFixed": "Убрать исправленные",
  "fb.close": "Закрыть",
  "fb.ctx": "Авто: вкладка {tab} · язык {lang} · тема {theme}",
  "fb.delete": "Удалить",
  "fb.empty": "Флагов пока нет.",
  "fb.export": "Выгрузить JSON",
  "fb.fab": "Флаг",
  "fb.help": "Кривой текст, странный перевод, непонятная кнопка или баг? Запиши здесь. Всё на этом устройстве. Потом можно выгрузить список и поправить.",
  "fb.kind": "Что это?",
  "fb.kindBug": "Баг / не работает",
  "fb.kindOther": "Другое",
  "fb.kindText": "Кривой / странный текст",
  "fb.kindTr": "Перевод",
  "fb.kindUi": "Непонятный интерфейс",
  "fb.list": "Мои флаги",
  "fb.listHelp": "Открытые ждут правки. Выгрузи JSON, когда захочешь, чтобы всё поправили.",
  "fb.listTitle": "Сохранённые флаги",
  "fb.markFixed": "Исправлено",
  "fb.note": "Ещё заметка (необяз.)",
  "fb.notePh": "Что угодно ещё",
  "fb.reopen": "Снова открыть",
  "fb.save": "Сохранить",
  "fb.saved": "Сохранила. Спасибо — потом поправим.",
  "fb.statusFixed": "исправлено",
  "fb.statusOpen": "открыто",
  "fb.title": "Отметить неточность",
  "fb.where": "Где? (вкладка, кнопка, фраза…)",
  "fb.wherePh": "напр. Здоровье, подпись кнопки",
  "fb.wrong": "Что не так?",
  "fb.wrongPh": "Вставь плохой текст или опиши баг",
  "focus.break": "Перерыв",
  "focus.intro": "<strong>Фокус</strong> — тихий таймер. Одно дело, старт, не прыгай по вкладкам. Кончилось — потянись. Всё.",
  "focus.minutes": "мин фокуса сегодня",
  "focus.pause": "Пауза",
  "focus.reset": "Сброс",
  "focus.sessions": "сессий сегодня",
  "focus.start": "Старт",
  "focus.tip": "Совет: 25 минут, если только раскачиваешься; 50 — если можешь сидеть дольше.",
  "focus.title": "Таймер фокуса",
  "focus.workLong": "Длинный фокус",
  "focus.workShort": "Короткий фокус",
  "footer": "Всё на этом устройстве · «Справка» всегда рядом · Сэнко рядом — и по-доброму",
  "goal.count": "{done} / {target} дел сделано сегодня",
  "goal.help": "<strong>Что это?</strong> Выбери, сколько реальных дел хочешь закрыть сегодня (например, 3). Отмечай их на вкладке <em>Дела</em>. Когда полоска заполнится — день удался, и Сэнко может открыть наряды.",
  "goal.howMany": "Сколько?",
  "goal.title": "Цель на сегодня",
  "guide.html": "\n    <div class=\"card-head\"><h2>Справка — начни здесь</h2><span class=\"muted tiny\">простой гид</span></div>\n    <p class=\"lead\"><strong>TimeNest</strong> помогает не держать всё в голове.\n    Ты выписываешь мысли, превращаешь их в маленькие шаги, делаешь несколько в день\n    и смотришь, как себя чувствуешь со временем.\n    <strong>Сэнко</strong> (лисичка) — поддерживает и иногда мягко пинает.</p>\n    <div class=\"guide-steps\">\n      <article class=\"guide-step\"><h3><span class=\"step-num\">1</span> Входящие — выгрузи голову</h3>\n      <p>Пиши всё, что грызёт. По одному. Enter. <em>Не</em> сортируй. Просто выгружай.</p>\n      <p class=\"muted tiny\">Хорошо: «Написать маме» · Плохо: «Исправить всю жизнь»</p></article>\n      <article class=\"guide-step\"><h3><span class=\"step-num\">2</span> Сделать шагом</h3>\n      <p>На каждый пункт жми <strong>Сделать шагом</strong>. Напиши <em>следующий маленький шаг</em>\n      (то, с чего можно начать за пару минут).</p>\n      <p class=\"muted tiny\">Пример: «Сдать налоги» → «Скачать выписку из банка»</p></article>\n      <article class=\"guide-step\"><h3><span class=\"step-num\">3</span> Дела — отмечай</h3>\n      <p>Открой <strong>Дела</strong>. Выбери одно. Сделай. Галочка. Повторяй, пока полоска цели не заполнится.</p></article>\n      <article class=\"guide-step\"><h3><span class=\"step-num\">4</span> Фокус — тихая работа</h3>\n      <p>Телефон в сторону. Таймер 25 или 50 минут. Одно дело, пока не прозвенит.</p></article>\n      <article class=\"guide-step\"><h3><span class=\"step-num\">5</span> Здоровье — тело и настроение</h3>\n      <p>Раз в день: сон, энергия, настроение, вес по желанию. Через недели увидишь линии. Без стыда — просто данные.</p></article>\n      <article class=\"guide-step\"><h3><span class=\"step-num\">6</span> Неделя — лёгкая уборка</h3>\n      <p>Раз в неделю открой <strong>Неделя</strong>, отметь список, нажми готово. Чтобы приложение не превратилось в свалку.</p></article>\n    </div>\n    <h3 class=\"guide-h\">Что значат вкладки</h3>\n    <ul class=\"guide-tabs-list\">\n      <li><strong>Справка</strong> — эта страница</li>\n      <li><strong>Дела</strong> — готовый список + важное спокойное</li>\n      <li><strong>Входящие</strong> — выгрузка мыслей, потом шаги</li>\n      <li><strong>Сортировка</strong> — 4 коробки: срочно / важно. Лучше «важно, но не горит»</li>\n      <li><strong>Фокус</strong> — тихий таймер против многозадачности</li>\n      <li><strong>Расписание</strong> — блоки времени (встреча с собой)</li>\n      <li><strong>Неделя</strong> — уборка + куда ушло время фокуса</li>\n      <li><strong>Здоровье</strong> — вес, сон, настроение, заметки</li>\n      <li><strong>Сферы жизни</strong> — ярлыки: Работа / Дом / Здоровье</li>\n    </ul>\n    <h3 class=\"guide-h\">Слова, которые могут встретиться</h3>\n    <dl class=\"guide-glossary\">\n      <div><dt>Следующий шаг</dt><dd>Конкретное действие. Не название огромного проекта.</dd></div>\n      <div><dt>Важно</dt><dd>Имеет значение для жизни и целей — даже если никто не орёт.</dd></div>\n      <div><dt>Срочно</dt><dd>Есть срок или прямо сейчас «горит».</dd></div>\n      <div><dt>Сильный эффект</dt><dd>Немногие дела, которые дают большую часть результата.</dd></div>\n      <div><dt>Скрыть пикантное</dt><dd>Пикантные картинки Сэнко закрыты, пока не выполнена цель дня.</dd></div>\n    </dl>\n    <h3 class=\"guide-h\">Очень простой день</h3>\n    <ol class=\"guide-routine\">\n      <li>Открой <strong>Входящие</strong> → выгрузи 5 мыслей</li>\n      <li>Сделай 2–3 из них шагами</li>\n      <li>Открой <strong>Дела</strong> → добей число цели дня</li>\n      <li>По желанию: один <strong>Фокус</strong></li>\n      <li>По желанию: <strong>Здоровье</strong> вечером</li>\n    </ol>\n    <p class=\"help-box\"><strong>Всё хранится на этом устройстве</strong>. Без аккаунта и облака.\n    Если почистить данные браузера — список может пропасть.</p>\n    <div class=\"guide-actions\">\n      <button type=\"button\" class=\"btn primary\" id=\"guideStartInbox\">Старт: Входящие</button>\n      <button type=\"button\" class=\"btn\" id=\"guideStartDo\">Уже есть дела → Дела</button>\n    </div>",
  "health.baseline": "Заметки о себе (необязательно)",
  "health.bmiEmpty": "ИМТ: — (добавь рост и вес · грубая цифра, не совет врача)",
  "health.bmiLine": "ИМТ: {b} · {label} · не совет врача",
  "health.checkin": "Чек-ин дня",
  "health.energy": "Энергия",
  "health.focus": "Ясность в голове",
  "health.heightCm": "Рост (см)",
  "health.history": "Прошлые дни",
  "health.historyEmpty": "Чек-инов пока нет. Один честный день — и график начнётся.",
  "health.imperial": "Американские (фунты, футы)",
  "health.intro": "<strong>Здоровье</strong> — как ты в теле и в голове. Один раз заполни «О тебе». Потом почти каждый день короткий чек-ин. Через неделю появятся графики. Это для <em>тебя</em>, не замена врачу.",
  "health.metric": "Метрические (кг, см)",
  "health.mood": "Настроение",
  "health.name": "Имя (необязательно)",
  "health.profile": "О тебе",
  "health.saveCheckin": "Сохранить чек-ин",
  "health.saveProfile": "Сохранить",
  "health.scoreBlurb": "Считается из сна, энергии, настроения, стресса, фокуса, тревоги и ощущения тела. Выше — лучше.",
  "health.scoreBlurbEmpty": "Сохрани чек-ин ниже. Чем выше оценка — тем лучше день в среднем.",
  "health.scoreTitle": "Как я сегодня?",
  "health.sleepGoal": "Цель сна (часы)",
  "health.sleepH": "Сон (часы)",
  "health.spark.energy": "Энергия",
  "health.spark.focus": "Фокус",
  "health.spark.mood": "Настрой",
  "health.spark.need": "Нужно 2+ записи",
  "health.spark.sleep": "Сон, ч",
  "health.spark.stress": "Стресс",
  "health.spark.weight": "Вес",
  "health.stress": "Стресс",
  "health.thoughts": "Заметки про голову",
  "health.trendDown": "↓ {d} к прошлой неделе — мягко глянь на сон и стресс",
  "health.trendFlat": "→ Примерно как на прошлой неделе",
  "health.trendNeed": "Тренд: веди записи примерно неделю, чтобы было с чем сравнить.",
  "health.trendUp": "↑ +{d} к прошлой неделе — становится лучше",
  "health.units": "Единицы",
  "health.weightKg": "Вес (кг)",
  "lang.toggle": "EN",
  "lang.toggleTitle": "Сменить язык / Switch language",
  "notify.breakDone": "Перерыв кончился. Готов к ещё одному блоку?",
  "notify.focusDone": "Фокус закончен. Потянись — Сэнко настаивает.",
  "outfit.surprise": "Случайный",
  "senko.defaultLine": "Привет. Выпиши, что крутится в голове, выбери маленький шаг — я поддержу. Запутался? Открой «Справку».",
  "sfw.help": "Листай образы Сэнко. Выполни цель дня — и откроются пикантные (если стоит «Скрыть пикантное»).",
  "sfw.label": "Скрыть пикантное",
  "sfw.locked": "🔒 Закрыто до цели",
  "sfw.open": "✨ Все наряды открыты",
  "sfw.title": "Если включено, пикантные наряды закрыты, пока не выполнена цель дня",
  "sfw.unlocked": "✨ Сегодня открыто",
  "tab.condition": "Здоровье",
  "tab.focus": "Фокус",
  "tab.guide": "Справка",
  "tab.today": "Дела",
  "theme.dark": "Светлая тема",
  "theme.light": "Тёмная тема"
},
  };

  function t(key, vars) {
    const table = dict[lang] || dict.en;
    let s = table[key] ?? dict.en[key] ?? key;
    if (vars && typeof s === "string") {
      Object.keys(vars).forEach((k) => {
        s = s.replace(new RegExp("\\{" + k + "\\}", "g"), String(vars[k]));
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

    const guide = document.getElementById("guideBody");
    if (guide) guide.innerHTML = t("guide.html");

    const langBtn = document.getElementById("langToggleLabel");
    if (langBtn) langBtn.textContent = t("lang.toggle");
    const langToggle = document.getElementById("langToggle");
    if (langToggle) langToggle.title = t("lang.toggleTitle");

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
