import { useCallback, useEffect, useState } from 'react'

export type PartnerMode = 'freelancer' | 'agency'

export function readModeFromHash(hash: string): PartnerMode {
  return hash === '#agency' ? 'agency' : 'freelancer'
}

/**
 * Режим страницы хранится в адресе: /partners (фрилансер, по умолчанию) и /partners#agency.
 * Адрес меняем через replaceState, чтобы переключатель не засорял историю.
 */
export function usePartnerMode(): [PartnerMode, (mode: PartnerMode) => void] {
  const [mode, setModeState] = useState<PartnerMode>(() => readModeFromHash(window.location.hash))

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
    const url = `${window.location.pathname}${window.location.search}${next === 'agency' ? '#agency' : ''}`
    window.history.replaceState({}, '', url)
    setModeState(next)
  }, [])

  return [mode, setMode]
}
