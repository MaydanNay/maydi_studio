import { useEffect, useState } from 'react'

/** Public base without trailing slash, e.g. `/studio` or `` for `/`. */
const BASE = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '')

function stripBase(pathname: string): string {
  if (!BASE) return pathname
  if (pathname === BASE || pathname.startsWith(`${BASE}/`)) {
    return pathname.slice(BASE.length) || '/'
  }
  return pathname
}

/** App path (`/` or `/admin`) → real URL path under base. */
function withBase(appPath: string): string {
  const normalized = appPath.replace(/\/+$/, '') || '/'
  if (!BASE) return normalized
  if (normalized === '/') return `${BASE}/`
  return `${BASE}${normalized}`
}

let ssrPath = '/'

/** Устанавливает текущий маршрут при SSG-пререндеринге на сервере. */
export function setSsrPath(nextPath: string) {
  ssrPath = nextPath.replace(/\/+$/, '') || '/'
}

/** Current in-app path (base stripped): `/`, `/admin`, … */
export function getPath() {
  if (typeof window === 'undefined') return ssrPath
  const path = stripBase(window.location.pathname).replace(/\/+$/, '')
  return path === '' ? '/' : path
}

/** In-app href for anchors (respects Vite base). */
export function appHref(to: string): string {
  if (!to || /^(https?:|mailto:|tel:)/i.test(to)) return to
  if (to.startsWith('#')) {
    return `${withBase('/')}${to}`
  }
  const url = new URL(to, 'http://local.invalid')
  const appPath = stripBase(url.pathname).replace(/\/+$/, '') || '/'
  return `${withBase(appPath)}${url.search}${url.hash}`
}

export function navigate(to: string) {
  let appPath: string
  let hash: string
  let search: string

  if (to.startsWith('#')) {
    appPath = '/'
    hash = to
    search = ''
  } else {
    const url = new URL(to, window.location.origin)
    appPath = stripBase(url.pathname).replace(/\/+$/, '') || '/'
    hash = url.hash
    search = url.search
  }

  const pathChanged = getPath() !== appPath
  window.history.pushState({}, '', `${withBase(appPath)}${search}${hash}`)
  window.dispatchEvent(new Event('app:nav'))

  if (hash) {
    // После смены маршрута DOM секции ещё нет — скролл после paint / с fallback.
    const scrollToHash = () => document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' })
    if (pathChanged) {
      requestAnimationFrame(() => requestAnimationFrame(scrollToHash))
      window.setTimeout(scrollToHash, 120)
      return
    }
    scrollToHash()
    return
  }

  if (!pathChanged) window.scrollTo(0, 0)
}

export function usePath() {
  const [path, setPath] = useState(getPath)

  useEffect(() => {
    const sync = () => setPath(getPath())
    window.addEventListener('popstate', sync)
    window.addEventListener('app:nav', sync)
    return () => {
      window.removeEventListener('popstate', sync)
      window.removeEventListener('app:nav', sync)
    }
  }, [])

  return path
}
