/**
 * What is kept where, and why. Every fact names its source; `docs/FACTS.md` is written from this file.
 * Where good sources disagree (cucumber, pepper, aubergine, citrus, bread, mushrooms) the food is left out.
 */

export const LANGS = ['uk', 'en', 'ru'] as const
export type Lang = (typeof LANGS)[number]
export type Text = Readonly<Record<Lang, string>>

export type PlaceId = 'counter' | 'cupboard' | 'cold' | 'fruit' | 'veg' | 'airy' | 'dark'

export interface Place {
  readonly id: PlaceId
  /** Two words at most: it stands on a label. */
  readonly name: Text
  /** Goes after the name of a good: "Milk: in the fridge". */
  readonly to: Text
  readonly why: Text
  readonly sources: readonly SourceId[]
}

export interface Good {
  readonly id: string
  readonly place: PlaceId
  readonly name: Text
  readonly fact: Text
  readonly sources: readonly SourceId[]
}

export const SOURCES = {
  ucd: {
    title: 'Storing Fresh Fruits and Vegetables for Better Taste (UC ANR 21590), University of California',
    url: 'https://homeorchard.ucanr.edu/files/115275.pdf',
  },
  ksu: {
    title: 'Tips for Storing Fresh Produce (MF3207), Kansas State University',
    url: 'https://bookstore.ksre.ksu.edu/download/tips-for-storing-fresh-produce_MF3207',
  },
  ndsu: {
    title: 'Food Storage Guide (FN579), North Dakota State University',
    url: 'https://www.ndsu.edu/agriculture/sites/default/files/2023-01/fn579.pdf',
  },
  purdue: {
    title: 'Storing Vegetables and Fruits at Home (HO-125-W), Purdue University',
    url: 'https://ag.purdue.edu/department/hla/extension/extension-publications-library/ext-pubs/ho-125-w.html',
  },
  sdsu: {
    title: 'Storage Life of Vegetables, South Dakota State University',
    url: 'https://extension.sdstate.edu/storage-life-vegetables',
  },
  msu: {
    title: 'Storage Tips, Mississippi State University',
    url: 'https://extension.msstate.edu/publications/happyhealthy-fact-sheet-storage-tips',
  },
  msuFridge: {
    title: 'Refrigerator Tips (P3607), Mississippi State University',
    url: 'https://extension.msstate.edu/sites/default/files/publications/P3607_HH_RefrigeratorTips_web.pdf',
  },
  ohio: {
    title: 'Pantry Food Storage (HYG-5401), Ohio State University',
    url: 'https://ohioline.osu.edu/factsheet/HYG-5401',
  },
  penn: {
    title: 'Storing Staple Ingredients in the Kitchen, Penn State University',
    url: 'https://extension.psu.edu/storing-staple-ingredients-in-the-kitchen',
  },
  iowa: {
    title: 'Choosing the Right Crisper Drawer, Iowa State University',
    url: 'https://blogs.extension.iastate.edu/answerline/2016/09/22/choosing-the-right-crisper-drawer-in-the-refrigerator',
  },
} as const

export type SourceId = keyof typeof SOURCES

export const PLACES: readonly Place[] = [
  {
    id: 'counter',
    name: { uk: 'Стіл', en: 'Counter', ru: 'Стол' },
    to: { uk: 'на стіл', en: 'on the counter', ru: 'на стол' },
    why: {
      uk: 'Кімнатне тепло, але не пряме сонце. У холоді ці продукти втрачають смак або не дозрівають.',
      en: 'Room warmth, but not direct sun. The cold spoils their taste or stops them ripening.',
      ru: 'Комнатное тепло, но не прямое солнце. На холоде эти продукты теряют вкус или не дозревают.',
    },
    sources: ['ucd'],
  },
  {
    id: 'cupboard',
    name: { uk: 'Шафа', en: 'Pantry', ru: 'Шкаф' },
    to: { uk: 'у шафу', en: 'in the pantry', ru: 'в шкаф' },
    why: {
      uk: 'Прохолодна шафа, подалі від плити. Усе щільно закрите.',
      en: 'A cool cupboard away from the cooker. Everything tightly closed.',
      ru: 'Прохладный шкаф подальше от плиты. Всё плотно закрыто.',
    },
    sources: ['ndsu', 'ohio'],
  },
  {
    id: 'cold',
    name: { uk: 'Холод', en: 'Fridge', ru: 'Холод' },
    to: { uk: 'у холодильник', en: 'in the fridge', ru: 'в холодильник' },
    why: {
      uk: 'Полиця холодильника, ближче до задньої стінки: там найхолодніше.',
      en: 'A fridge shelf, towards the back: it is coldest there.',
      ru: 'Полка холодильника, ближе к задней стенке: там холоднее всего.',
    },
    sources: ['msuFridge'],
  },
  {
    id: 'fruit',
    name: { uk: 'Фрукти', en: 'Fruit', ru: 'Фрукты' },
    to: { uk: 'у шухляду для фруктів', en: 'in the fruit drawer', ru: 'в ящик для фруктов' },
    why: {
      uk: 'Окрема шухляда холодильника. Фрукти виділяють етилен, газ, від якого овочі псуються швидше.',
      en: 'Its own drawer in the fridge. Fruit gives off ethylene, a gas that makes vegetables spoil sooner.',
      ru: 'Отдельный ящик холодильника. Фрукты выделяют этилен, газ, от которого овощи портятся быстрее.',
    },
    sources: ['ucd', 'iowa'],
  },
  {
    id: 'veg',
    name: { uk: 'Овочі', en: 'Veg', ru: 'Овощи' },
    to: { uk: 'у шухляду для овочів', en: 'in the vegetable drawer', ru: 'в ящик для овощей' },
    why: {
      uk: 'Друга шухляда холодильника, волога: тут не в’яне те, що швидко втрачає воду.',
      en: 'The other fridge drawer, a humid one: things that lose water quickly do not wilt here.',
      ru: 'Второй ящик холодильника, влажный: здесь не вянет то, что быстро теряет воду.',
    },
    sources: ['iowa', 'ucd'],
  },
  {
    id: 'airy',
    name: { uk: 'Сухо', en: 'Dry', ru: 'Сухо' },
    to: { uk: 'у сухе місце', en: 'in a dry, airy spot', ru: 'в сухое место' },
    why: {
      uk: 'Сухе місце, де ходить повітря, без холодильника. Не разом із картоплею: вона любить вологіше.',
      en: 'A dry spot with moving air, not the fridge. Not with potatoes: those like it damper.',
      ru: 'Сухое место, где ходит воздух, без холодильника. Не вместе с картошкой: она любит повлажнее.',
    },
    sources: ['purdue', 'ksu', 'iowa'],
  },
  {
    id: 'dark',
    name: { uk: 'Темно', en: 'Dark', ru: 'Темно' },
    to: { uk: 'у темне прохолодне місце', en: 'in a cool, dark spot', ru: 'в тёмное прохладное место' },
    why: {
      uk: 'Прохолодно й зовсім без світла, але не в холодильнику.',
      en: 'Cool and with no light at all, but not in the fridge.',
      ru: 'Прохладно и совсем без света, но не в холодильнике.',
    },
    sources: ['sdsu', 'msu', 'iowa'],
  },
]

export const GOODS: readonly Good[] = [
  {
    id: 'tomato',
    place: 'counter',
    name: { uk: 'Помідор', en: 'Tomato', ru: 'Помидор' },
    fact: {
      uk: 'У холодильнику помідор втрачає смак, а рожевий так і не почервоніє.',
      en: 'In the fridge a tomato loses its flavour, and a pink one never turns red.',
      ru: 'В холодильнике помидор теряет вкус, а розовый так и не покраснеет.',
    },
    sources: ['ucd'],
  },
  {
    id: 'banana',
    place: 'counter',
    name: { uk: 'Банан', en: 'Banana', ru: 'Банан' },
    fact: {
      uk: 'На холоді шкірка чорніє, а солодким банан не стає.',
      en: 'In the cold the skin goes black and the banana does not get sweet.',
      ru: 'На холоде кожура чернеет, а сладким банан не становится.',
    },
    sources: ['ucd'],
  },
  {
    id: 'watermelon',
    place: 'counter',
    name: { uk: 'Кавун', en: 'Watermelon', ru: 'Арбуз' },
    fact: {
      uk: 'Якщо цілий кавун лежить у холодильнику довше трьох днів, він втрачає смак і колір. Розрізаний одразу ставте в холод.',
      en: 'A whole one loses flavour and colour after three days in the fridge. Once cut, it goes in the cold at once.',
      ru: 'Если целый арбуз лежит в холодильнике дольше трёх дней, он теряет вкус и цвет. Разрезанный сразу ставьте в холод.',
    },
    sources: ['ucd'],
  },
  {
    id: 'melon',
    place: 'counter',
    name: { uk: 'Диня', en: 'Melon', ru: 'Дыня' },
    fact: {
      uk: 'Ціла диня лежить на столі, а розрізану ставте в холодильник.',
      en: 'A whole melon stays on the counter. A cut one belongs in the fridge.',
      ru: 'Целая дыня лежит на столе, а разрезанную ставьте в холодильник.',
    },
    sources: ['ksu'],
  },
  {
    id: 'basil',
    place: 'counter',
    name: { uk: 'Базилік', en: 'Basil', ru: 'Базилик' },
    fact: {
      uk: 'Базилік стоїть на столі у склянці з водою, як букет.',
      en: 'Basil stands on the counter in a glass of water, like a bunch of flowers.',
      ru: 'Базилик стоит на столе в стакане с водой, как букет.',
    },
    sources: ['ksu'],
  },
  {
    id: 'honey',
    place: 'cupboard',
    name: { uk: 'Мед', en: 'Honey', ru: 'Мёд' },
    fact: {
      uk: 'У холодильнику мед швидше зацукрюється. Зацукрений мед гріють: відкриту баночку ставлять у гарячу воду.',
      en: 'The fridge makes honey crystallise. If it already has, warm the opened jar in hot water.',
      ru: 'В холодильнике мёд быстрее засахаривается. Засахаренный мёд греют: открытую баночку ставят в горячую воду.',
    },
    sources: ['penn', 'ndsu'],
  },
  {
    id: 'flour',
    place: 'cupboard',
    name: { uk: 'Борошно', en: 'Flour', ru: 'Мука' },
    fact: {
      uk: 'Відкрите біле борошно в закритій банці зберігається 6–8 місяців. Цільнозернове краще тримати в холодильнику.',
      en: 'Opened white flour keeps 6–8 months in a closed jar. Wholegrain flour is better in the fridge.',
      ru: 'Открытая белая мука в закрытой банке хранится 6–8 месяцев. Цельнозерновую лучше держать в холодильнике.',
    },
    sources: ['ndsu', 'penn'],
  },
  {
    id: 'rice',
    place: 'cupboard',
    name: { uk: 'Рис', en: 'Rice', ru: 'Рис' },
    fact: {
      uk: 'Білий рис у щільно закритій банці зберігається до двох років.',
      en: 'White rice in a tightly closed jar keeps for up to two years.',
      ru: 'Белый рис в плотно закрытой банке хранится до двух лет.',
    },
    sources: ['ohio'],
  },
  {
    id: 'oil',
    place: 'cupboard',
    name: { uk: 'Олія', en: 'Cooking oil', ru: 'Растительное масло' },
    fact: {
      uk: 'Олії не потрібен холодильник, але потрібні темрява, прохолода й закрита кришка.',
      en: 'Oil does not need the fridge, but it does need the dark, a cool spot and a closed cap.',
      ru: 'Растительному маслу не нужен холодильник, но нужны темнота, прохлада и закрытая крышка.',
    },
    sources: ['ndsu'],
  },
  {
    id: 'sugar',
    place: 'cupboard',
    name: { uk: 'Цукор', en: 'Sugar', ru: 'Сахар' },
    fact: {
      uk: 'Цукор у щільно закритій банці може зберігатися скільки завгодно.',
      en: 'Sugar in an airtight jar lasts indefinitely.',
      ru: 'Сахар в плотно закрытой банке может храниться сколько угодно.',
    },
    sources: ['ohio'],
  },
  {
    id: 'milk',
    place: 'cold',
    name: { uk: 'Молоко', en: 'Milk', ru: 'Молоко' },
    fact: {
      uk: 'Молоко ставте на нижню полицю вглиб: там найхолодніше.',
      en: 'Milk goes at the back of a lower shelf: that is the coldest spot.',
      ru: 'Молоко ставьте на нижнюю полку вглубь: там холоднее всего.',
    },
    sources: ['msuFridge'],
  },
  {
    id: 'eggs',
    place: 'cold',
    name: { uk: 'Яйця', en: 'Eggs', ru: 'Яйца' },
    fact: {
      uk: 'Яйця довше свіжі у своїй коробці, на нижній полиці.',
      en: 'Eggs stay fresh longer in their carton, on a lower shelf.',
      ru: 'Яйца дольше остаются свежими в своей коробке, на нижней полке.',
    },
    sources: ['msuFridge'],
  },
  {
    id: 'butter',
    place: 'cold',
    name: { uk: 'Масло', en: 'Butter', ru: 'Сливочное масло' },
    fact: {
      uk: 'Щільно загорнуте масло лежить у холодильнику один-два місяці.',
      en: 'Tightly wrapped butter keeps one to two months in the fridge.',
      ru: 'Плотно завёрнутое сливочное масло лежит в холодильнике один-два месяца.',
    },
    sources: ['ndsu'],
  },
  {
    id: 'cheese',
    place: 'cold',
    name: { uk: 'Сир', en: 'Cheese', ru: 'Сыр' },
    fact: {
      uk: 'Сир тримають на середній полиці, ближче до задньої стінки.',
      en: 'Cheese goes on a middle shelf, towards the back.',
      ru: 'Сыр держат на средней полке, ближе к задней стенке.',
    },
    sources: ['msuFridge'],
  },
  {
    id: 'apple',
    place: 'fruit',
    name: { uk: 'Яблуко', en: 'Apple', ru: 'Яблоко' },
    fact: {
      uk: 'Яблука на цей тиждень можна лишити на столі, на довше кладіть у холод. І подалі від овочів.',
      en: 'Apples for this week can stay out; for longer, chill them. And keep them away from vegetables.',
      ru: 'Яблоки на эту неделю можно оставить на столе, на подольше кладите в холод. И подальше от овощей.',
    },
    sources: ['ksu', 'purdue'],
  },
  {
    id: 'grape',
    place: 'fruit',
    name: { uk: 'Виноград', en: 'Grapes', ru: 'Виноград' },
    fact: {
      uk: 'Виноград кладуть у холодильник, а миють перед самою їжею.',
      en: 'Grapes go into the fridge and are washed just before eating.',
      ru: 'Виноград кладут в холодильник, а моют перед самой едой.',
    },
    sources: ['ksu'],
  },
  {
    id: 'cherry',
    place: 'fruit',
    name: { uk: 'Вишня', en: 'Cherry', ru: 'Вишня' },
    fact: {
      uk: 'У холодильнику вишні лежать два-три дні, а в морозильнику від восьми місяців до року.',
      en: 'Cherries keep two or three days in the fridge, and eight months to a year in the freezer.',
      ru: 'В холодильнике вишня лежит два-три дня, а в морозилке от восьми месяцев до года.',
    },
    sources: ['ndsu'],
  },
  {
    id: 'strawberry',
    place: 'fruit',
    name: { uk: 'Полуниця', en: 'Strawberry', ru: 'Клубника' },
    fact: {
      uk: 'Ягоди лежать у холоді два-три дні. Мийте їх перед самою їжею.',
      en: 'Berries keep two or three days in the cold. Wash them just before eating.',
      ru: 'Ягоды лежат на холоде два-три дня. Мойте их перед самой едой.',
    },
    sources: ['ndsu', 'ksu'],
  },
  {
    id: 'apricot',
    place: 'fruit',
    name: { uk: 'Абрикос', en: 'Apricot', ru: 'Абрикос' },
    fact: {
      uk: 'Абрикоси лежать у холодильнику від двох до п’яти днів.',
      en: 'Apricots keep two to five days in the fridge.',
      ru: 'Абрикосы лежат в холодильнике от двух до пяти дней.',
    },
    sources: ['ndsu', 'ksu'],
  },
  {
    id: 'carrot',
    place: 'veg',
    name: { uk: 'Морква', en: 'Carrot', ru: 'Морковь' },
    fact: {
      uk: 'У холодильнику морква лежить два-три тижні. Тримайте її окремо від яблук: вона чутлива до етилену.',
      en: 'Carrots keep two to three weeks in the fridge. Keep them apart from apples: they are sensitive to ethylene.',
      ru: 'В холодильнике морковь лежит две-три недели. Держите её отдельно от яблок: она чувствительна к этилену.',
    },
    sources: ['ndsu', 'sdsu'],
  },
  {
    id: 'beet',
    place: 'veg',
    name: { uk: 'Буряк', en: 'Beetroot', ru: 'Свёкла' },
    fact: {
      uk: 'У холодильнику буряк лежить один-два тижні, а поза ним лише день.',
      en: 'Beetroot keeps one to two weeks in the fridge, but only a day outside it.',
      ru: 'В холодильнике свёкла лежит одну-две недели, а вне его только день.',
    },
    sources: ['ndsu'],
  },
  {
    id: 'cabbage',
    place: 'veg',
    name: { uk: 'Капуста', en: 'Cabbage', ru: 'Капуста' },
    fact: {
      uk: 'Капуста лежить у шухляді один-два тижні. Загорніть її, щоб не сохла.',
      en: 'Cabbage keeps one to two weeks in the drawer. Wrap it so that it does not dry out.',
      ru: 'Капуста лежит в ящике одну-две недели. Заверните её, чтобы не сохла.',
    },
    sources: ['ndsu'],
  },
  {
    id: 'broccoli',
    place: 'veg',
    name: { uk: 'Броколі', en: 'Broccoli', ru: 'Брокколи' },
    fact: {
      uk: 'Броколі лежить у холоді три-п’ять днів. Вона чутлива до етилену, тож тримайте її окремо від фруктів.',
      en: 'Broccoli keeps three to five days in the cold. It is sensitive to ethylene, so keep it apart from fruit.',
      ru: 'Брокколи лежит на холоде три-пять дней. Она чувствительна к этилену, поэтому держите её отдельно от фруктов.',
    },
    sources: ['ndsu', 'sdsu'],
  },
  {
    id: 'corn',
    place: 'veg',
    name: { uk: 'Кукурудза', en: 'Sweetcorn', ru: 'Кукуруза' },
    fact: {
      uk: 'Качани тримайте в листі й вологими, а з’їжте за день-два.',
      en: 'Keep cobs in their husks and moist, and eat them within a day or two.',
      ru: 'Початки держите в листьях и влажными, а съешьте за день-два.',
    },
    sources: ['ndsu'],
  },
  {
    id: 'onion',
    place: 'airy',
    name: { uk: 'Цибуля', en: 'Onion', ru: 'Лук' },
    fact: {
      uk: 'Цибулі треба сухе повітря, а картоплі вологе. Тому тримайте їх окремо.',
      en: 'Onions want dry air and potatoes damp air. So they do better apart.',
      ru: 'Луку нужен сухой воздух, а картошке влажный. Поэтому держите их отдельно.',
    },
    sources: ['purdue'],
  },
  {
    id: 'garlic',
    place: 'airy',
    name: { uk: 'Часник', en: 'Garlic', ru: 'Чеснок' },
    fact: {
      uk: 'Часник, як і цибуля, любить сухе місце, де ходить повітря.',
      en: 'Garlic, like onion, wants a dry place with moving air.',
      ru: 'Чеснок, как и лук, любит сухое место, где ходит воздух.',
    },
    sources: ['ksu', 'msu'],
  },
  {
    id: 'pumpkin',
    place: 'airy',
    name: { uk: 'Гарбуз', en: 'Pumpkin', ru: 'Тыква' },
    fact: {
      uk: 'Цілий гарбуз лежить два-три місяці в сухому місці за 10–13 °C.',
      en: 'A whole pumpkin keeps two to three months in a dry place at 10–13 °C.',
      ru: 'Целая тыква лежит два-три месяца в сухом месте при 10–13 °C.',
    },
    sources: ['purdue'],
  },
  {
    id: 'potato',
    place: 'dark',
    name: { uk: 'Картопля', en: 'Potato', ru: 'Картошка' },
    fact: {
      uk: 'На світлі картопля зеленіє. Тримайте її в повній темряві.',
      en: 'Light turns potatoes green. Keep them in complete darkness.',
      ru: 'На свету картошка зеленеет. Держите её в полной темноте.',
    },
    sources: ['sdsu'],
  },
  {
    id: 'sweetpotato',
    place: 'dark',
    name: { uk: 'Батат', en: 'Sweet potato', ru: 'Батат' },
    fact: {
      uk: 'Після холодильника варений батат має сторонній присмак і тверду серединку.',
      en: 'After the fridge a cooked sweet potato has an off-flavour and a hard core.',
      ru: 'После холодильника варёный батат приобретает посторонний привкус и твёрдую серединку.',
    },
    sources: ['ucd'],
  },
]

export const placeIndex = (id: PlaceId): number => PLACES.findIndex((place) => place.id === id)
export const goodIndex = (id: string): number => GOODS.findIndex((good) => good.id === id)

/** For the rules: the place number of every kind. */
export const PLACE_OF: readonly number[] = GOODS.map((good) => placeIndex(good.place))

export const kindsOf = (place: number): number[] =>
  GOODS.map((_, kind) => kind).filter((kind) => PLACE_OF[kind] === place)
