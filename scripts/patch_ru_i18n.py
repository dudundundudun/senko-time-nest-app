# -*- coding: utf-8 -*-
"""Replace Russian dictionary in i18n.js with polished conversational RU."""
from pathlib import Path
import re

ru = {
  "brand.sub": "СЕГОДНЯ",
  "goal.title": "Цель на сегодня",
  "goal.count": "{done} / {target} дел сделано сегодня",
  "goal.howMany": "Сколько?",
  "goal.help":
    "<strong>Что это?</strong> Выбери, сколько реальных дел хочешь закрыть сегодня (например, 3). "
    "Отмечай их на вкладке <em>Дела</em>. Когда полоска заполнится — день удался, и Сэнко может открыть наряды.",
  "insight.0": "Совет: лучше довести дело до конца, чем весь день «быть занятым».",
  "insight.1": "Совет: делай и важное спокойное, не только авралы.",
  "insight.2": "Совет: сначала выпиши мысли, потом разбирай.",
  "insight.3": "Совет: один спокойный час фокуса лучше десяти рваных минут.",
  "insight.4": "Совет: сон — тоже про продуктивность. Серьёзно.",
  "insight.5": "Совет: пара сильных дел лучше длинного пустого списка.",
  "insight.6": "Совет: если запутался — открой «Справку».",

  "tab.guide": "Справка",
  "tab.today": "Дела",
  "tab.capture": "Входящие",
  "tab.matrix": "Сортировка",
  "tab.focus": "Фокус",
  "tab.plan": "Расписание",
  "tab.review": "Неделя",
  "tab.condition": "Здоровье",
  "tab.projects": "Сферы жизни",

  "theme.light": "Тёмная тема",
  "theme.dark": "Светлая тема",
  "lang.toggle": "EN",
  "lang.toggleTitle": "Сменить язык / Switch language",

  "sfw.label": "Скрыть пикантное",
  "sfw.title": "Если включено, пикантные наряды закрыты, пока не выполнена цель дня",
  "sfw.locked": "🔒 Закрыто до цели",
  "sfw.unlocked": "✨ Сегодня открыто",
  "sfw.open": "✨ Все наряды открыты",
  "sfw.help": "Листай образы Сэнко. Выполни цель дня — и откроются пикантные (если стоит «Скрыть пикантное»).",
  "outfit.surprise": "Случайный",
  "senko.defaultLine": "Привет. Выпиши, что крутится в голове, выбери маленький шаг — я поддержу. Запутался? Открой «Справку».",
  "companion.name": "Сэнко",

  "do.intro":
    "<strong>Дела</strong> — список того, что уже можно делать. Здесь только понятные шаги. "
    "Поставил галочку — засчиталось в цель дня.",
  "do.ready": "Можно делать",
  "do.addThought": "+ Добавить мысль",
  "do.readyHelp": "Это маленькие следующие шаги, а не огромные размытые проекты.",
  "do.empty": "Пока пусто. Зайди во «Входящие», накидай мысли и нажми «Сделать шагом».",
  "do.important": "Важное (не горит)",
  "do.importantTag": "лучшая работа",
  "do.importantHelp":
    "То, что важно для жизни, но без пожара: здоровье, планы, настоящие проекты, близкие. Старайся делать и это, не только авралы.",
  "do.q2Empty": "Когда превращаешь мысль в шаг, отметь «Важно» и не ставь «Срочно» — она попадёт сюда.",
  "do.schedule": "Расписание на сегодня",
  "do.edit": "Изменить",
  "do.blocksEmpty": "Блоков пока нет. В «Расписании» забронируй тихие часы для нормальной работы.",

  "inbox.intro":
    "<strong>Входящие</strong> — выгрузка из головы. Пиши быстро, не сортируй. "
    "Потом нажми <strong>Сделать шагом</strong>, чтобы из мысли получилось одно ясное действие.",
  "inbox.dump": "Выгрузка из головы",
  "inbox.step1": "шаг 1",
  "inbox.dumpHelp": "Что крутится в голове? Дела, тревоги, идеи, поручения — всё подходит.",
  "inbox.placeholder": "Одно дело — Enter — следующее…",
  "inbox.save": "Во входящие",
  "inbox.tips": "Ещё советы",
  "inbox.hint": "Совет: одна мысль за раз. «Позвонить стоматологу» лучше, чем «здоровье».",
  "inbox.needs": "Нужно уточнить",
  "inbox.needsHelp":
    "Жми <strong>Сделать шагом</strong>. Напиши самый маленький следующий шаг. Сохрани. Или удали, если не важно.",
  "inbox.empty": "Входящие пусты. Можно накидать ещё — или идти во вкладку «Дела».",
  "inbox.sorted": "Уже разобрано",
  "inbox.filterHelp": "Если список длинный — включи фильтр. «Сильный эффект» — те дела, что дают больше всего.",
  "inbox.sortedEmpty": "Пока пусто. Преврати что-нибудь из входящих в шаг.",
  "filter.next": "Можно делать",
  "filter.waiting": "Жду кого-то",
  "filter.someday": "Когда-нибудь",
  "filter.open": "Все открытые",
  "filter.leverage": "Только сильный эффект",
  "filter.done": "Сделано",
  "filter.allAreas": "Все сферы",

  "sort.intro":
    "<strong>Сортировка</strong> — четыре коробки. «Важно» и «Срочно» ты ставишь, когда делаешь шаг из мысли. "
    "<strong>Старайся чаще быть в «Важно, но не горит»</strong> — там планы, здоровье и настоящий прогресс. "
    "Меньше ложной срочности и пустой суеты.",
  "sort.title": "Четыре коробки",
  "sort.tag": "простые приоритеты",
  "q.1.name": "Горит",
  "q.1.short": "Огонь",
  "q.1.blurb": "Важно и срочно — сделай, но не живи только здесь.",
  "q.2.name": "Важно (спокойно)",
  "q.2.short": "Спокойно",
  "q.2.blurb": "Важно, но не горит — здоровье, проекты, люди. Лучшее место для времени.",
  "q.3.name": "Кажется срочным",
  "q.3.short": "Шум",
  "q.3.blurb": "Орёт, но часто это чужой хаос. Чаще говори «нет».",
  "q.4.name": "Ерунда",
  "q.4.short": "Ерунда",
  "q.4.blurb": "Не важно и не срочно — лента, псевдоработа. Режь, когда можешь.",
  "q.2.empty": "Пусто — при уточнении отметь «Важно» (без «Срочно»).",
  "q.empty": "Пусто.",

  "focus.intro":
    "<strong>Фокус</strong> — тихий таймер. Одно дело, старт, не прыгай по вкладкам. Кончилось — потянись. Всё.",
  "focus.title": "Таймер фокуса",
  "focus.workShort": "Короткий фокус",
  "focus.workLong": "Длинный фокус",
  "focus.break": "Перерыв",
  "focus.tip": "Совет: 25 минут, если только раскачиваешься; 50 — если можешь сидеть дольше.",
  "focus.what": "Над чем работаешь? (необязательно)",
  "focus.free": "— просто фокус, без привязки —",
  "focus.start": "Старт",
  "focus.pause": "Пауза",
  "focus.reset": "Сброс",
  "focus.min25": "25 мин",
  "focus.min50": "50 мин",
  "focus.min90": "90 мин",
  "focus.break10": "Перерыв 10",
  "focus.sessions": "сессий сегодня",
  "focus.minutes": "мин фокуса сегодня",

  "plan.intro":
    "<strong>Расписание</strong> — поставь работу на часы, чтобы она случилась. "
    "Пример: 9:00–10:30 «Писать отчёт». Большие куски лучше мелких обрывков.",
  "plan.title": "Забронировать время",
  "plan.placeholder": "Что будешь делать? (например: глава 3)",
  "plan.save": "Сохранить блок",
  "plan.empty": "Блоков пока нет. Попробуй один на 60–90 минут для чего-то важного.",

  "review.intro":
    "<strong>Неделя</strong> — день лёгкой уборки. Отметь пункты (лучше реально сделать), потом нажми «готово». "
    "Ниже — сколько тихих минут фокуса набралось за неделю.",
  "review.title": "Недельная уборка",
  "review.tag": "примерно раз в неделю",
  "review.never": "Последняя уборка: ещё не было. Сделай, когда сможешь.",
  "review.today": "Последняя уборка: сегодня. Отлично.",
  "review.ago": "Последняя уборка: {days} дн. назад.",
  "review.due": " Пора бы сделать.",
  "review.c1": "Очистить входящие (выгрузить и разобрать остатки)",
  "review.c2": "Список «можно делать» — всё ещё актуально?",
  "review.c3": "Жду кого-то? Напомнить им",
  "review.c4": "Список «когда-нибудь» — оставить, поднять или удалить",
  "review.c5": "Поставить 1–2 блока «важно, не горит» на следующую неделю",
  "review.c6": "Отметить, какие немногие дела сильнее всего двигают результат",
  "review.c7": "Убрать суету, которая не важна",
  "review.complete": "Отметить уборку сделанной",
  "review.auditTitle": "Фокус за неделю",
  "review.auditTag": "последние 7 дней",
  "review.auditSummary": "Тихий фокус за неделю: {total} мин. Обычно чем больше — тем лучше для сложной работы.",
  "review.auditLine": "{sessions} сессий · {completed} сделано",

  "health.intro":
    "<strong>Здоровье</strong> — как ты в теле и в голове. Один раз заполни «О тебе». "
    "Потом почти каждый день короткий чек-ин. Через неделю появятся графики. "
    "Это для <em>тебя</em>, не замена врачу.",
  "health.scoreTitle": "Как я сегодня?",
  "health.scoreBlurbEmpty": "Сохрани чек-ин ниже. Чем выше оценка — тем лучше день в среднем.",
  "health.scoreBlurb": "Считается из сна, энергии, настроения, стресса, фокуса, тревоги и ощущения тела. Выше — лучше.",
  "health.trendNeed": "Тренд: пологируй около недели, чтобы сравнить.",
  "health.trendUp": "↑ +{d} к прошлой неделе — становится лучше",
  "health.trendDown": "↓ {d} к прошлой неделе — мягко глянь на сон и стресс",
  "health.trendFlat": "→ Примерно как на прошлой неделе",
  "health.profile": "О тебе",
  "health.profileTag": "один раз",
  "health.name": "Имя (необязательно)",
  "health.namePh": "Как к тебе обращаться",
  "health.units": "Единицы",
  "health.metric": "Метрические (кг, см)",
  "health.imperial": "Американские (фунты, футы)",
  "health.sex": "Пол (необязательно, только для ИМТ)",
  "health.sexNone": "Не указывать",
  "health.sexF": "Женский",
  "health.sexM": "Мужской",
  "health.sexO": "Другое",
  "health.heightCm": "Рост (см)",
  "health.weightGoalKg": "Цель по весу (кг)",
  "health.heightFt": "Рост (футы)",
  "health.heightIn": "Рост (дюймы)",
  "health.weightGoalLb": "Цель по весу (фунты)",
  "health.sleepGoal": "Цель сна (часы)",
  "health.baseline": "Заметки о себе (необязательно)",
  "health.baselinePh": "Только на этом устройстве. Цели, травмы, особенности, план тренировок…",
  "health.saveProfile": "Сохранить",
  "health.bmiEmpty": "ИМТ: — (добавь рост и вес · грубая цифра, не совет врача)",
  "health.bmiLine": "ИМТ: {b} · {label} · не совет врача",
  "health.checkin": "Чек-ин дня",
  "health.checkinHelp": "Честно. Ползунки: 1 — мало/плохо, 5 — много/хорошо (стресс и тревога: чем ниже, тем лучше).",
  "health.weightKg": "Вес (кг)",
  "health.weightLb": "Вес (фунты)",
  "health.sleepH": "Сон (часы)",
  "health.sleepQ": "Качество сна",
  "health.energy": "Энергия",
  "health.mood": "Настроение",
  "health.stress": "Стресс",
  "health.focus": "Ясность в голове",
  "health.anxiety": "Тревога",
  "health.body": "Ощущение тела",
  "health.steps": "Шаги",
  "health.exercise": "Движение (мин)",
  "health.water": "Вода (стаканы)",
  "health.caffeine": "Кофеин (чашки)",
  "health.alcohol": "Алкоголь (порции)",
  "health.thoughts": "Заметки про голову",
  "health.thoughtsPh": "Туман, победы, тревога, мысль после разговора…",
  "health.bodyNotes": "Заметки про тело",
  "health.bodyNotesPh": "Болит, болею, цикл, эксперимент с едой…",
  "health.saveCheckin": "Сохранить чек-ин",
  "health.history": "Прошлые дни",
  "health.historyTag": "28 дней · нажми на строку, чтобы править",
  "health.historyEmpty": "Чек-инов пока нет. Один честный день — и график начнётся.",
  "health.spark.weight": "Вес",
  "health.spark.sleep": "Сон, ч",
  "health.spark.energy": "Энергия",
  "health.spark.mood": "Настрой",
  "health.spark.stress": "Стресс",
  "health.spark.focus": "Фокус",
  "health.spark.exercise": "Движение",
  "health.spark.need": "Нужно 2+ записи",
  "bmi.under": "ниже обычного диапазона",
  "bmi.ok": "в обычном диапазоне",
  "bmi.over": "чуть выше обычного",
  "bmi.high": "выше — смотри тренд, не стыд",

  "areas.intro":
    "<strong>Сферы жизни</strong> — простые ярлыки: Работа, Дом, Здоровье, Друзья… "
    "Когда делаешь шаг из мысли, можно повесить ярлык — списки будут понятнее.",
  "areas.title": "Твои сферы",
  "areas.tag": "необязательные ярлыки",
  "areas.ph": "например: Побочный проект, Зал, Семья",
  "areas.add": "Добавить",
  "areas.open": "{n} открыто",

  "footer": "Всё на этом устройстве · «Справка» всегда рядом · Сэнко рядом (добре)",

  "btn.clarify": "Сделать шагом",
  "btn.edit": "Изменить",
  "btn.delete": "Удалить",
  "btn.complete": "Готово",

  "clarify.title": "Сделать шагом",
  "clarify.help": "Преврати размытую мысль в один маленький шаг, с которого реально начать.",
  "clarify.next": "Следующий маленький шаг",
  "clarify.nextPh": "например: позвонить стоматологу, открыть PDF, написать Саше…",
  "clarify.outcome": "Когда будет готово… (необязательно)",
  "clarify.outcomePh": "Что станет правдой, когда закончишь?",
  "clarify.area": "Сфера жизни",
  "clarify.important": "Важно (для реальной жизни)",
  "clarify.urgent": "Срочно (срок / горит)",
  "clarify.leverage": "Сильный эффект (много толку на усилия)",
  "clarify.where": "Куда положить?",
  "clarify.statusNext": "Можно делать",
  "clarify.statusWaiting": "Жду кого-то",
  "clarify.statusSomeday": "Когда-нибудь / может быть",
  "clarify.due": "Срок (необязательно)",
  "clarify.trash": "Удалить",
  "clarify.cancel": "Отмена",
  "clarify.save": "Сохранить шаг",

  "edit.title": "Изменить задачу",
  "edit.original": "Исходная мысль",
  "edit.next": "Следующий маленький шаг",
  "edit.outcome": "Когда будет готово…",
  "edit.area": "Сфера жизни",
  "edit.status": "Статус",
  "edit.statusInbox": "Ещё во входящих",
  "edit.statusNext": "Можно делать",
  "edit.statusWaiting": "Жду кого-то",
  "edit.statusSomeday": "Когда-нибудь",
  "edit.important": "Важно",
  "edit.urgent": "Срочно",
  "edit.leverage": "Сильный эффект",
  "edit.due": "Срок",
  "edit.cancel": "Отмена",
  "edit.save": "Сохранить",

  "status.next": "к делу",
  "status.waiting": "жду",
  "status.someday": "потом",
  "status.inbox": "входящие",
  "badge.today": "Сегодня",
  "badge.overdue": "Просрочено {date}",
  "badge.8020": "эффект",

  "tip.0": "Совет: одна мысль за раз. «Позвонить стоматологу» лучше, чем «разобраться со здоровьем».",
  "tip.1": "Совет: пиши дела, тревоги, идеи, поручения — если грызёт, выгружай.",
  "tip.2": "Совет: не сортируй, пока выгружаешь. Сначала пусто в голове, потом порядок.",
  "tip.3": "Совет: размыто — нормально. Маленький шаг выберешь кнопкой «Сделать шагом».",
  "tip.4": "Совет: быстро и неидеально. Красивые списки — потом.",

  "notify.focusDone": "Фокус закончен. Потянись — Сэнко настаивает.",
  "notify.breakDone": "Перерыв кончился. Готов к ещё одному блоку?",
}

guide_ru = r'''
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
    </div>'''

# Also fix English companion name key
en_companion = '      "companion.name": "Senko",\n'

p = Path(__file__).resolve().parents[1] / "js" / "i18n.js"
text = p.read_text(encoding="utf-8")

# inject companion.name in en if missing
if '"companion.name"' not in text.split("ru:")[0]:
    text = text.replace(
        '      "notify.breakDone": "Break over. Ready for another block?",\n    },',
        '      "notify.breakDone": "Break over. Ready for another block?",\n'
        '      "companion.name": "Senko",\n'
        '      "btn.clarify": "Make doable",\n'
        '    },'.replace('      "btn.clarify": "Make doable",\n', '')  # avoid dup if exists
    )
# simpler inject
if '"companion.name": "Senko"' not in text:
    text = text.replace(
        '"notify.breakDone": "Break over. Ready for another block?",',
        '"notify.breakDone": "Break over. Ready for another block?",\n      "companion.name": "Senko",',
    )

# Build ru object as JS
def js_escape(s: str) -> str:
    return (
        s.replace("\\", "\\\\")
        .replace("'", "\\'")
        .replace("\n", "\\n")
        .replace("\r", "")
    )

lines = ["    ru: {"]
for k, v in ru.items():
    lines.append(f'      "{k}": \'{js_escape(v)}\',')
lines.append(f'      "guide.html": `{guide_ru}`,')
lines.append("    },")
ru_block = "\n".join(lines)

# Replace ru block: from "    ru: {" to before "  };" that closes dict — careful
m = re.search(r"\n    ru: \{", text)
if not m:
    raise SystemExit("ru block not found")
start = m.start() + 1
# find matching end: "    },\n  };" after guide - the ru section ends with "    }," before closing dict
# Look for dict.en["guide.html"] which comes after ru in original - actually structure is dict = { en: {}, ru: {} }
# After ru comes "  };" then guide assignment dict.en["guide.html"]
idx_guide_en = text.find('dict.en["guide.html"]')
if idx_guide_en < 0:
    # maybe already inline
    idx_end = text.find("\n  };\n\n  // Long guide")
    if idx_end < 0:
        # find after ru: the pattern "  };" of const dict
        idx_end = text.find("\n  };", start)
    end = idx_end
else:
    # ru ends just before dict.en
    # walk back to "    },"
    end = text.rfind("    },", start, idx_guide_en)
    if end < 0:
        raise SystemExit("ru end not found")
    end = end + len("    },")

# Actually structure in file: en has guide.html key empty, then ru: {}, then }; then dict.en["guide.html"] = 
# Let me find precisely
print("start", start, "search end...")
# From start, find the closing of ru object - after "    }," that follows ru
rest = text[start:]
# ru block starts with "ru: {"
if not rest.startswith("ru: {"):
    # we had start at "    ru: {"
    pass

# Find position of dict.en guide assignment
g = text.find("\n  dict.en[")
if g < 0:
    g = text.find("\n  // Long guide")
if g < 0:
    # inline guide in en - find "  };" after ru
    # count braces from "ru: {"
    i = text.find("{", start)
    depth = 0
    j = i
    while j < len(text):
        if text[j] == "{":
            depth += 1
        elif text[j] == "}":
            depth -= 1
            if depth == 0:
                j += 1
                break
        j += 1
    # after }, expect comma
    while j < len(text) and text[j] in " \t\r\n,":
        j += 1
    end = j
    new_text = text[:start] + ru_block + "\n" + text[end:]
else:
    # end is before dict.en, include the "    }," of ru
    end = text.rfind("    },", start, g) + len("    },")
    new_text = text[:start] + ru_block + text[end:]

# Remove old dict.en["guide.html"] and dict.ru["guide.html"] assignments if present (now inline)
new_text = re.sub(
    r"\n  // Long guide HTML.*?(?=\n  function t\()",
    "\n\n  ",
    new_text,
    count=1,
    flags=re.S,
)

# Fix en btn.clarify if we need - ensure en has companion.name
p.write_text(new_text, encoding="utf-8")
# verify syntax via node later
print("ru dict rewritten, len", len(new_text))
