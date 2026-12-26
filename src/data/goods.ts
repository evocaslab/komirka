/**
 * What is kept where, and why. Every fact names its source; `docs/FACTS.md` is written from this file.
 * Where good sources disagree (cucumber, pepper, aubergine, citrus, bread, mushrooms) the food is left out.
 */

export type Lang = 'uk' | 'en'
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
    name: { uk: 'Стіл', en: 'Counter' },
    to: { uk: 'на стіл', en: 'on the counter' },
    why: {
      uk: 'Кімнатне тепло, але не пряме сонце. У холоді ці продукти втрачають смак або не дозрівають.',
      en: 'Room warmth, but not direct sun. The cold spoils their taste or stops them ripening.',
    },
    sources: ['ucd'],
  },
  {
    id: 'cupboard',
    name: { uk: 'Шафа', en: 'Pantry' },
    to: { uk: 'у шафу', en: 'in the pantry' },
    why: {
      uk: 'Прохолодна шафа, подалі від плити. Усе щільно закрите.',
      en: 'A cool cupboard away from the cooker. Everything tightly closed.',
    },
    sources: ['ndsu', 'ohio'],
  },
  {
    id: 'cold',
    name: { uk: 'Холод', en: 'Fridge' },
    to: { uk: 'у холодильник', en: 'in the fridge' },
    why: {
      uk: 'Полиця холодильника, ближче до задньої стінки: там найхолодніше.',
      en: 'A fridge shelf, towards the back: it is coldest there.',
    },
    sources: ['msuFridge'],
  },
  {
    id: 'fruit',
    name: { uk: 'Фрукти', en: 'Fruit' },
    to: { uk: 'у шухляду для фруктів', en: 'in the fruit drawer' },
    why: {
      uk: 'Окрема шухляда холодильника. Фрукти виділяють етилен, газ, від якого овочі псуються швидше.',
      en: 'Its own drawer in the fridge. Fruit gives off ethylene, a gas that makes vegetables spoil sooner.',
    },
    sources: ['ucd', 'iowa'],
  },
  {
    id: 'veg',
    name: { uk: 'Овочі', en: 'Veg' },
    to: { uk: 'у шухляду для овочів', en: 'in the vegetable drawer' },
    why: {
      uk: 'Друга шухляда холодильника, волога: тут не в’яне те, що швидко втрачає воду.',
      en: 'The other fridge drawer, a humid one: things that lose water quickly do not wilt here.',
    },
    sources: ['iowa', 'ucd'],
  },
  {
    id: 'airy',
    name: { uk: 'Сухо', en: 'Dry' },
    to: { uk: 'у сухе місце', en: 'in a dry, airy spot' },
    why: {
      uk: 'Сухе місце, де ходить повітря, без холодильника. Не разом із картоплею: вона любить вологіше.',
      en: 'A dry spot with moving air, not the fridge. Not with potatoes: those like it damper.',
    },
    sources: ['purdue', 'ksu', 'iowa'],
  },
  {
    id: 'dark',
    name: { uk: 'Темно', en: 'Dark' },
    to: { uk: 'у темне прохолодне місце', en: 'in a cool, dark spot' },
    why: {
      uk: 'Прохолодно й зовсім без світла, але не в холодильнику.',
      en: 'Cool and with no light at all, but not in the fridge.',
    },
    sources: ['sdsu', 'msu', 'iowa'],
  },
]

export const GOODS: readonly Good[] = [
  {
    id: 'tomato',
    place: 'counter',
    name: { uk: 'Помідор', en: 'Tomato' },
    fact: {
      uk: 'У холодильнику помідор втрачає смак, а рожевий так і не почервоніє.',
      en: 'In the fridge a tomato loses its flavour, and a pink one never turns red.',
    },
    sources: ['ucd'],
  },
  {
    id: 'banana',
    place: 'counter',
    name: { uk: 'Банан', en: 'Banana' },
    fact: {
      uk: 'На холоді шкірка чорніє, а солодким банан не стає.',
      en: 'In the cold the skin goes black and the banana does not get sweet.',
    },
    sources: ['ucd'],
  },
  {
    id: 'watermelon',
    place: 'counter',
    name: { uk: 'Кавун', en: 'Watermelon' },
    fact: {
      uk: 'Якщо цілий кавун лежить у холодильнику довше трьох днів, він втрачає смак і колір. Розрізаний одразу ставте в холод.',
      en: 'A whole one loses flavour and colour after three days in the fridge. Once cut, it goes in the cold at once.',
    },
    sources: ['ucd'],
  },
  {
    id: 'melon',
    place: 'counter',
    name: { uk: 'Диня', en: 'Melon' },
    fact: {
      uk: 'Ціла диня лежить на столі, а розрізану ставте в холодильник.',
      en: 'A whole melon stays on the counter. A cut one belongs in the fridge.',
    },
    sources: ['ksu'],
  },
  {
    id: 'basil',
    place: 'counter',
    name: { uk: 'Базилік', en: 'Basil' },
    fact: {
      uk: 'Базилік стоїть на столі у склянці з водою, як букет.',
      en: 'Basil stands on the counter in a glass of water, like a bunch of flowers.',
    },
    sources: ['ksu'],
  },
  {
    id: 'honey',
    place: 'cupboard',
    name: { uk: 'Мед', en: 'Honey' },
    fact: {
      uk: 'У холодильнику мед швидше зацукрюється. Зацукрений мед гріють: відкриту баночку ставлять у гарячу воду.',
      en: 'The fridge makes honey crystallise. If it already has, warm the opened jar in hot water.',
    },
    sources: ['penn', 'ndsu'],
  },
  {
    id: 'flour',
    place: 'cupboard',
    name: { uk: 'Борошно', en: 'Flour' },
    fact: {
      uk: 'Відкрите біле борошно в закритій банці зберігається 6–8 місяців. Цільнозернове краще тримати в холодильнику.',
      en: 'Opened white flour keeps 6–8 months in a closed jar. Wholegrain flour is better in the fridge.',
    },
    sources: ['ndsu', 'penn'],
  },
  {
    id: 'rice',
    place: 'cupboard',
    name: { uk: 'Рис', en: 'Rice' },
    fact: {
      uk: 'Білий рис у щільно закритій банці зберігається до двох років.',
      en: 'White rice in a tightly closed jar keeps for up to two years.',
    },
    sources: ['ohio'],
  },
  {
    id: 'oil',
    place: 'cupboard',
    name: { uk: 'Олія', en: 'Cooking oil' },
    fact: {
      uk: 'Олії не потрібен холодильник, але потрібні темрява, прохолода й закрита кришка.',
      en: 'Oil does not need the fridge, but it does need the dark, a cool spot and a closed cap.',
    },
    sources: ['ndsu'],
  },
  {
    id: 'sugar',
    place: 'cupboard',
    name: { uk: 'Цукор', en: 'Sugar' },
    fact: {
      uk: 'Цукор у щільно закритій банці може зберігатися скільки завгодно.',
      en: 'Sugar in an airtight jar lasts indefinitely.',
    },
    sources: ['ohio'],
  },
  {
    id: 'milk',
    place: 'cold',
    name: { uk: 'Молоко', en: 'Milk' },
    fact: {
      uk: 'Молоко ставте на нижню полицю вглиб: там найхолодніше.',
      en: 'Milk goes at the back of a lower shelf: that is the coldest spot.',
    },
    sources: ['msuFridge'],
  },
  {
    id: 'eggs',
    place: 'cold',
    name: { uk: 'Яйця', en: 'Eggs' },
    fact: {
      uk: 'Яйця довше свіжі у своїй коробці, на нижній полиці.',
      en: 'Eggs stay fresh longer in their carton, on a lower shelf.',
    },
    sources: ['msuFridge'],
  },
  {
    id: 'butter',
    place: 'cold',
    name: { uk: 'Масло', en: 'Butter' },
    fact: {
      uk: 'Щільно загорнуте масло лежить у холодильнику один-два місяці.',
      en: 'Tightly wrapped butter keeps one to two months in the fridge.',
    },
    sources: ['ndsu'],
  },
  {
    id: 'cheese',
    place: 'cold',
    name: { uk: 'Сир', en: 'Cheese' },
    fact: {
      uk: 'Сир тримають на середній полиці, ближче до задньої стінки.',
      en: 'Cheese goes on a middle shelf, towards the back.',
    },
    sources: ['msuFridge'],
  },
  {
    id: 'apple',
    place: 'fruit',
    name: { uk: 'Яблуко', en: 'Apple' },
    fact: {
      uk: 'Яблука на цей тиждень можна лишити на столі, на довше кладіть у холод. І подалі від овочів.',
      en: 'Apples for this week can stay out; for longer, chill them. And keep them away from vegetables.',
    },
    sources: ['ksu', 'purdue'],
  },
  {
    id: 'grape',
    place: 'fruit',
    name: { uk: 'Виноград', en: 'Grapes' },
    fact: {
      uk: 'Виноград кладуть у холодильник, а миють перед самою їжею.',
      en: 'Grapes go into the fridge and are washed just before eating.',
    },
    sources: ['ksu'],
  },
  {
    id: 'cherry',
    place: 'fruit',
    name: { uk: 'Вишня', en: 'Cherry' },
    fact: {
      uk: 'У холодильнику вишні лежать два-три дні, а в морозильнику від восьми місяців до року.',
      en: 'Cherries keep two or three days in the fridge, and eight months to a year in the freezer.',
    },
    sources: ['ndsu'],
  },
  {
    id: 'strawberry',
    place: 'fruit',
    name: { uk: 'Полуниця', en: 'Strawberry' },
    fact: {
      uk: 'Ягоди лежать у холоді два-три дні. Мийте їх перед самою їжею.',
      en: 'Berries keep two or three days in the cold. Wash them just before eating.',
    },
    sources: ['ndsu', 'ksu'],
  },
  {
    id: 'apricot',
    place: 'fruit',
    name: { uk: 'Абрикос', en: 'Apricot' },
    fact: {
      uk: 'Абрикоси лежать у холодильнику від двох до п’яти днів.',
      en: 'Apricots keep two to five days in the fridge.',
    },
    sources: ['ndsu', 'ksu'],
  },
  {
    id: 'carrot',
    place: 'veg',
    name: { uk: 'Морква', en: 'Carrot' },
    fact: {
      uk: 'У холодильнику морква лежить два-три тижні. Тримайте її окремо від яблук: вона чутлива до етилену.',
      en: 'Carrots keep two to three weeks in the fridge. Keep them apart from apples: they are sensitive to ethylene.',
    },
    sources: ['ndsu', 'sdsu'],
  },
  {
    id: 'beet',
    place: 'veg',
    name: { uk: 'Буряк', en: 'Beetroot' },
    fact: {
      uk: 'У холодильнику буряк лежить один-два тижні, а поза ним лише день.',
      en: 'Beetroot keeps one to two weeks in the fridge, but only a day outside it.',
    },
    sources: ['ndsu'],
  },
  {
    id: 'cabbage',
    place: 'veg',
    name: { uk: 'Капуста', en: 'Cabbage' },
    fact: {
      uk: 'Капуста лежить у шухляді один-два тижні. Загорніть її, щоб не сохла.',
      en: 'Cabbage keeps one to two weeks in the drawer. Wrap it so that it does not dry out.',
    },
    sources: ['ndsu'],
  },
  {
    id: 'broccoli',
    place: 'veg',
    name: { uk: 'Броколі', en: 'Broccoli' },
    fact: {
      uk: 'Броколі лежить у холоді три-п’ять днів. Вона чутлива до етилену, тож тримайте її окремо від фруктів.',
      en: 'Broccoli keeps three to five days in the cold. It is sensitive to ethylene, so keep it apart from fruit.',
    },
    sources: ['ndsu', 'sdsu'],
  },
  {
    id: 'corn',
    place: 'veg',
    name: { uk: 'Кукурудза', en: 'Sweetcorn' },
    fact: {
      uk: 'Качани тримайте в листі й вологими, а з’їжте за день-два.',
      en: 'Keep cobs in their husks and moist, and eat them within a day or two.',
    },
    sources: ['ndsu'],
  },
  {
    id: 'onion',
    place: 'airy',
    name: { uk: 'Цибуля', en: 'Onion' },
    fact: {
      uk: 'Цибулі треба сухе повітря, а картоплі вологе. Тому тримайте їх окремо.',
      en: 'Onions want dry air and potatoes damp air. So they do better apart.',
    },
    sources: ['purdue'],
  },
  {
    id: 'garlic',
    place: 'airy',
    name: { uk: 'Часник', en: 'Garlic' },
    fact: {
      uk: 'Часник, як і цибуля, любить сухе місце, де ходить повітря.',
      en: 'Garlic, like onion, wants a dry place with moving air.',
    },
    sources: ['purdue', 'ksu'],
  },
  {
    id: 'pumpkin',
    place: 'airy',
    name: { uk: 'Гарбуз', en: 'Pumpkin' },
    fact: {
      uk: 'Цілий гарбуз лежить два-три місяці в сухому місці за 10–13 °C.',
      en: 'A whole pumpkin keeps two to three months in a dry place at 10–13 °C.',
    },
    sources: ['purdue'],
  },
  {
    id: 'potato',
    place: 'dark',
    name: { uk: 'Картопля', en: 'Potato' },
    fact: {
      uk: 'На світлі картопля зеленіє. Тримайте її в повній темряві.',
      en: 'Light turns potatoes green. Keep them in complete darkness.',
    },
    sources: ['sdsu'],
  },
  {
    id: 'sweetpotato',
    place: 'dark',
    name: { uk: 'Батат', en: 'Sweet potato' },
    fact: {
      uk: 'Після холодильника варений батат має сторонній присмак і тверду серединку.',
      en: 'After the fridge a cooked sweet potato has an off-flavour and a hard core.',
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
