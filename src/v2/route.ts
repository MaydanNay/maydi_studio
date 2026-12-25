import { lazy, type ComponentType } from 'react'
import type { LeadContext } from '../lib/leads'

type V2PageType = ComponentType<{ onBookCall: (ctx?: LeadContext) => void }>

const load = () => import('./V2Page')
const LazyV2Page = lazy(() => load().then((m) => ({ default: m.V2Page })))

let ready: V2PageType | null = null

/** Код /v2 лежит отдельным файлом. Сервер и /v2 подставляют его до рендера, чтобы гидратация совпала. */
export function setV2Page(page: V2PageType) {
  ready = page
}

export async function preloadV2Page() {
  setV2Page((await load()).V2Page)
}

export function getV2Page(): V2PageType {
  return ready ?? LazyV2Page
}
