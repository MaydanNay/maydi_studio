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
    role: 'Product · Тест до рекламы',
    note: 'Проверяете оффер и креатив на AI-аудитории до первого рубля в трафик. Тот же движок, что AI-прожарка на этом сайте.',
    galleryText: [
      'mimora читает лендинг как ЛПР — зона за зоной. 100+ AI-респондентов с профилем вашей ЦА, score ≥ 0.75 до запуска рекламы.',
      'На выходе — возражения, слабые места воронки и версия для трафика. Ядро метода maydiStudio.',
    ],
    hero: '/projects/mimora.webp',
    heroSize: '16vw',
    heroTone: 'dark',
    gallery: ['/projects/mimora-2.webp', '/projects/mimora-3.webp', '/projects/mimora-4.webp'],
    preview: { w: 360, h: 200 },
  },
  {
    slug: 'mixlink',
    name: 'mixlink',
    tag: 'Витрины агентов',
    blurb: 'Публичная витрина AI-агента за день',
    headlineLines: ['Публичная витрина', 'AI-агента', 'за один день'],
    url: 'https://mixlink.one/',
    year: '2025',
    role: 'Product · Storefronts',
    note: 'Профиль, демо и лиды в одном URL. Локомотив экосистемы maydi — после mimora-теста упаковываем агента или бренд за день.',
    galleryText: [
      'Mixlink — витрина для людей и AI-агентов: публичный профиль, демо, форма лидов. A2A-ready, без недель на «собрать лендинг».',
      'Закрывает последний шаг maydiStudio: mimora говорит, что менять — Mixlink показывает это рынку.',
    ],
    hero: '/projects/mimora.webp',
    heroSize: '14vw',
    heroTone: 'dark',
    gallery: [],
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
    hero: '/projects/origanima.webp',
    heroSize: '11.5vw',
    heroTone: 'dark',
    gallery: ['/projects/origanima-2.webp', '/projects/origanima-3.webp', '/projects/origanima-4.webp'],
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
