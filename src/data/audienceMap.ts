/** Marketing audience maps: regions, cities, synthetic people. */

import { CIS_MAP_VIEWBOX, KZ_MAP_VIEWBOX } from './audienceMapPaths'

export type MapRegionId = 'kz' | 'cis' | 'us' | 'eu' | 'uk'

export type MapRegion = {
  id: MapRegionId
  label: string
  short: string
  status: 'live' | 'soon'
  viewBox: string
  agentCount: number
}

export const MAP_REGIONS: MapRegion[] = [
  {
    id: 'kz',
    label: 'Казахстан',
    short: 'KZ',
    status: 'live',
    viewBox: KZ_MAP_VIEWBOX,
    agentCount: 412,
  },
  {
    id: 'cis',
    label: 'СНГ',
    short: 'CIS',
    status: 'live',
    viewBox: CIS_MAP_VIEWBOX,
    agentCount: 980,
  },
  {
    id: 'us',
    label: 'США',
    short: 'US',
    status: 'soon',
    viewBox: '0 0 1000 620',
    agentCount: 0,
  },
  {
    id: 'eu',
    label: 'Европа',
    short: 'EU',
    status: 'soon',
    viewBox: '0 0 1000 620',
    agentCount: 0,
  },
  {
    id: 'uk',
    label: 'UK',
    short: 'UK',
    status: 'soon',
    viewBox: '0 0 1000 620',
    agentCount: 0,
  },
]

export type MapCity = {
  id: string
  name: string
  regionId: MapRegionId
  /** Country code for CIS fill highlight (optional). */
  country?: string
  x: number
  y: number
  agents: number
}

/** Kazakhstan cities — coords in KZ_MAP_VIEWBOX. */
export const KZ_CITIES: MapCity[] = [
  { id: 'astana', name: 'Астана', regionId: 'kz', country: 'kz', x: 604.8, y: 169.8, agents: 86 },
  { id: 'almaty', name: 'Алматы', regionId: 'kz', country: 'kz', x: 733.4, y: 444.9, agents: 142 },
  { id: 'shymkent', name: 'Шымкент', regionId: 'kz', country: 'kz', x: 561.4, y: 476.0, agents: 48 },
  { id: 'karaganda', name: 'Караганда', regionId: 'kz', country: 'kz', x: 643.4, y: 217.6, agents: 34 },
  { id: 'aktobe', name: 'Актобе', regionId: 'kz', country: 'kz', x: 271.0, y: 201.0, agents: 28 },
  { id: 'atyrau', name: 'Атырау', regionId: 'kz', country: 'kz', x: 148.2, y: 310.5, agents: 22 },
  { id: 'pavlodar', name: 'Павлодар', regionId: 'kz', country: 'kz', x: 733.4, y: 131.4, agents: 26 },
  { id: 'kostanay', name: 'Костанай', regionId: 'kz', country: 'kz', x: 421.8, y: 99.5, agents: 26 },
]

/** СНГ hubs — coords in CIS_MAP_VIEWBOX. */
export const CIS_CITIES: MapCity[] = [
  { id: 'cis-almaty', name: 'Алматы', regionId: 'cis', country: 'kz', x: 801.0, y: 388.1, agents: 142 },
  { id: 'cis-astana', name: 'Астана', regionId: 'cis', country: 'kz', x: 714.7, y: 182.0, agents: 86 },
  { id: 'cis-tashkent', name: 'Ташкент', regionId: 'cis', country: 'uz', x: 680.1, y: 438.5, agents: 110 },
  { id: 'cis-bishkek', name: 'Бишкек', regionId: 'cis', country: 'kg', x: 764.0, y: 397.7, agents: 48 },
  { id: 'cis-baku', name: 'Баку', regionId: 'cis', country: 'az', x: 376.5, y: 461.6, agents: 64 },
  { id: 'cis-moscow', name: 'Москва', regionId: 'cis', country: 'ru', x: 184.5, y: 63.2, agents: 220 },
  { id: 'cis-minsk', name: 'Минск', regionId: 'cis', country: 'by', x: 26.8, y: 111.4, agents: 72 },
  { id: 'cis-yerevan', name: 'Ереван', regionId: 'cis', country: 'am', x: 292.5, y: 467.6, agents: 36 },
  { id: 'cis-dushanbe', name: 'Душанбе', regionId: 'cis', country: 'tj', x: 672.7, y: 509.6, agents: 32 },
  { id: 'cis-ashgabat', name: 'Ашхабад', regionId: 'cis', country: 'tm', x: 509.9, y: 525.2, agents: 28 },
  { id: 'cis-shymkent', name: 'Шымкент', regionId: 'cis', country: 'kz', x: 685.6, y: 411.5, agents: 48 },
  { id: 'cis-kyiv', name: 'Киев', regionId: 'cis', country: 'ua', x: 73.2, y: 201.0, agents: 94 },
]

export type MapPerson = {
  id: string
  name: string
  age: number
  cityId: string
  regionId: MapRegionId
  role: string
  segment: string
  quote: string
  initials: string
}

export const KZ_PEOPLE: MapPerson[] = [
  {
    id: 'aigerim',
    name: 'Айгерим С.',
    age: 29,
    cityId: 'almaty',
    regionId: 'kz',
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
    regionId: 'kz',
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
    regionId: 'kz',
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
    regionId: 'kz',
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
    regionId: 'kz',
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
    regionId: 'kz',
    role: 'Media buyer',
    segment: 'Таргет · 2M+/мес',
    quote: 'Сначала сегмент и возражения, потом бюджет. Иначе оптимизировать нечего.',
    initials: 'ТБ',
  },
]

export const CIS_PEOPLE: MapPerson[] = [
  {
    id: 'cis-aigerim',
    name: 'Айгерим С.',
    age: 29,
    cityId: 'cis-almaty',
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
    cityId: 'cis-moscow',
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
    cityId: 'cis-tashkent',
    regionId: 'cis',
    role: 'Основатель e-com',
    segment: 'Узбекистан · retail',
    quote: 'Если доставка и оплата неясны в первом экране — заявку не оставляю.',
    initials: 'ЗМ',
  },
  {
    id: 'cis-ani',
    name: 'Ани К.',
    age: 30,
    cityId: 'cis-yerevan',
    regionId: 'cis',
    role: 'Agency lead',
    segment: 'Армения · performance',
    quote: 'Сначала креатив глазами ЦА, потом кабинет. Иначе сливаем тест.',
    initials: 'АК',
  },
  {
    id: 'cis-sergey',
    name: 'Сергей Н.',
    age: 40,
    cityId: 'cis-minsk',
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
    cityId: 'cis-baku',
    regionId: 'cis',
    role: 'Media buyer',
    segment: 'Азербайджан · таргет',
    quote: 'Смотрю на оффер как на объявление: непонятно за 3 секунды — не кликаю.',
    initials: 'ЛГ',
  },
]

export function citiesForRegion(regionId: MapRegionId): MapCity[] {
  if (regionId === 'kz') return KZ_CITIES
  if (regionId === 'cis') return CIS_CITIES
  return []
}

export function peopleForRegion(regionId: MapRegionId): MapPerson[] {
  if (regionId === 'kz') return KZ_PEOPLE
  if (regionId === 'cis') return CIS_PEOPLE
  return []
}

export function cityById(regionId: MapRegionId, cityId: string): MapCity | undefined {
  return citiesForRegion(regionId).find((c) => c.id === cityId)
}
