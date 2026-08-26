import { SEED_PROJECTS, type Project } from './projects'

const STORAGE_KEY = 'maydi.projects.v1'

export function loadProjects(): Project[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return structuredClone(SEED_PROJECTS)
    const parsed = JSON.parse(raw) as Project[]
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return structuredClone(SEED_PROJECTS)
    }
    return parsed.map(normalizeProject)
  } catch {
    return structuredClone(SEED_PROJECTS)
  }
}

export function saveProjects(list: Project[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
}

export function resetProjects() {
  localStorage.removeItem(STORAGE_KEY)
  return structuredClone(SEED_PROJECTS)
}

function normalizeProject(p: Partial<Project>): Project {
  const lines = Array.isArray(p.headlineLines) ? p.headlineLines.filter(Boolean) : []
  const galleryText = Array.isArray(p.galleryText) ? p.galleryText : ['', '']
  return {
    slug: String(p.slug ?? ''),
    name: String(p.name ?? ''),
    tag: String(p.tag ?? ''),
    blurb: String(p.blurb ?? ''),
    headlineLines: lines.length ? lines : ['', '', ''],
    url: String(p.url ?? ''),
    year: String(p.year ?? ''),
    role: String(p.role ?? ''),
    note: String(p.note ?? ''),
    galleryText: [String(galleryText[0] ?? ''), String(galleryText[1] ?? '')],
    hero: String(p.hero ?? ''),
    heroSize: String(p.heroSize ?? '14vw'),
    heroTone: p.heroTone === 'light' ? 'light' : 'dark',
    overlay: p.overlay ? String(p.overlay) : undefined,
    gallery: Array.isArray(p.gallery) ? p.gallery.map(String) : [],
    preview: {
      w: Number(p.preview?.w) || 360,
      h: Number(p.preview?.h) || 220,
    },
  }
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result ?? ''))
    reader.onerror = () => reject(reader.error ?? new Error('Не удалось прочитать файл'))
    reader.readAsDataURL(file)
  })
}
