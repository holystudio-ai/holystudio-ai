/* =====================================================================
   AI-АДВЕНТ HOLYSTUDIO · налаштування віконець
   Тут міняється все, що стосується змісту і вигляду віконець.
   Код у advent-windows.js чіпати не потрібно.
   ===================================================================== */
window.ADVENT_CONFIG = {
  year: 2026,
  month: 12,              // грудень
  openHour: 12,           // о котрій відкривається нове віконце (за Києвом)
  timeZone: 'Europe/Kyiv',
  look: 'mix',            // 'mix' — будиночки + подарунки · 'gifts' — лише подарунки · 'houses' — лише будиночки
  storageKey: 'holystudio-advent-opened',   // де браузер памʼятає, які віконця вже відкриті
  allowTestDate: false,   // true — можна перевіряти будь-яку дату через ?advent-now=2026-12-08T13:00. Перед запуском: false
  fallbackUrl: 'https://t.me/holystudio_katya',   // куди веде «Забрати подарунок», якщо в дня ще немає свого url (ЗАМІНИТИ на ТГ-бота)

  /* Вигляд кожного віконця:
     kind   — 'box' (подарунок у стрічці) або 'house' (будиночок)
     color  — колір коробки / фасаду: red · wine · green · cream · gold
     accent — колір стрічки (box) або даху і дверей (house): red · wine · green · cream · gold
     pattern — візерунок обгортки (лише box): plain · dots · stripes · snow · check
     chimney — димар на будиночку (true/false)

     Зміст подарунка (показується після відкриття):
     title — назва подарунка, text — 1–2 речення, url — куди веде кнопка «Забрати подарунок» */
  days: [
    { day: 1,  kind: 'house', color: 'cream', accent: 'red',   chimney: true,
      title: "Як зібрати карусель для Instagram за десять хвилин",
      text: "Покроковий відеоурок: від ідеї до готової каруселі за десять хвилин.",
      url: "https://youtu.be/mfh4czceVXk" },
    { day: 2,  kind: 'box',   color: 'red',   accent: 'gold',  pattern: 'dots',    title: "Промпти для композиції кадру", text: "Готові формулювання, щоб керувати композицією кадру прямо з промпту.", url: "https://guide-composition.holystudio.ai" },
    { day: 3,  kind: 'house', color: 'gold',  accent: 'red',                       title: "Ideogram: постери, банери, логотипи з AI", text: "Від референсу до готового дизайну: Describe, Remove background, Layerize text, Prompt Builder та Image Studio на практиці.", url: "https://youtu.be/XTo-Li5T49M" },
    { day: 4,  kind: 'box',   color: 'wine',  accent: 'cream', pattern: 'stripes', title: "Єдина кольорокорекція в усіх генераціях", text: "Як зберегти одну палітру й настрій від кадру до кадру.", url: "https://claude.ai/artifact/XvcgJjj11HLTiPWP2hvkiV" },
    { day: 5,  kind: 'house', color: 'green', accent: 'red',   chimney: true,      title: "Recraft: як писати ідеальні промпти під будь-яку модель", text: "Розбираємо структуру промпту (матеріали, світло, композицію) і збираємо власну базу знань з AI-асистентом.", url: "https://youtu.be/pSdyT4yC4sg" },
    { day: 6,  kind: 'box',   color: 'wine',  accent: 'gold',  pattern: 'snow',    title: "Монтаж через Claude: від сирих дублів до готового рілсу", text: "Даня показує, як Claude збирає рілс зі змінами планів і анімованими субтитрами — без DaVinci та Premiere.", url: "https://youtu.be/Wz9jkxsN4cU" },
    { day: 7,  kind: 'box',   color: 'green', accent: 'red',   pattern: 'check',   title: "Покроковий розбір реклами Stake", text: "Як почати заробляти на AI-контенті: розбираємо рекламу Stake крок за кроком.", url: "https://youtube.com/live/2QZl5szD1-w?feature=share" },
    { day: 8,  kind: 'house', color: 'cream', accent: 'green',                     title: "Вірусна музика: як знайти трек, з яким ролик залетить", text: "Де шукати трендові звуки й як обрати той, що підсилить охоплення.", url: "https://claude.ai/artifact/4kpxjLXp3yErH9xjMQaTsL" },
    { day: 9,  kind: 'box',   color: 'red',   accent: 'cream', pattern: 'plain',   title: "Плівкові оверлеї, переходи та ефекти для відео", text: "Готові темплейти до монтажу: цифровий шум, плівкове зерно, переходи й оверлеї — щоб додати ролику теплий вайб старого кіно.", url: "https://fex.net/ru/s/fndvckc" },
    { day: 10, kind: 'house', color: 'cream', accent: 'red',   chimney: true,      title: "Сайт-портфоліо з Claude", text: "Покрокова інструкція, як з нуля зібрати власний сайт і красиво показати свої роботи.", url: "https://claude.ai/artifact/GxgtiSb84m3gPeKUkGNARs" },
    { day: 11, kind: 'box',   color: 'red',   accent: 'gold',  pattern: 'stripes', title: "Як витримувати один стиль у генераціях", text: "Урок по Midjourney та як генерувати в одному єдиному стилі.", url: "https://youtu.be/OUZIb7qQasM" },
    { day: 12, kind: 'house', color: 'green', accent: 'gold',                      title: "Заміна обличчя, одягу й локації", text: "Як змінити ключові елементи кадру й зберегти реалістичність генерації.", url: "https://youtu.be/lDhQyim9c-8" },
    { day: 13, kind: 'house', color: 'gold',  accent: 'green', chimney: true,      title: "Кольорові схеми кадру", text: "Добірка кольорових рішень для кадру з готовим промптом до кожного.", url: "https://guide-color.holystudio.ai" },
    { day: 14, kind: 'box',   color: 'wine',  accent: 'gold',  pattern: 'dots',    title: "AI-артист, якого обирають: як вирізнитися серед конкурентів", text: "Ринок AI-продакшну росте разом із конкуренцією. Розбираємо, як упакувати себе, знайти клієнтів і зайняти своє місце в діджитал-сфері.", url: "https://youtu.be/syZ086gjkpk" },
    { day: 15, kind: 'house', color: 'gold',  accent: 'red',                       title: "Як перенести будь-який стиль з кіно на свою генерацію", text: "Як працювати з кольором і забрати палітру та настрій з будь-якого зображення. Готові промпти всередині.", url: "https://guide-color-transfer.holystudio.ai" },
    { day: 16, kind: 'box',   color: 'wine',  accent: 'cream', pattern: 'snow',    title: "Дизайн презентацій з Claude", text: "Як створити стильну презентацію разом із Claude: від структури до фінального вигляду.", url: "https://guide-light.holystudio.ai" },
    { day: 17, kind: 'house', color: 'green', accent: 'red',   chimney: true,      title: "Українська озвучка з ідеальним ліпсинком", text: "Як змусити персонажа природно говорити українською з точним рухом губ.", url: "https://youtu.be/oQjEKABRJ2M" },
    { day: 18, kind: 'box',   color: 'cream', accent: 'red',   pattern: 'check',   title: "Новорічний промпт «Грінч»", text: "Архівна гірськолижна зйомка в Куршевелі з Грінчем. Підставте два фото — обличчя залишаться вашими.", url: "https://holystudio.ai/advent/prompts-grinch/" },
    { day: 19, kind: 'box',   color: 'green', accent: 'gold',  pattern: 'plain',   title: "Каруселі з Claude: від ідеї до готових слайдів", text: "Як зібрати карусель для соцмереж, яку гортають до останнього слайда.", url: "https://youtu.be/yJWL0hc_PNA" },
    { day: 20, kind: 'house', color: 'cream', accent: 'green', chimney: true,      title: "Як влаштований AI-ринок генерації в 2026", text: "Та як на ньому заробити від 2000$.", url: "https://youtu.be/imwA7cGkPkE" },
    { day: 21, kind: 'box',   color: 'red',   accent: 'gold',  pattern: 'snow',    title: "Генерації в Midjourney без обмежень", text: "Короткий гайд для тих, хто хоче генерувати у Midjourney без обмежень.", url: "https://holystudio.ai/advent/files/midjourney-fast-hours.pdf" },
    { day: 22, kind: 'house', color: 'gold',  accent: 'wine',                      title: "Де шукати тренди, коли закінчились ідеї", text: "Джерела й прості способи щодня знаходити свіжі ідеї для контенту.", url: "https://claude.ai/artifact/VmHN6Qz6YKsDsLQtqGc6JN" },
    { day: 23, kind: 'box',   color: 'red',   accent: 'cream', pattern: 'dots',    title: "Новорічні постери: 3 готові промпти", text: "Постер HELLO, 2027!, зимова зйомка зі сніговиком і подарунок у снігу. Підставте своє фото — обличчя залишиться вашим.", url: "https://holystudio.ai/advent/prompts-newyear/" },
    { day: 24, kind: 'house', color: 'green', accent: 'red',   chimney: true,      title: "Кінематографічні LUT-и", text: "Добірка кольорових профілів, які одразу змінюють настрій кадру й роблять картинку дорожчою.", url: "https://fex.net/ru/s/zxo4zy4" },

    /* 25 — великий фінальний подарунок на всю ширину */
    { day: 25, kind: 'box',   color: 'green', accent: 'gold',  pattern: 'snow', finale: true,
      title: 'Ідеальна структура промпту для генерації із зображенням', text: 'Женя ділиться готовою формулою, яку достатньо заповнити під своє завдання, щоб отримати сильний результат.', url: "https://claude.ai/artifact/5PF7e9qrQsTxdC1RcSS12L" }
  ]
};
