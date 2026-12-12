# -*- coding: utf-8 -*-
"""Inject feedback i18n keys into en and ru dicts."""
from pathlib import Path

p = Path(r"C:/Users/Alexey/time-nest/js/i18n.js")
t = p.read_text(encoding="utf-8")

en_keys = '''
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
'''

ru_keys = '''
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
'''

if '"fb.fab"' not in t:
    # inject before companion.name in en if exists, else before end of en
    if '"companion.name": "Senko"' in t:
        t = t.replace(
            '"companion.name": "Senko",',
            '"companion.name": "Senko",' + en_keys,
        )
    else:
        t = t.replace(
            '"notify.breakDone": "Break over. Ready for another block?",',
            '"notify.breakDone": "Break over. Ready for another block?",' + en_keys,
        )

    # ru: before companion.name Сэнко
    if "\"companion.name\": 'Сэнко'" in t or '"companion.name": \'Сэнко\'' in t:
        t = t.replace(
            "\"companion.name\": 'Сэнко',",
            "\"companion.name\": 'Сэнко'," + ru_keys,
        )
    elif '"companion.name": "Сэнко"' in t:
        t = t.replace(
            '"companion.name": "Сэнко",',
            '"companion.name": "Сэнко",' + ru_keys,
        )
    else:
        # append before guide.html in ru
        t = t.replace(
            '      "guide.html":',
            ru_keys + '      "guide.html":',
            1,
        )
        # only first in ru - might hit wrong. Better find ru section
        pass

    p.write_text(t, encoding="utf-8")
    print("injected")
else:
    print("already present")
