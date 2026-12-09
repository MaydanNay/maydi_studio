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
    note: 'Платформа synthetic audience intelligence: оффер и креатив через AI-аудиторию до трафика.',
    galleryText: [
      'mimora читает материал как клиент — зона за зоной. 100+ AI-респондентов под ЦА, score ≥ 0.75 до рекламы.',
      'На выходе — возражения, слабые места и версия для трафика. Ядро метода mimora.',
    ],
    hero: '/projects/mimora.webp',
    heroSize: '16vw',
    heroTone: 'dark',
    gallery: ['/projects/mimora-2.webp', '/projects/mimora-3.webp', '/projects/mimora-4.webp'],
    preview: { w: 360, h: 200 },
  },
]

/** @deprecated Prefer useProjects() — kept for static imports during migration */
export const projects = SEED_PROJECTS

export function getProjectFrom(list: Project[], slug: string) {
  return list.find((p) => p.slug === slug) ?? null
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
