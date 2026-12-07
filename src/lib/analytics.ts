/**
 * События аналитики сайта.
 * Если подключён баннер cookies (window.mimoraConsent), отправляются только после согласия на analytics.
 * Если баннер не используется, события пушатся в window.dataLayer и window.mimoraTrack.
 */
declare global {
  interface Window {
    mimoraConsent?: { necessary: boolean; analytics: boolean; decided: boolean }
    mimoraTrack?: (event: string, props?: Record<string, unknown>) => void
    dataLayer?: Array<Record<string, unknown>>
  }
}

export function analyticsAllowed(): boolean {
  if (typeof window === 'undefined') return false
  if (window.mimoraConsent) return window.mimoraConsent.analytics === true
  return true
}

export function track(event: string, props: Record<string, unknown> = {}): boolean {
  if (!analyticsAllowed()) return false
  try {
    window.mimoraTrack?.(event, props)
    window.dataLayer = window.dataLayer ?? []
    window.dataLayer.push({ event, ...props })
  } catch {
    /* аналитика не должна ломать страницу */
  }
  return true
}

/** Не чаще раза в `ms` (по умолчанию 1 с) на один ключ; последнее значение уходит в конце окна. */
export function makeThrottledTracker(ms = 1000) {
  let timer: ReturnType<typeof setTimeout> | null = null
  let last = 0
  let pending: { event: string; props: Record<string, unknown> } | null = null
  const fire = () => {
    if (!pending) return
    track(pending.event, pending.props)
    pending = null
    last = Date.now()
  }
  return {
    send(event: string, props: Record<string, unknown> = {}) {
      pending = { event, props }
      const wait = ms - (Date.now() - last)
      if (wait <= 0) {
        if (timer) clearTimeout(timer)
        timer = null
        fire()
      } else if (!timer) {
        timer = setTimeout(() => {
          timer = null
          fire()
        }, wait)
      }
    },
    cancel() {
      if (timer) clearTimeout(timer)
      timer = null
      pending = null
    },
  }
}
