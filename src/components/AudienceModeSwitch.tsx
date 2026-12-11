import { useEffect, useState } from 'react'
import { track } from '../lib/analytics'
import { appHref, navigate, usePath } from '../lib/nav'

type Mode = 'people' | 'agents'

/** Переключатель GEO: вид для людей ↔ машиночитаемый вид для AI-агентов. */
export function AudienceModeSwitch({ className = '', dark = false }: { className?: string; dark?: boolean }) {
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
      className={`inline-flex ${
        dark
          ? 'gap-0.5 rounded-[10px] bg-[#232326] p-[3px] text-[13px] font-medium shadow-[0_0_0_1px_rgba(255,255,255,0.06),0_12px_32px_-8px_rgba(0,0,0,0.5)]'
          : 'border border-[#111111] bg-[#f2f2f2] p-0.5 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.1em]'
      } ${className}`}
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
            className={
              dark
                ? `rounded-[8px] px-3.5 py-1.5 transition-colors ${
                    on ? 'bg-[#2c2c2f] text-white/95 shadow-[0_1px_2px_rgba(0,0,0,0.3)]' : 'text-white/60 hover:text-white/95'
                  }`
                : `px-3 py-1.5 transition-colors ${
                    on ? 'bg-[#111111] text-[#f2f2f2]' : 'bg-transparent text-[#111111] hover:bg-[#111111]/8'
                  }`
            }
          >
            {tab.label}
          </a>
        )
      })}
    </div>
  )
}

/** На главной прячем только у самого верха hero; чуть проскроллили — сразу показываем. */
const HERO_TOP_HIDE_PX = 48

/**
 * Фиксированный переключатель снизу.
 * На главной скрыт лишь на первом экране hero; после небольшого скролла вниз — виден.
 * На /for-agents и остальных публичных страницах всегда виден.
 */
export function AudienceModeSwitchFixed({ dark = false }: { dark?: boolean }) {
  const path = usePath()
  const isHome = path === '/'
  const [hideOnHeroTop, setHideOnHeroTop] = useState(isHome)

  useEffect(() => {
    if (!isHome) {
      setHideOnHeroTop(false)
      return
    }

    const sync = () => setHideOnHeroTop(window.scrollY < HERO_TOP_HIDE_PX)
    sync()
    window.addEventListener('scroll', sync, { passive: true })
    window.addEventListener('app:nav', sync)
    return () => {
      window.removeEventListener('scroll', sync)
      window.removeEventListener('app:nav', sync)
    }
  }, [isHome])

  if (isHome && hideOnHeroTop) return null

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[45] flex justify-center px-4 md:bottom-6">
      <div className="pointer-events-auto">
        <AudienceModeSwitch dark={dark} />
      </div>
    </div>
  )
}
