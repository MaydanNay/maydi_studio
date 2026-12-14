/** Marketing audience maps: CIS live + upcoming market blocs. */

import {
  CIS_COUNTRY_PINS,
  CIS_MAP_VIEWBOX,
  MENA_COUNTRY_PINS,
  MENA_MAP_VIEWBOX,
} from './audienceMapPaths'

/**
 * Рынки-блоки (не отдельные страны): внутри блока — страны.
 * Имена — стандарт adtech/agency: CIS / MENA / APAC / US+Europe / LATAM.
 */
export type MapRegionId = 'cis' | 'mena' | 'apac' | 'west' | 'latam'

export type MapRegion = {
  id: MapRegionId
  label: string
  short: string
  status: 'live' | 'soon'
  viewBox: string
  /** Display string, e.g. "1M+". */
  agentsLabel: string
  /** Короткая подпись блока. */
  hint?: string
  /** Текст превью для soon. */
  blurb?: string
}

export const MAP_REGIONS: MapRegion[] = [
  {
    id: 'cis',
    label: 'СНГ',
    short: 'CIS',
    status: 'live',
    viewBox: CIS_MAP_VIEWBOX,
    agentsLabel: 'панель',
  },
  {
    id: 'mena',
    label: 'MENA',
    short: 'MENA',
    status: 'live',
    viewBox: MENA_MAP_VIEWBOX,
    agentsLabel: 'панель',
    hint: 'Турция · GCC · e-com',
    blurb: 'Middle East & North Africa: Турция, GCC и крупные рынки агентств и e-com.',
  },
  {
    id: 'apac',
    label: 'APAC',
    short: 'APAC',
    status: 'soon',
    viewBox: '0 0 1000 620',
    agentsLabel: 'скоро',
    hint: 'Asia-Pacific',
    blurb: 'Asia-Pacific: East / South / Southeast Asia + Австралия и Новая Зеландия.',
  },
  {
    id: 'west',
    label: 'США и Европа',
    short: 'US · Europe',
    status: 'soon',
    viewBox: '0 0 1000 620',
    agentsLabel: 'скоро',
    hint: 'включая UK',
    blurb: 'США, Великобритания и ключевые рынки Европы для performance и агентств.',
  },
  {
    id: 'latam',
    label: 'LATAM',
    short: 'LATAM',
    status: 'soon',
    viewBox: '0 0 1000 620',
    agentsLabel: 'скоро',
    hint: 'Latin America',
    blurb: 'Latin America: крупнейшие рынки Южной и Центральной Америки + Мексика.',
  },
]

export type MapPlace = {
  id: string
  name: string
  regionId: MapRegionId
  countryCode: string
  x: number
  y: number
}

function pin(code: string) {
  const p = CIS_COUNTRY_PINS[code]
  return { x: p.x, y: p.y }
}

function menaPin(code: string) {
  const p = MENA_COUNTRY_PINS[code]
  return { x: p.x, y: p.y }
}

/**
 * СНГ (CIS) как market bloc: 9 полных членов + Украина (вышла) и Туркменистан (ассоциированный).
 * Грузия вне блока (визуально muted на карте). Так же пакуют агентства в регионе.
 */
export const CIS_PLACES: MapPlace[] = [
  { id: 'kz', name: 'Казахстан', regionId: 'cis', countryCode: 'kz', ...pin('kz') },
  { id: 'ru', name: 'Россия', regionId: 'cis', countryCode: 'ru', ...pin('ru') },
  { id: 'uz', name: 'Узбекистан', regionId: 'cis', countryCode: 'uz', ...pin('uz') },
  { id: 'ua', name: 'Украина', regionId: 'cis', countryCode: 'ua', ...pin('ua') },
  { id: 'by', name: 'Беларусь', regionId: 'cis', countryCode: 'by', ...pin('by') },
  { id: 'az', name: 'Азербайджан', regionId: 'cis', countryCode: 'az', ...pin('az') },
  { id: 'kg', name: 'Кыргызстан', regionId: 'cis', countryCode: 'kg', ...pin('kg') },
  { id: 'md', name: 'Молдова', regionId: 'cis', countryCode: 'md', ...pin('md') },
  { id: 'am', name: 'Армения', regionId: 'cis', countryCode: 'am', ...pin('am') },
  { id: 'tj', name: 'Таджикистан', regionId: 'cis', countryCode: 'tj', ...pin('tj') },
  { id: 'tm', name: 'Туркменистан', regionId: 'cis', countryCode: 'tm', ...pin('tm') },
]

/**
 * США + Европа (включая UK): ядро для агентств и performance.
 * Не весь ЕС — страны с плотным digital/e-com спросом.
 */
export const WEST_PLACES: MapPlace[] = [
  { id: 'us', name: 'США', regionId: 'west', countryCode: 'us', x: 0, y: 0 },
  { id: 'gb', name: 'Великобритания', regionId: 'west', countryCode: 'gb', x: 0, y: 0 },
  { id: 'de', name: 'Германия', regionId: 'west', countryCode: 'de', x: 0, y: 0 },
  { id: 'fr', name: 'Франция', regionId: 'west', countryCode: 'fr', x: 0, y: 0 },
  { id: 'pl', name: 'Польша', regionId: 'west', countryCode: 'pl', x: 0, y: 0 },
  { id: 'nl', name: 'Нидерланды', regionId: 'west', countryCode: 'nl', x: 0, y: 0 },
  { id: 'es', name: 'Испания', regionId: 'west', countryCode: 'es', x: 0, y: 0 },
  { id: 'it', name: 'Италия', regionId: 'west', countryCode: 'it', x: 0, y: 0 },
]

/** MENA: Турция входит в стандартный marketing MENA (LinkedIn / agency clusters). */
export const MENA_PLACES: MapPlace[] = [
  { id: 'tr', name: 'Турция', regionId: 'mena', countryCode: 'tr', ...menaPin('tr') },
  { id: 'ae', name: 'ОАЭ', regionId: 'mena', countryCode: 'ae', ...menaPin('ae') },
  { id: 'sa', name: 'Саудовская Аравия', regionId: 'mena', countryCode: 'sa', ...menaPin('sa') },
  { id: 'eg', name: 'Египет', regionId: 'mena', countryCode: 'eg', ...menaPin('eg') },
  { id: 'qa', name: 'Катар', regionId: 'mena', countryCode: 'qa', ...menaPin('qa') },
  { id: 'kw', name: 'Кувейт', regionId: 'mena', countryCode: 'kw', ...menaPin('kw') },
  { id: 'bh', name: 'Бахрейн', regionId: 'mena', countryCode: 'bh', ...menaPin('bh') },
  { id: 'om', name: 'Оман', regionId: 'mena', countryCode: 'om', ...menaPin('om') },
  { id: 'jo', name: 'Иордания', regionId: 'mena', countryCode: 'jo', ...menaPin('jo') },
  { id: 'ma', name: 'Марокко', regionId: 'mena', countryCode: 'ma', ...menaPin('ma') },
]

/** APAC: ядро East / South / Southeast Asia + ANZ. */
export const APAC_PLACES: MapPlace[] = [
  { id: 'sg', name: 'Сингапур', regionId: 'apac', countryCode: 'sg', x: 0, y: 0 },
  { id: 'au', name: 'Австралия', regionId: 'apac', countryCode: 'au', x: 0, y: 0 },
  { id: 'jp', name: 'Япония', regionId: 'apac', countryCode: 'jp', x: 0, y: 0 },
  { id: 'kr', name: 'Южная Корея', regionId: 'apac', countryCode: 'kr', x: 0, y: 0 },
  { id: 'in', name: 'Индия', regionId: 'apac', countryCode: 'in', x: 0, y: 0 },
  { id: 'id', name: 'Индонезия', regionId: 'apac', countryCode: 'id', x: 0, y: 0 },
  { id: 'ph', name: 'Филиппины', regionId: 'apac', countryCode: 'ph', x: 0, y: 0 },
  { id: 'th', name: 'Таиланд', regionId: 'apac', countryCode: 'th', x: 0, y: 0 },
  { id: 'vn', name: 'Вьетнам', regionId: 'apac', countryCode: 'vn', x: 0, y: 0 },
  { id: 'my', name: 'Малайзия', regionId: 'apac', countryCode: 'my', x: 0, y: 0 },
  { id: 'hk', name: 'Гонконг', regionId: 'apac', countryCode: 'hk', x: 0, y: 0 },
  { id: 'nz', name: 'Новая Зеландия', regionId: 'apac', countryCode: 'nz', x: 0, y: 0 },
]

/** LATAM: крупные рынки Latin America (Мексика — в LATAM для marketing). */
export const LATAM_PLACES: MapPlace[] = [
  { id: 'br', name: 'Бразилия', regionId: 'latam', countryCode: 'br', x: 0, y: 0 },
  { id: 'mx', name: 'Мексика', regionId: 'latam', countryCode: 'mx', x: 0, y: 0 },
  { id: 'ar', name: 'Аргентина', regionId: 'latam', countryCode: 'ar', x: 0, y: 0 },
  { id: 'co', name: 'Колумбия', regionId: 'latam', countryCode: 'co', x: 0, y: 0 },
  { id: 'cl', name: 'Чили', regionId: 'latam', countryCode: 'cl', x: 0, y: 0 },
  { id: 'pe', name: 'Перу', regionId: 'latam', countryCode: 'pe', x: 0, y: 0 },
]

export type MapPerson = {
  id: string
  name: string
  age: number
  placeId: string
  regionId: MapRegionId
  role: string
  segment: string
  quote: string
  initials: string
}

/** По одному агенту на страну СНГ. */
export const CIS_PEOPLE: MapPerson[] = [
  {
    id: 'cis-aigerim',
    name: 'Айгерим С.',
    age: 29,
    placeId: 'kz',
    regionId: 'cis',
    role: 'Performance-маркетолог',
    segment: 'Казахстан · e-com',
    quote: 'Цена без якоря — сразу скролл. Нужен понятный следующий шаг.',
    initials: 'АС',
  },
  {
    id: 'cis-dmitry',
    name: 'Дмитрий В.',
    age: 36,
    placeId: 'ru',
    regionId: 'cis',
    role: 'CMO',
    segment: 'Россия · SaaS B2B',
    quote: 'Без сегмента и цифр по окупаемости бюджет не защитить перед советом.',
    initials: 'ДВ',
  },
  {
    id: 'cis-zarina',
    name: 'Зарина М.',
    age: 32,
    placeId: 'uz',
    regionId: 'cis',
    role: 'Основатель e-com',
    segment: 'Узбекистан · retail',
    quote: 'Если доставка и оплата неясны в первом экране — заявку не оставляю.',
    initials: 'ЗМ',
  },
  {
    id: 'cis-oksana',
    name: 'Оксана Л.',
    age: 34,
    placeId: 'ua',
    regionId: 'cis',
    role: 'Head of Growth',
    segment: 'Украина · digital',
    quote: 'Смотрю, где человек спотыкается в оффере — там и падает конверсия.',
    initials: 'ОЛ',
  },
  {
    id: 'cis-sergey',
    name: 'Сергей Н.',
    age: 40,
    placeId: 'by',
    regionId: 'cis',
    role: 'Основатель SaaS',
    segment: 'Беларусь · B2B',
    quote: 'Длинные обещания без кейса — стоп. Нужен пилот с измеримым DoD.',
    initials: 'СН',
  },
  {
    id: 'cis-leyla',
    name: 'Лейла Г.',
    age: 28,
    placeId: 'az',
    regionId: 'cis',
    role: 'Media buyer',
    segment: 'Азербайджан · таргет',
    quote: 'Смотрю на оффер как на объявление: непонятно за 3 секунды — не кликаю.',
    initials: 'ЛГ',
  },
  {
    id: 'cis-aibek',
    name: 'Айбек Т.',
    age: 31,
    placeId: 'kg',
    regionId: 'cis',
    role: 'Владелец агентства',
    segment: 'Кыргызстан · performance',
    quote: 'Сначала ЦА и возражения, потом креатив. Иначе тест ничего не докажет.',
    initials: 'АТ',
  },
  {
    id: 'cis-irina',
    name: 'Ирина М.',
    age: 33,
    placeId: 'md',
    regionId: 'cis',
    role: 'Маркетолог',
    segment: 'Молдова · SMB',
    quote: 'Если не ясно, сколько стоит и что входит — форму не заполняю.',
    initials: 'ИМ',
  },
  {
    id: 'cis-ani',
    name: 'Ани К.',
    age: 30,
    placeId: 'am',
    regionId: 'cis',
    role: 'Agency lead',
    segment: 'Армения · performance',
    quote: 'Сначала креатив глазами ЦА, потом кабинет. Иначе сливаем тест.',
    initials: 'АК',
  },
  {
    id: 'cis-farrukh',
    name: 'Фаррух С.',
    age: 35,
    placeId: 'tj',
    regionId: 'cis',
    role: 'Владелец ритейла',
    segment: 'Таджикистан · trade',
    quote: 'Нужны цена, сроки и кто отвечает. Без этого — не доверяю.',
    initials: 'ФС',
  },
  {
    id: 'cis-merdan',
    name: 'Мердан А.',
    age: 29,
    placeId: 'tm',
    regionId: 'cis',
    role: 'Product manager',
    segment: 'Туркменистан · services',
    quote: 'Читаю лендинг как сценарий: где путаюсь — там уйдёт клиент.',
    initials: 'МА',
  },
]

/** По одному агенту на страну MENA. */
export const MENA_PEOPLE: MapPerson[] = [
  {
    id: 'mena-elif',
    name: 'Элиф К.',
    age: 31,
    placeId: 'tr',
    regionId: 'mena',
    role: 'Growth lead',
    segment: 'Турция · e-com',
    quote: 'Без ясной цены и доставки в первом экране — скролл. Тест креатива потом.',
    initials: 'ЭК',
  },
  {
    id: 'mena-omar',
    name: 'Омар Х.',
    age: 34,
    placeId: 'ae',
    regionId: 'mena',
    role: 'Agency founder',
    segment: 'ОАЭ · performance',
    quote: 'Сначала сегмент и возражения на арабском рынке, потом бюджет в Meta.',
    initials: 'ОХ',
  },
  {
    id: 'mena-noura',
    name: 'Нура А.',
    age: 29,
    placeId: 'sa',
    regionId: 'mena',
    role: 'Brand manager',
    segment: 'Саудовская Аравия · retail',
    quote: 'Если оффер не стыкуется с локальным контекстом — доверие падает сразу.',
    initials: 'НА',
  },
  {
    id: 'mena-youssef',
    name: 'Юсеф М.',
    age: 33,
    placeId: 'eg',
    regionId: 'mena',
    role: 'Media buyer',
    segment: 'Египет · таргет',
    quote: 'Смотрю, где человек путается в оффере — там и сливается клик.',
    initials: 'ЮМ',
  },
  {
    id: 'mena-sara',
    name: 'Сара А.',
    age: 27,
    placeId: 'qa',
    regionId: 'mena',
    role: 'Performance marketer',
    segment: 'Катар · digital',
    quote: 'Короткий оффер без кейса — стоп. Нужен понятный следующий шаг.',
    initials: 'СА',
  },
  {
    id: 'mena-fahad',
    name: 'Фахад Р.',
    age: 36,
    placeId: 'kw',
    regionId: 'mena',
    role: 'CMO',
    segment: 'Кувейт · services',
    quote: 'Без сегмента и цифр по окупаемости бюджет не защитить.',
    initials: 'ФР',
  },
  {
    id: 'mena-layla',
    name: 'Лейла С.',
    age: 30,
    placeId: 'bh',
    regionId: 'mena',
    role: 'Product marketer',
    segment: 'Бахрейн · SaaS',
    quote: 'Если ценность не ясна за 5 секунд — форму не заполняю.',
    initials: 'ЛС',
  },
  {
    id: 'mena-hassan',
    name: 'Хассан Б.',
    age: 38,
    placeId: 'om',
    regionId: 'mena',
    role: 'Владелец агентства',
    segment: 'Оман · agency',
    quote: 'Сначала ЦА и сомнения, потом креатив. Иначе тест ничего не докажет.',
    initials: 'ХБ',
  },
  {
    id: 'mena-rana',
    name: 'Рана Д.',
    age: 32,
    placeId: 'jo',
    regionId: 'mena',
    role: 'Head of Growth',
    segment: 'Иордания · e-com',
    quote: 'Цена без якоря и без доставки — сразу уход. Нужен ясный CTA.',
    initials: 'РД',
  },
  {
    id: 'mena-amine',
    name: 'Амин Т.',
    age: 35,
    placeId: 'ma',
    regionId: 'mena',
    role: 'Основатель e-com',
    segment: 'Марокко · retail',
    quote: 'Читаю лендинг как покупатель: где спотыкаюсь — там уйдёт клиент.',
    initials: 'АТ',
  },
]

export function placesForRegion(regionId: MapRegionId): MapPlace[] {
  if (regionId === 'cis') return CIS_PLACES
  if (regionId === 'mena') return MENA_PLACES
  if (regionId === 'apac') return APAC_PLACES
  if (regionId === 'west') return WEST_PLACES
  if (regionId === 'latam') return LATAM_PLACES
  return []
}

export function peopleForRegion(regionId: MapRegionId): MapPerson[] {
  if (regionId === 'cis') return CIS_PEOPLE
  if (regionId === 'mena') return MENA_PEOPLE
  return []
}

export function placeById(regionId: MapRegionId, placeId: string): MapPlace | undefined {
  return placesForRegion(regionId).find((p) => p.id === placeId)
}
