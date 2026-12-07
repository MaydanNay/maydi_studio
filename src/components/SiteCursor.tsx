import { useEffect, useRef, useState } from 'react'
import { isSiteNavTarget } from '../lib/siteNav'

export function SiteCursor() {
  const cursorRef = useRef<HTMLDivElement>(null)
  const navHoverRef = useRef(false)
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine)')
    const sync = () => setEnabled(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    if (!enabled) return

    const el = cursorRef.current
    if (!el) return

    const setNavHover = (active: boolean) => {
      if (navHoverRef.current === active) return
      navHoverRef.current = active
      el.classList.toggle('site-cursor--nav', active)
    }

    // Позицию пишем через transform и не чаще одного раза за кадр: left/top на каждое движение
    // мыши запускали layout и перерисовку страницы под blend-режимом курсора.
    let raf = 0
    let x = 0
    let y = 0
    const flush = () => {
      raf = 0
      el.style.setProperty('--cursor-x', `${x}px`)
      el.style.setProperty('--cursor-y', `${y}px`)
    }

    const onMove = (e: MouseEvent) => {
      x = e.clientX
      y = e.clientY
      if (!raf) raf = requestAnimationFrame(flush)

      const target = e.target
      if (!(target instanceof Element)) {
        setNavHover(false)
        return
      }

      setNavHover(isSiteNavTarget(target))
    }

    const onLeave = () => setNavHover(false)

    document.addEventListener('mousemove', onMove, { passive: true })
    document.addEventListener('mouseleave', onLeave)
    return () => {
      if (raf) cancelAnimationFrame(raf)
      document.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseleave', onLeave)
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <div ref={cursorRef} className="site-cursor" aria-hidden>
      <span className="site-cursor__cross" />
      <span className="site-cursor__arrow" />
    </div>
  )
}
