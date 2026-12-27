import { lazy, type ComponentType } from 'react'
import { isLegalPath } from '../legal/pages'
import type { LeadContext } from '../lib/leads'
import { MATERIALS_PATH, OBJECTIONS_PATH, PARTNERS_LIST_PATH, partnerIdOf } from '../lib/partnerPaths'

export type V2PageType = ComponentType<{ path: string; onBookCall: (ctx?: LeadContext) => void }>
type Kind = 'v2' | 'legal' | 'landing' | 'partners' | 'partnerPages' | 'why' | 'manifesto' | 'whitepaper'

/** Страницы нового дизайна: главная, тарифы, лендинги «Для кого», партнёрам, «Почему это работает», манифест, whitepaper и юридические. Код каждой группы лежит отдельным файлом. */
function kindOf(path: string): Kind | null {
  if (path === '/' || path === '/pricing') return 'v2'
  if (path === '/creatives' || path === '/roast' || path === '/custdev' || path === '/objections') return 'landing'
  if (path === '/partners') return 'partners'
  if (path === PARTNERS_LIST_PATH || path === MATERIALS_PATH || path === OBJECTIONS_PATH || partnerIdOf(path) !== null) return 'partnerPages'
  if (path === '/whitepaper') return 'whitepaper'
  if (path === '/why-it-works') return 'why'
  if (path === '/manifesto') return 'manifesto'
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
  partnerPages: () => import('./V2PartnerPages').then((m) => m.V2PartnerPages),
  whitepaper: () => import('./V2Whitepaper').then((m) => m.V2Whitepaper),
  why: () => import('./V2WhyItWorks').then((m) => m.V2WhyItWorks),
  manifesto: () => import('./V2Manifesto').then((m) => m.V2Manifesto),
}

const lazyPages: Record<Kind, V2PageType> = {
  v2: lazy(() => loaders.v2().then((page) => ({ default: page }))),
  legal: lazy(() => loaders.legal().then((page) => ({ default: page }))),
  landing: lazy(() => loaders.landing().then((page) => ({ default: page }))),
  partners: lazy(() => loaders.partners().then((page) => ({ default: page }))),
  partnerPages: lazy(() => loaders.partnerPages().then((page) => ({ default: page }))),
  whitepaper: lazy(() => loaders.whitepaper().then((page) => ({ default: page }))),
  why: lazy(() => loaders.why().then((page) => ({ default: page }))),
  manifesto: lazy(() => loaders.manifesto().then((page) => ({ default: page }))),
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
