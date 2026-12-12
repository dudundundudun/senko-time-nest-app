/**
 * Insights from books in the library — only ideas that serve TimeNest goals:
 * goals · cubes · action · monsters · resources · focus
 * Sources: Severyanin 2.5/8, Severyanin «Путь к богатству», Bishop Unfu*k Yourself
 */
const NestWisdom25 = (() => {
  const INSIGHTS = [
    // 2.5/8
    { en: "No harbor → no fair wind. Name the goal before you spend a cube.", ru: "Нет гавани — нет попутного ветра. Назови цель, прежде чем тратить кубик." },
    { en: "Roughly 100 cubes of 10 minutes while awake. Busy is not the same as finished.", ru: "~100 кубиков по 10 минут бодрствования. Занятость ≠ сделано." },
    { en: "Imitators look busy. Measure results, not keyboard noise.", ru: "Имитаторы выглядят занятыми. Считай результат, не стук по клавишам." },
    { en: "Protect hard blocks — even if a meteor falls (metaphorically).", ru: "Защищай жёсткие блоки — даже если «метеорит»." },
    { en: "Level one resource (often time or energy). The others often follow.", ru: "Прокачай один ресурс (часто время или энергию) — остальные часто подтянутся." },
    // Path to wealth (relevant only)
    { en: "Desire → Thinking → Action. Without desire, lists are theater.", ru: "Желание → Мышление → Действие. Без желания списки — театр." },
    { en: "If you discover you are riding a dead horse — dismount. Drop dead work.", ru: "Если скачешь на мёртвой лошади — спешись. Выброси мёртвое." },
    { en: "One task, one stretch of time. Coffee + dog walk + book at once is how cubes vanish.", ru: "Одно дело — один отрезок времени. Кофе + собака + книга сразу — так исчезают кубики." },
    { en: "Zone of responsibility: your deeds, not the universe’s. Spend cubes on what you control.", ru: "Зона ответственности: твои дела, не Вселенная. Кубики — на то, чем ты управляешь." },
    { en: "“Tomorrow” is how the autopilot steals the year. Do one small real step today.", ru: "«Завтра» — как автопилот крадёт год. Сделай один реальный шаг сегодня." },
    { en: "Happiness point: help people · love the work · decent pay. All three = in place.", ru: "Точка счастья: помогать · нравится · нормальные деньги. Все три = на месте." },
    { en: "Next to big goals, stack easy wins you can finish today — belief needs proof.", ru: "Рядом с большими целями — лёгкие победы на сегодня. Вере нужны доказательства." },
    // Bishop (action / self-talk only)
    { en: "You talk to yourself all day. That monologue steers the cubes.", ru: "Ты весь день говоришь с собой. Этот монолог рулит кубиками." },
    { en: "I am willing — stop blaming fate; start with readiness to act.", ru: "«Я готов» — перестань винить судьбу; начни с готовности действовать." },
    { en: "You are not your thoughts. You are what you do. Check a box, not a spiral.", ru: "Ты не свои мысли. Ты — то, что делаешь. Галочка, а не спираль." },
    { en: "Feelings follow action more often than the reverse. Start ugly, finish real.", ru: "Чувства чаще идут за действием, чем наоборот. Начни коряво — закончи по-настоящему." },
    { en: "Embrace uncertainty: the next page of the plan is not written until you move.", ru: "Прими неопределённость: следующая страница плана не пишется, пока не двинешься." },
    { en: "Relentless is boring on purpose — same protected block, again.", ru: "Упрямство — скучное специально: тот же защищённый блок, снова." },
  ];

  function insightForMinute(lang) {
    const i = Math.floor(Date.now() / 60000) % INSIGHTS.length;
    const row = INSIGHTS[i];
    return lang === "ru" ? row.ru : row.en;
  }

  function all(lang) {
    return INSIGHTS.map((r) => (lang === "ru" ? r.ru : r.en));
  }

  return { INSIGHTS, insightForMinute, all };
})();
