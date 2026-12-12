# -*- coding: utf-8 -*-
from pathlib import Path

# --- speech ---
speech_path = Path(r"C:/Users/Alexey/time-nest/js/senko-speech-ru.js")
t = speech_path.read_text(encoding="utf-8")
cut = t.find("// fix the flow line")
if cut > 0:
    t = t[:cut].rstrip() + "\n"

if "SENKO_OUTFIT_LINES_RU" not in t:
    t += """
window.SENKO_OUTFIT_LINES_RU = {
  cute: ["Хе-хе. Сегодня милее? Хорошо. Теперь чуть поработай для меня."],
  idle: ["Режим заботы. Священный долг — твоя цель дня."],
  lingerie: ["Э-эй! Глаза… ладно, смотри. Ты заработал. Потом — дело."],
  bikini: ["Купальник. Это не отпуск от списка, ясно?"],
  cozy: ["Уютный режим. Доделай шаг — останусь так подольше."],
  nag: ["Руки скрещены не просто так. Угадай почему. Дела."],
  pout: ["Дуюсь бесплатно. Галочки — за труд."],
  flustered: ["Н-не дразни, когда я краснею! Работай!"],
  care: ["Мягкий взгляд, твёрдые стандарты. Попей воды."],
  encourage: ["Я за тебя. Ты справишься. А теперь — шаг."],
  celebrate: ["Ура! Ну почти ура. Тихое ура. Молодец."],
  robe: ["Халатик. Нечестно для фокуса. Держи баланс."],
};
"""

# ensure flow is clean
t = t.replace(
    "Слишком sparingly hard… ой. Слишком sparingly — нет. Слишком сложно — паника. Подгони размер шага.",
    "Слишком легко — скука. Слишком сложно — паника. Подгони размер шага.",
)
speech_path.write_text(t, encoding="utf-8")

# --- i18n ---
ip = Path(r"C:/Users/Alexey/time-nest/js/i18n.js")
it = ip.read_text(encoding="utf-8")
replacements = [
    (
        "Тренд: пологируй около недели, чтобы сравнить.",
        "Тренд: веди записи примерно неделю, чтобы было с чем сравнить.",
    ),
    ("пологируй", "записывай"),
    ("Сэнко рядом (добре)", "Сэнко рядом — и по-доброму"),
    ("Спокой", "Спокойно"),  # if short label truncated wrong
]
for a, b in replacements:
    it = it.replace(a, b)
ip.write_text(it, encoding="utf-8")

print("speech sparingly", "sparingly" in speech_path.read_text(encoding="utf-8"))
print("i18n пологируй", "пологируй" in ip.read_text(encoding="utf-8"))
print("i18n trend sample:", "веди записи" in ip.read_text(encoding="utf-8"))
print("done")
