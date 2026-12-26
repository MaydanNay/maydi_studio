import { lazy, type ComponentType } from 'react'
import { isLegalPath } from '../legal/pages'
import type { LeadContext } from '../lib/leads'

export type V2PageType = ComponentType<{ path: string; onBookCall: (ctx?: LeadContext) => void }>
type Kind = 'v2' | 'legal' | 'landing' | 'partners' | 'why'

/** Страницы нового дизайна: главная, тарифы, лендинги «Для кого», партнёрам, «Почему это работает» и юридические. Код каждой группы лежит отдельным файлом. */
function kindOf(path: string): Kind | null {
  if (path === '/' || path === '/pricing') return 'v2'
  if (path === '/creatives' || path === '/roast' || path === '/custdev') return 'landing'
  if (path === '/partners') return 'partners'
  if (path === '/why-it-works') return 'why'
  return isLegalPath(path) ? 'legal' : null
}

export function isV2Path(path: string) {
  return kindOf(path) !== null
}

const loaders: Record<Kind, () => Promise<V2PageType>> = {
  v2: () => import('./V2Page').then((m) => m.V2Page),
  legal: () => import('./LegalPage').then((m) => m.LegalPage),
  landing: () => import('./V2Landing').then((m) => m.V2Landing),
  partners: () => import('./V2Partners').then((m) => m.V2Partners),
  why: () => import('./V2WhyItWorks').then((m) => m.V2WhyItWorks),
}

const lazyPages: Record<Kind, V2PageType> = {
  v2: lazy(() => loaders.v2().then((page) => ({ default: page }))),
  legal: lazy(() => loaders.legal().then((page) => ({ default: page }))),
  landing: lazy(() => loaders.landing().then((page) => ({ default: page }))),
  partners: lazy(() => loaders.partners().then((page) => ({ default: page }))),
  why: lazy(() => loaders.why().then((page) => ({ default: page }))),
}

const ready: Partial<Record<Kind, V2PageType>> = {}

/** Сервер и первая загрузка подставляют страницу до рендера, чтобы гидратация совпала. */
export function setV2Page(kind: Kind, page: V2PageType) {
  ready[kind] = page
}

export async function preloadV2Page(path: string) {
  const kind = kindOf(path)
  if (kind) setV2Page(kind, await loaders[kind]())
}

export function getV2Page(path: string): V2PageType {
  const kind = kindOf(path) ?? 'v2'
  return ready[kind] ?? lazyPages[kind]
}
