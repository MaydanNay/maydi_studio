/** Marketing map: Kazakhstan outline + synthetic audience pins. */

export const KZ_MAP_VIEWBOX = '0 0 1000 560'

/** Simplified Natural Earth outline, equirectangular projection. */
export const KZ_MAP_PATH =
  'M593.1,479.2L551.2,507.7L541.4,521.0L538.0,532.5L531.0,534.4L522.6,515.7L494.0,516.3L490.0,496.8L477.6,487.7L478.9,466.8L475.1,456.1L454.1,430.7L383.7,436.1L360.7,404.9L312.5,370.9L297.1,366.2L253.2,380.7L243.0,400.0L242.1,511.2L230.4,512.2L212.7,485.1L197.0,476.2L174.8,482.7L161.0,491.8L164.6,473.0L160.2,459.3L150.5,458.0L133.6,447.2L133.1,434.7L122.7,411.9L109.8,406.2L112.9,396.9L130.8,401.2L136.8,397.7L127.2,389.0L133.6,375.9L151.2,370.4L175.3,373.3L170.8,356.9L175.3,330.3L174.2,318.3L150.3,318.0L133.5,311.3L86.6,334.1L74.7,331.7L68.3,325.0L72.7,323.7L76.0,316.2L63.0,294.2L35.4,281.8L29.7,268.8L32.2,244.0L29.7,234.8L40.8,201.2L49.7,197.6L64.4,215.6L76.3,210.2L72.1,191.7L91.6,173.1L109.1,166.0L121.0,152.7L133.0,155.5L137.8,159.4L157.8,152.5L164.9,159.4L185.9,162.2L200.1,174.6L207.8,190.5L212.0,187.8L210.3,176.4L224.8,184.9L241.9,188.1L255.1,175.4L267.3,173.8L282.2,178.7L291.4,173.7L326.0,193.6L337.2,181.6L347.1,187.1L369.6,180.9L370.1,161.7L351.9,154.7L338.7,145.2L360.0,127.7L359.2,111.6L385.9,106.6L364.8,92.7L372.8,89.4L362.2,82.2L365.9,71.4L383.9,72.8L457.7,59.5L464.2,51.6L527.8,38.3L531.2,31.0L547.1,24.0L570.5,30.6L580.7,28.8L594.1,39.2L597.9,59.5L615.1,64.5L624.0,62.7L628.1,74.2L630.9,69.0L643.9,72.8L654.9,70.6L657.0,74.6L648.7,88.0L671.0,88.5L689.1,78.1L698.1,69.0L730.8,56.8L721.1,68.2L754.7,97.4L801.5,177.6L807.7,181.0L815.3,176.1L817.6,168.6L825.2,166.3L831.4,171.0L838.2,184.0L853.8,186.1L877.1,177.4L891.7,180.0L909.9,203.1L921.6,210.4L926.6,222.3L949.2,228.0L959.3,218.7L959.4,224.2L976.0,242.4L964.0,243.6L960.6,258.0L936.3,272.9L934.1,311.2L922.0,317.8L885.3,310.8L875.0,313.4L859.2,365.9L866.1,373.8L860.8,378.3L850.2,378.3L842.2,373.2L803.6,385.8L815.4,394.9L812.6,403.3L814.0,416.9L823.1,447.6L813.9,451.7L817.5,456.3L808.6,464.7L810.8,479.7L780.1,461.3L766.7,457.6L734.3,454.1L696.4,458.8L669.4,444.8L661.8,448.6L650.9,467.3L645.5,469.5L611.5,459.4L598.2,464.7L591.8,476.0L593.1,479.2Z'

export type MapCityId =
  | 'astana'
  | 'almaty'
  | 'shymkent'
  | 'karaganda'
  | 'aktobe'
  | 'atyrau'
  | 'pavlodar'
  | 'kostanay'

export type MapCity = {
  id: MapCityId
  name: string
  /** SVG coords in KZ_MAP_VIEWBOX */
  x: number
  y: number
  agents: number
}

export const MAP_CITIES: MapCity[] = [
  { id: 'astana', name: 'Астана', x: 604.8, y: 169.8, agents: 86 },
  { id: 'almaty', name: 'Алматы', x: 733.4, y: 444.9, agents: 142 },
  { id: 'shymkent', name: 'Шымкент', x: 561.4, y: 476.0, agents: 48 },
  { id: 'karaganda', name: 'Караганда', x: 643.4, y: 217.6, agents: 34 },
  { id: 'aktobe', name: 'Актобе', x: 271.0, y: 201.0, agents: 28 },
  { id: 'atyrau', name: 'Атырау', x: 148.2, y: 310.5, agents: 22 },
  { id: 'pavlodar', name: 'Павлодар', x: 733.4, y: 131.4, agents: 26 },
  { id: 'kostanay', name: 'Костанай', x: 421.8, y: 99.5, agents: 26 },
]

export type MapPerson = {
  id: string
  name: string
  age: number
  cityId: MapCityId
  role: string
  segment: string
  quote: string
  initials: string
}

export const MAP_PEOPLE: MapPerson[] = [
  {
    id: 'aigerim',
    name: 'Айгерим С.',
    age: 29,
    cityId: 'almaty',
    role: 'Performance-маркетолог',
    segment: 'E-commerce · бюджет 800k+',
    quote: 'Смотрю на оффер глазами покупателя: если цена без якоря — скроллю дальше.',
    initials: 'АС',
  },
  {
    id: 'nurlan',
    name: 'Нурлан К.',
    age: 34,
    cityId: 'astana',
    role: 'Основатель SaaS',
    segment: 'B2B · штат 12',
    quote: 'Нужна ясная выгода за 5 секунд. Длинные обещания без цифр — стоп-сигнал.',
    initials: 'НК',
  },
  {
    id: 'elena',
    name: 'Елена П.',
    age: 38,
    cityId: 'almaty',
    role: 'CMO агентства',
    segment: 'Leadgen · команда 20+',
    quote: 'Проверяю креативы до кабинета. Один слабый макет сжигает половину теста.',
    initials: 'ЕП',
  },
  {
    id: 'erlan',
    name: 'Ерлан Т.',
    age: 41,
    cityId: 'shymkent',
    role: 'Владелец ритейла',
    segment: 'Офлайн + доставка',
    quote: 'Если не вижу, для кого это и сколько стоит — не оставляю заявку.',
    initials: 'ЕТ',
  },
  {
    id: 'madina',
    name: 'Мадина А.',
    age: 27,
    cityId: 'karaganda',
    role: 'Product manager',
    segment: 'Fintech · mid-market',
    quote: 'Читаю лендинг как сценарий: где спотыкаюсь — там и отвалится пользователь.',
    initials: 'МА',
  },
  {
    id: 'timur',
    name: 'Тимур Б.',
    age: 31,
    cityId: 'aktobe',
    role: 'Media buyer',
    segment: 'Таргет · 2M+/мес',
    quote: 'Сначала сегмент и возражения, потом бюджет. Иначе оптимизировать нечего.',
    initials: 'ТБ',
  },
]

export const MAP_TOTAL_AGENTS = MAP_CITIES.reduce((sum, c) => sum + c.agents, 0)
