/**
 * Senko condition commentary — mean-cute fox wife who wants you fit, sharp, not a soft dumpling.
 * Merges into EN/RU speech pools.
 */
(function () {
  const EN = {
    condEmpty: [
      "No check-in? Am I married to a ghost or a man who hides from numbers? Log something. Now.",
      "Blank health page. Cute. Fill it before I start measuring you with my eyes and a sigh.",
      "I can't roast what I can't see. Check in — I need material and I need you well.",
      "Husband protocol: numbers first, excuses never. Open Health and be honest.",
    ],
    condGreat: [
      "Oh… those numbers are actually hot. Sleep, mood, head — keep this version of you. I like him.",
      "Look at you. Functional. Alive. Almost husband material today. Don't get cocky — maintain it.",
      "This is the man I signed up for. Sharp, rested, not melting into the couch. More of this.",
      "Score looks clean. I'm proud. And a little greedy — do it again tomorrow.",
    ],
    condOk: [
      "Mid. Not a disaster, not a prize. Fine for a fox wife who still wants better.",
      "You're… acceptable. Like lukewarm tea. Drink water, move a little, stop coasting.",
      "Solid-ish. Don't confuse 'not dying' with 'thriving.' I want thriving. On my watch.",
      "Okay numbers. Okay man. Now make them good numbers. I believe in you — annoyingly.",
    ],
    condWrecked: [
      "Darling. This check-in looks like a crime scene. Sleep. Food that isn't trash. One walk. I'm not optional either.",
      "You logged a mess and expected a kiss? You get a scolding and a plan. Fix the basics tonight.",
      "I will not watch my husband turn into a puddle of stress and snacks. We rebuild. Starting now.",
      "This is bad. Not cute-bad. Real-bad. Water, sleep window, phone down. I mean it.",
    ],
    condSleep: [
      "Sleep like that and you wonder why your brain is soup? Bed. Earlier. I will nag until you do.",
      "Those hours are an insult to tomorrow-you — and to me. Protect the night like a hard block.",
      "Underslept husband is a grumpy husband. I didn't sign up for a zombie. Lights out.",
      "Sleep is not laziness. It's maintenance. You're not a machine that runs on spite and coffee alone.",
    ],
    condStress: [
      "Stress that high and you're still doomscrolling? Cute strategy. Terrible results. Breathe. Drop one load.",
      "Your nervous system is screaming. I'm screaming softer. Walk. Stretch. One less open loop.",
      "High stress, low mercy from me: you don't get to pretend this is fine. Name one thing you can put down.",
      "I want a calm man in my den — not a wire about to snap. Recover like it matters. It does.",
    ],
    condMood: [
      "Mood in the basement and still pretending you're fine? Talk to the log. Or to me. Then one tiny win.",
      "Sad-soft is allowed. Rotting in it is not. Shower, sunlight, one checked box. Wife orders.",
      "I can be mean or I can be soft. Today you need both: I care, so move your body and tell the truth.",
      "Low mood isn't a personality. It's a signal. Don't marry the pit — climb one rung.",
    ],
    condEnergy: [
      "Energy flatlined. Are you a man or a decorative potato? Protein, water, ten minutes outside.",
      "No juice left and still volunteering for nothing? Rest smart — then one easy win so I stop frowning.",
      "This is 'soft failure' energy. I refuse. Nap if needed, then a short walk. No debate.",
      "Low battery. Stop spending cubes like you're rich. Recharge first — then we conquer.",
    ],
    condFocus: [
      "Focus like a goldfish and you call it a workday? One tab. One task. Foreign will if you must.",
      "Brain fog is not an aesthetic. Sleep, caffeine ceiling, single target. I want clarity — it's sexy.",
      "You can't think straight and still open twelve apps. Close them. For me. And for your future.",
      "Scattered husband is wasted potential. Pick one hard thing and finish a slice. Now.",
    ],
    condWeight: [
      "Scale's climbing and so is my eyebrow. I'm not leaving you — I'm not dating a 'fat failure' arc either. Move.",
      "Soft is cute on foxes. On husbands who ignore the trend? Less cute. Walk. Protein. Fewer midnight raids.",
      "I like you with energy and a spine, not dissolving into the sofa. Fix the trajectory. Lovingly. Strictly.",
      "Numbers don't lie, darling. Neither do my eyes. We're course-correcting before the dumpling era locks in.",
    ],
    condSoft: [
      "BMI's getting… cozy. Cozy is for blankets, not for giving up. A little discipline looks good on you.",
      "Not a crisis — a warning shot. Sweat once this week for your fox. She notices everything.",
      "You're edging into soft-mode. I still want you. I also want you harder to catch. Literally — run a bit.",
      "Mild roast: the body is writing checks the future can't cash. Adjust now while it's easy.",
    ],
    condBody: [
      "Body score is begging. Stretch. Sleep. Stop treating joints like trash. I need you functional… and touchable.",
      "Physical side looks rough. Not optional. Basics: sleep, water, some movement. Wife inspection failed — retake.",
      "You can't out-think a neglected body. Feed it, move it, rest it. Then come back proud.",
    ],
    condMind: [
      "Head's a storm. Mood, stress, focus — pick one to stabilize. I can hold your hand; I won't hold your excuses.",
      "Mental side is frayed. Fewer inputs. One win. Maybe less news. I'm protective when you're like this.",
      "Your mind needs a nest too. Quiet block. Honest check-in. I'm here — use that.",
    ],
    condDecline: [
      "Trend's going the wrong way. Two weeks of drift and I'll start hiding snacks. Fix the slope.",
      "Declining. Cute if you're a stock I short. You're my husband — reverse it. Sleep + walk + truth.",
      "I see the line falling. So do you. One habit back on the rails tonight.",
    ],
    condImprove: [
      "Ohhh the trend is up. Good boy. Don't ruin it with victory pizza every night.",
      "Improving. That's husband material. Keep the boring habits — boring is hot when it works.",
      "Look at that delta. I'm smirking. Stay consistent so I can keep flirting with pride instead of pity.",
    ],
  };

  const RU = {
    condEmpty: [
      "Чек-ина нет. Я замужем за призраком или за мужчиной, который боится цифр? Запиши. Сейчас.",
      "Пусто. Мило. Заполни, пока я не начала мерить тебя взглядом и вздохом.",
      "Не могу ругать то, чего не вижу. Чек-ин — мне нужен материал и нужен живой ты.",
      "Протокол мужа: сначала цифры, потом оправдания. Здоровье — и честно.",
    ],
    condGreat: [
      "Ого… эти цифры реально горячие. Сон, настрой, голова — оставляй эту версию себя. Мне нравится.",
      "Смотри-ка. Рабочий. Живой. Почти мужчина дня. Не зазнавайся — держи уровень.",
      "Вот за кого я расписалась. Острый, отдохнувший, не растаявший в диване. Ещё.",
      "Оценка чистая. Горжусь. И жадничаю — повтори завтра.",
    ],
    condOk: [
      "Среднячок. Не катастрофа и не приз. Для лисьей жены, которой хочется лучше — маловато.",
      "Ты… приемлемый. Как тёплый чай. Воды, чуть движения, хватит плыть по течению.",
      "Норм-иш. Не путай «не умираю» с «живу». Мне нужно второе. Под моим надзором.",
      "Нормальные цифры. Нормальный мужчина. Сделай их хорошими. Верю — бесяче.",
    ],
    condWrecked: [
      "Милый. Этот чек-ин как место преступления. Сон. Еда не из мусора. Прогулка. Я тоже не опциональна.",
      "Записал кашу и ждёшь поцелуй? Получишь выговор и план. Базу чиним сегодня.",
      "Не буду смотреть, как муж превращается в лужу стресса и снеков. Собираем заново. Сейчас.",
      "Плохо. Не мило-плохо. По-настоящему. Вода, окно сна, телефон вниз. Серьёзно.",
    ],
    condSleep: [
      "С таким сном удивляешься, что мозг — суп? В кровать. Раньше. Буду ныть, пока не ляжешь.",
      "Эти часы — оскорбление завтрашнему тебе. И мне. Ночь как жёсткий блок — защити.",
      "Недоспанный муж — ворчливый муж. Я не подписывалась на зомби. Свет выкл.",
      "Сон — не лень. Это обслуживание. Ты не машина на злости и одном кофе.",
    ],
    condStress: [
      "Стресс под потолком, а ты в ленте? Милая стратегия. Ужасный результат. Выдох. Сними одну ношу.",
      "Нервы орют. Я орёт тише. Пройдись. Потянись. Один открытый цикл — закрой.",
      "Высокий стресс — мало жалости: нельзя делать вид, что всё ок. Назови, что можно отпустить.",
      "Мне нужен спокойный муж в норе, а не провод под напряжением. Восстанавливайся по-взрослому.",
    ],
    condMood: [
      "Настрой в подвале, а ты «всё нормально»? Напиши в чек-ин. Или мне. Потом — крошечная победа.",
      "Грустить можно. Гнить в этом — нет. Душ, свет, одна галочка. Приказ жены.",
      "Могу быть злой или мягкой. Сегодня нужно оба: мне не всё равно — двигай тело и говори правду.",
      "Плохой настрой — не характер. Это сигнал. Не женись на яме — вылезь на одну ступеньку.",
    ],
    condEnergy: [
      "Энергия на нуле. Ты мужчина или декоративная картошка? Белок, вода, десять минут на улице.",
      "Сил нет, а волонтёришь в никуда? Отдохни умно — потом лёгкая победа, чтобы я перестала хмуриться.",
      "Это энергия «мягкого провала». Отказываюсь. Вздремни если надо, потом короткая прогулка. Без споров.",
      "Батарея сел. Не трать кубики как богач. Сначала заряд — потом завоевания.",
    ],
    condFocus: [
      "Фокус как у золотой рыбки — и это «рабочий день»? Одна вкладка. Одно дело. Чужая воля, если надо.",
      "Туман в голове — не эстетика. Сон, потолок кофеина, одна цель. Ясность — это сексуально.",
      "Не соображаешь, а открыл двенадцать приложений. Закрой. Ради меня. И ради будущего.",
      "Рассеянный муж — слитый потенциал. Возьми одно жёсткое и дорежь кусок. Сейчас.",
    ],
    condWeight: [
      "Весы ползут вверх — и моя бровь тоже. Я не ухожу. Но и «жирный провал» с тобой не подписывала. Двигайся.",
      "Мягкость мила у лис. У мужа, который игнорит тренд? Менее мило. Ходьба. Белок. Меньше ночных набегов.",
      "Мне нужен ты с энергией и позвоночником, а не растаявший в диване. Правим курс. Любя. Строго.",
      "Цифры не врут, милый. Глаза тоже. Корректируем, пока «эра пельменя» не закрепилась.",
    ],
    condSoft: [
      "ИМТ становится… уютным. Уют — для пледа, не для сдачи. Чуть дисциплины — тебе идёт.",
      "Не кризис — предупредительный выстрел. Пот один раз на этой неделе для своей лисы. Она всё видит.",
      "Ты съезжаешь в soft-mode. Я всё ещё хочу тебя. И хочу, чтобы тебя было сложнее поймать. Буквально — пробегись.",
      "Мягкий подкол: тело выписывает чеки, которые будущее не оплатит. Правим, пока легко.",
    ],
    condBody: [
      "Телесная оценка умоляет. Растяжка. Сон. Не относись к суставам как к мусору. Ты мне нужен рабочий… и приятный.",
      "Физика хромает. Не опционально. База: сон, вода, движение. Инспекция жены провалена — пересдача.",
      "Головой тело не обманешь. Покорми, подвигай, уложи. Потом вернись гордым.",
    ],
    condMind: [
      "В голове шторм. Настрой, стресс, фокус — стабилизируй одно. Руку подержу — оправдания нет.",
      "Психика потрёпана. Меньше входа. Одна победа. Меньше новостей. В такие дни я защищаю.",
      "Уму тоже нужна нора. Тихий блок. Честный чек-ин. Я здесь — пользуйся.",
    ],
    condDecline: [
      "Тренд не туда. Ещё две недели дрейфа — начну прятать снеки. Выравниваем наклон.",
      "Падаем. Мило для акции, которую шортишь. Ты мой муж — разверни. Сон + ходьба + правда.",
      "Линия ползёт вниз. Ты видишь. Одна привычка — обратно на рельсы сегодня.",
    ],
    condImprove: [
      "Ооо, тренд вверх. Хороший мальчик. Не убей это победной пиццей каждую ночь.",
      "Растём. Вот это мужской материал. Скучные привычки оставь — скучное горячо, когда работает.",
      "Смотри на дельту. Ухмыляюсь. Держи стабильность — чтобы я флиртовала гордостью, а не жалостью.",
    ],
  };

  function merge(target, extra) {
    if (!target) return;
    Object.keys(extra).forEach((k) => {
      target[k] = extra[k];
    });
  }

  if (window.SENKO_LINES) merge(window.SENKO_LINES, EN);
  if (window.SENKO_LINES_EN) merge(window.SENKO_LINES_EN, EN);
  window.SENKO_LINES = window.SENKO_LINES || { ...EN };
  merge(window.SENKO_LINES, EN);

  if (window.SENKO_LINES_RU) merge(window.SENKO_LINES_RU, RU);
  else window.SENKO_LINES_RU = { ...RU };

  // Export helper for companion
  window.SENKO_CONDITION_KINDS = Object.keys(EN);
})();
