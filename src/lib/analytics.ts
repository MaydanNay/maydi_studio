/**
 * События аналитики страницы /partners. Отправляются только после согласия на cookies («Accept all»):
 * состояние берётся из window.mimoraConsent (его ставит баннер cookies, см. lib/cookieConsent.ts на главной).
 * Своего счётчика здесь нет: событие уходит в dataLayer и в window.mimoraTrack, если их подключили.
 */
declare global {
  interface Window {
    mimoraConsent?: { necessary: boolean; analytics: boolean; decided: boolean }
    mimoraTrack?: (event: string, props?: Record<string, unknown>) => void
    dataLayer?: Array<Record<string, unknown>>
  }
}

export function analyticsAllowed(): boolean {
  return typeof window !== 'undefined' && window.mimoraConsent?.analytics === true
}

export function track(event: string, props: Record<string, unknown> = {}): boolean {
  if (!analyticsAllowed()) return false
  try {
    window.mimoraTrack?.(event, props)
    if (Array.isArray(window.dataLayer)) window.dataLayer.push({ event, ...props })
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
