import { useCallback, useEffect, useState } from 'react'

/** Модели работы, а не типы партнёра: фрилансер и агентство выбирают любую. */
export type PartnerMode = 'referral' | 'resale'

export function readModeFromHash(hash: string): PartnerMode {
  // #agency: старая ссылка, ведёт на перепродажу.
  return hash === '#resale' || hash === '#agency' ? 'resale' : 'referral'
}

/**
 * Режим страницы хранится в адресе: /partners (промокод, по умолчанию; id=referral) и /partners#resale.
 * Адрес меняем через replaceState, чтобы переключатель не засорял историю.
 */
export function usePartnerMode(): [PartnerMode, (mode: PartnerMode) => void] {
  const [mode, setModeState] = useState<PartnerMode>(() =>
    typeof window === 'undefined' ? 'referral' : readModeFromHash(window.location.hash),
  )

  useEffect(() => {
    const sync = () => setModeState(readModeFromHash(window.location.hash))
    window.addEventListener('hashchange', sync)
    window.addEventListener('popstate', sync)
    window.addEventListener('app:nav', sync)
    return () => {
      window.removeEventListener('hashchange', sync)
      window.removeEventListener('popstate', sync)
      window.removeEventListener('app:nav', sync)
    }
  }, [])

  const setMode = useCallback((next: PartnerMode) => {
    const url = `${window.location.pathname}${window.location.search}${next === 'resale' ? '#resale' : ''}`
    window.history.replaceState({}, '', url)
    setModeState(next)
  }, [])

  return [mode, setMode]
}
