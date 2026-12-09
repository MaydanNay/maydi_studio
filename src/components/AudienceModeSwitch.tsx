import { useEffect, useState } from 'react'
import { track } from '../lib/analytics'
import { appHref, navigate, usePath } from '../lib/nav'

type Mode = 'people' | 'agents'

/** Переключатель GEO: вид для людей ↔ машиночитаемый вид для AI-агентов. */
export function AudienceModeSwitch({ className = '' }: { className?: string }) {
  const path = usePath()
  const mode: Mode = path === '/for-agents' ? 'agents' : 'people'

  const setMode = (next: Mode) => {
    if (next === mode) return
    track('audience_mode_switched', { mode: next, from: path })
    navigate(next === 'agents' ? '/for-agents' : '/')
  }

  return (
    <div
      role="tablist"
      aria-label="Режим просмотра сайта"
      className={`inline-flex border border-[#111111] bg-[#f2f2f2] p-0.5 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.1em] ${className}`}
    >
      {(
        [
          { id: 'people' as const, label: 'Для людей', href: '/' },
          { id: 'agents' as const, label: 'Для AI-агентов', href: '/for-agents' },
        ] as const
      ).map((tab) => {
        const on = mode === tab.id
        return (
          <a
            key={tab.id}
            href={appHref(tab.href)}
            role="tab"
            aria-selected={on}
            onClick={(e) => {
              e.preventDefault()
              setMode(tab.id)
            }}
            className={`px-3 py-1.5 transition-colors ${
              on ? 'bg-[#111111] text-[#f2f2f2]' : 'bg-transparent text-[#111111] hover:bg-[#111111]/8'
            }`}
          >
            {tab.label}
          </a>
        )
      })}
    </div>
  )
}

/**
 * Фиксированный переключатель снизу.
 * На главной скрыт, пока в кадре #hero — не перекрывает hero.
 * На /for-agents и остальных публичных страницах всегда виден.
 */
export function AudienceModeSwitchFixed() {
  const path = usePath()
  const isHome = path === '/'
  const [heroInView, setHeroInView] = useState(isHome)

  useEffect(() => {
    if (!isHome) {
      setHeroInView(false)
      return
    }

    const hero = document.getElementById('hero')
    if (!hero) {
      setHeroInView(false)
      return
    }

    const io = new IntersectionObserver(
      ([entry]) => setHeroInView(entry.isIntersecting),
      { threshold: 0.15 },
    )
    io.observe(hero)
    return () => io.disconnect()
  }, [isHome])

  if (isHome && heroInView) return null

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[45] flex justify-center px-4 md:bottom-6">
      <div className="pointer-events-auto">
        <AudienceModeSwitch />
      </div>
    </div>
  )
}
