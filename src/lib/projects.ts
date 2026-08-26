import origanimaOverlay from '../assets/origanima.png'

export type Project = {
  slug: string
  name: string
  tag: string
  blurb: string
  headlineLines: string[]
  url: string
  year: string
  role: string
  note: string
  galleryText: [string, string]
  hero: string
  heroSize: string
  heroTone?: 'dark' | 'light'
  overlay?: string
  gallery: string[]
  preview: { w: number; h: number }
}

/** How many projects show on the home page teaser */
export const HOME_PROJECTS_COUNT = 3

export const SEED_PROJECTS: Project[] = [
  {
    slug: 'mimora',
    name: 'mimora',
    tag: 'AI-симуляция',
    blurb: 'Симулируй реальность до того как она случится',
    headlineLines: ['Симулируй реальность', 'до того как', 'она случится'],
    url: 'https://mimora.io/',
    year: '2025',
    role: 'Product · AI-симуляция',
    note: 'Прогони решение через AI-население до запуска. Узнай реакцию, возражения и получи версию, которая сработает - без живого трафика и недель A/B.',
    galleryText: [
      'mimora читает лендинг как ЛПР — зона за зоной. Более 100 AI-респондентов с профилем вашей ЦА: не опросы и не guesswork, а симуляция поведения до запуска трафика.',
      'На выходе — возражения, слабые места воронки и версия, которую имеет смысл вести в рекламу. Это ядро метода maydiStudio: тот же движок питает AI-прожарку и разборы клиентских проектов.',
    ],
    hero: '/projects/mimora.png',
    heroSize: '16vw',
    heroTone: 'dark',
    gallery: ['/projects/mimora-2.jpg', '/projects/mimora-3.jpg', '/projects/mimora-4.jpg'],
    preview: { w: 360, h: 200 },
  },
  {
    slug: 'origanima',
    name: 'origanima',
    tag: 'AI-конвейеры',
    blurb: 'Десятки готовых AI-шаблонов для бизнеса',
    headlineLines: ['Десятки готовых', 'AI-шаблонов', 'для бизнеса'],
    url: 'https://origanima.com/',
    year: '2026',
    role: 'Product · AI-конвейеры',
    note: 'Примерка, видео, карточки маркетплейсов, постеры. Собери конвейер из нод один раз - бренд-кит закреплён, дальше только Run.',
    galleryText: [
      'origanima — платформа AI-конвейеров: примерка, видео, карточки маркетплейсов, постеры. Десятки шаблонов из нод — бренд-кит закрепляется один раз, дальше только Run.',
      'Закрывает слой контент-продакшна в экосистеме maydiStudio. mimora показывает, что менять в оффере — origanima помогает быстро упаковать это в визуал.',
    ],
    hero: '/projects/origanima.jpg',
    heroSize: '11.5vw',
    heroTone: 'dark',
    overlay: origanimaOverlay,
    gallery: ['/projects/origanima-2.png', '/projects/origanima-3.png', '/projects/origanima-4.png'],
    preview: { w: 210, h: 268 },
  },
  {
    slug: 'eichholtz',
    name: 'Eichholtz',
    tag: 'E-commerce',
    blurb: 'Премиальная мебель из Нидерландов',
    headlineLines: ['Премиальная мебель', 'из Нидерландов', 'для Казахстана'],
    url: 'https://eichholtz.kz/',
    year: '2026',
    role: 'Development · E-commerce',
    note: 'Официальный интернет-магазин бренда Eichholtz в Казахстане. Каталог дизайнерской мебели, света и аксессуаров премиум-класса.',
    galleryText: [
      'Eichholtz — официальная цифровая витрина премиального бренда в Казахстане. Каталог коллекций, детальные карточки, editorial-подача под высокий чек.',
      'Клиентский кейс maydiStudio рядом с собственными AI-продуктами: показываем, что делаем и продукт, и коммерческие воронки под ключ.',
    ],
    hero: '/projects/eichholtz.jpg',
    heroSize: '14vw',
    heroTone: 'dark',
    gallery: [],
    preview: { w: 360, h: 262 },
  },
]

/** @deprecated Prefer useProjects() — kept for static imports during migration */
export const projects = SEED_PROJECTS

export function getProjectFrom(list: Project[], slug: string) {
  return list.find((p) => p.slug === slug) ?? null
}

export function getNextProjectFrom(list: Project[], slug: string) {
  const i = list.findIndex((p) => p.slug === slug)
  if (i < 0 || list.length === 0) return list[0] ?? null
  return list[(i + 1) % list.length]
}

export function getHomeProjects(list: Project[]) {
  return list.slice(0, HOME_PROJECTS_COUNT)
}

export function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9а-яё]+/gi, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-+/g, '-')
}

export function emptyProject(): Project {
  return {
    slug: '',
    name: '',
    tag: '',
    blurb: '',
    headlineLines: ['', '', ''],
    url: '',
    year: String(new Date().getFullYear()),
    role: '',
    note: '',
    galleryText: ['', ''],
    hero: '',
    heroSize: '14vw',
    heroTone: 'dark',
    gallery: [],
    preview: { w: 360, h: 220 },
  }
}
