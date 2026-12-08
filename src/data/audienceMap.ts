/** Marketing audience maps: CIS countries + upcoming regions. */

import { CIS_MAP_VIEWBOX } from './audienceMapPaths'

export type MapRegionId = 'cis' | 'us' | 'eu' | 'uk'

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
    id: 'cis',
    label: 'СНГ',
    short: 'CIS',
    status: 'live',
    viewBox: CIS_MAP_VIEWBOX,
    agentCount: 1024,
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

export type MapPlace = {
  id: string
  name: string
  regionId: MapRegionId
  /** Key in CIS_COUNTRY_PATHS. */
  countryCode: string
  x: number
  y: number
  agents: number
}

/** Все страны СНГ (+ Туркменистан как ассоциированный). Координаты — CIS_MAP_VIEWBOX. */
export const CIS_PLACES: MapPlace[] = [
  { id: 'kz', name: 'Казахстан', regionId: 'cis', countryCode: 'kz', x: 720, y: 300, agents: 276 },
  { id: 'ru', name: 'Россия', regionId: 'cis', countryCode: 'ru', x: 280, y: 90, agents: 220 },
  { id: 'uz', name: 'Узбекистан', regionId: 'cis', countryCode: 'uz', x: 640, y: 455, agents: 110 },
  { id: 'ua', name: 'Украина', regionId: 'cis', countryCode: 'ua', x: 90, y: 210, agents: 94 },
  { id: 'by', name: 'Беларусь', regionId: 'cis', countryCode: 'by', x: 55, y: 130, agents: 72 },
  { id: 'az', name: 'Азербайджан', regionId: 'cis', countryCode: 'az', x: 370, y: 455, agents: 64 },
  { id: 'kg', name: 'Кыргызстан', regionId: 'cis', countryCode: 'kg', x: 780, y: 410, agents: 48 },
  { id: 'md', name: 'Молдова', regionId: 'cis', countryCode: 'md', x: 47, y: 290, agents: 44 },
  { id: 'am', name: 'Армения', regionId: 'cis', countryCode: 'am', x: 295, y: 470, agents: 36 },
  { id: 'tj', name: 'Таджикистан', regionId: 'cis', countryCode: 'tj', x: 680, y: 510, agents: 32 },
  { id: 'tm', name: 'Туркменистан', regionId: 'cis', countryCode: 'tm', x: 520, y: 505, agents: 28 },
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

export function placesForRegion(regionId: MapRegionId): MapPlace[] {
  if (regionId === 'cis') return CIS_PLACES
  return []
}

export function peopleForRegion(regionId: MapRegionId): MapPerson[] {
  if (regionId === 'cis') return CIS_PEOPLE
  return []
}

export function placeById(regionId: MapRegionId, placeId: string): MapPlace | undefined {
  return placesForRegion(regionId).find((p) => p.id === placeId)
}
