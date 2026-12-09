import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'

const BRAND = 'mimora'
const TYPE_MS = 68
const PAUSE_AFTER_TYPE_MS = 480
const ZOOM_MS = 560
const TEXT_OUT_MS = 220
const SPLIT_MS = 980
const BG_LIGHT = '#f2f2f2'
/**
 * Focus pin on the lower black stroke of "a" (not above the glyph).
 * OX_NUDGE_PX shifts zoom origin slightly right so the scale feels centered on the glyph.
 */
const A_PIN = { left: '28%', top: '58%' }
const OX_NUDGE_PX = 2.5

type Phase = 'typing' | 'pause' | 'zoom' | 'textOut' | 'split' | 'done'

type PageLoaderProps = {
  onReveal: () => void
  onComplete: () => void
}

function LoaderBackdrop() {
  return (
    <>
      <div className="absolute inset-0" style={{ backgroundColor: BG_LIGHT }} />
      <div className="page-columns absolute inset-0 opacity-60" aria-hidden />
      <div className="page-loader__grain pointer-events-none absolute inset-0" aria-hidden />
    </>
  )
}

export function PageLoader({ onReveal, onComplete }: PageLoaderProps) {
  const [phase, setPhase] = useState<Phase>('typing')
  const [typedLen, setTypedLen] = useState(0)
  const [textVisible, setTextVisible] = useState(true)

  const rowRef = useRef<HTMLParagraphElement>(null)
  const charRef = useRef<HTMLSpanElement>(null)
  const focusRef = useRef<HTMLSpanElement>(null)
  const revealedRef = useRef(false)

  const typed = BRAND.slice(0, typedLen)
  const word = phase === 'typing' ? typed : BRAND
  const body = word.slice(0, -1)
  const lastChar = word.slice(-1)
  const pinReady = lastChar === 'a' || lastChar === 'A'

  useEffect(() => {
    if (phase !== 'typing') return
    if (typedLen >= BRAND.length) {
      const t = window.setTimeout(() => setPhase('pause'), 80)
      return () => window.clearTimeout(t)
    }
    const t = window.setTimeout(() => setTypedLen((n) => n + 1), TYPE_MS)
    return () => window.clearTimeout(t)
  }, [phase, typedLen])

  useEffect(() => {
    if (phase !== 'pause') return
    const t = window.setTimeout(() => setPhase('zoom'), PAUSE_AFTER_TYPE_MS)
    return () => window.clearTimeout(t)
  }, [phase])

  useLayoutEffect(() => {
    if (phase !== 'zoom') return
    const row = rowRef.current
    const char = charRef.current
    const focus = focusRef.current
    if (!row || !char || !focus) return

    let fadeText = 0
    let endZoom = 0
    let raf = 0
    let cancelled = false

    const run = () => {
      if (cancelled || !rowRef.current || !charRef.current || !focusRef.current) return
      const rowEl = rowRef.current
      const charEl = charRef.current
      const focusEl = focusRef.current

      const rowRect = rowEl.getBoundingClientRect()
      const focusRect = focusEl.getBoundingClientRect()
      const charRect = charEl.getBoundingClientRect()

      // Origin in the element's local (untransformed) space — pin stays glued to screen
      const ox = focusRect.left - rowRect.left + OX_NUDGE_PX
      const oy = focusRect.top - rowRect.top

      // Zoom into a patch of black ink until it covers the viewport
      const patchW = Math.max(3, charRect.width * 0.18)
      const patchH = Math.max(3, charRect.height * 0.16)
      const endScale = Math.max(
        (window.innerWidth / patchW) * 1.75,
        (window.innerHeight / patchH) * 1.75,
      )

      rowEl.style.transition = 'none'
      rowEl.style.transformOrigin = `${ox}px ${oy}px`
      rowEl.style.transform = 'scale(1)'
      void rowEl.offsetWidth

      raf = requestAnimationFrame(() => {
        if (cancelled) return
        rowEl.style.transition = `transform ${ZOOM_MS}ms cubic-bezier(0.65, 0, 0.35, 1), opacity 0.18s ease`
        rowEl.style.transform = `scale(${endScale})`
      })

      fadeText = window.setTimeout(() => setTextVisible(false), ZOOM_MS - 160)
      endZoom = window.setTimeout(() => setPhase('textOut'), ZOOM_MS)
    }

    void document.fonts.ready.then(() => {
      if (!cancelled) raf = requestAnimationFrame(run)
    })

    return () => {
      cancelled = true
      cancelAnimationFrame(raf)
      window.clearTimeout(fadeText)
      window.clearTimeout(endZoom)
    }
  }, [phase])

  useEffect(() => {
    if (phase !== 'textOut') return
    const t = window.setTimeout(() => setPhase('split'), TEXT_OUT_MS)
    return () => window.clearTimeout(t)
  }, [phase])

  useEffect(() => {
    if (phase !== 'split') return

    if (!revealedRef.current) {
      revealedRef.current = true
      onReveal()
    }

    const t = window.setTimeout(() => {
      setPhase('done')
      onComplete()
    }, SPLIT_MS)
    return () => window.clearTimeout(t)
  }, [phase, onReveal, onComplete])

  useEffect(() => {
    const fallback = window.setTimeout(() => {
      if (!revealedRef.current) {
        revealedRef.current = true
        onReveal()
      }
      onComplete()
    }, 7000)
    document.body.style.overflow = 'hidden'
    return () => {
      window.clearTimeout(fallback)
      document.body.style.overflow = ''
    }
  }, [onReveal, onComplete])

  useEffect(() => {
    const row = rowRef.current
    if (!row) return
    row.style.opacity = textVisible ? '1' : '0'
  }, [textVisible])

  if (phase === 'done') return null

  return (
    <div className="page-loader fixed inset-0 z-[500] overflow-hidden" aria-label="Загрузка">
      {phase === 'split' ? (
        <>
          <motion.div
            className="page-loader__panel page-loader__panel--top"
            initial={{ y: 0 }}
            animate={{ y: '-100%' }}
            transition={{ duration: SPLIT_MS / 1000, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="page-loader__panel-inner page-loader__panel-inner--top">
              <LoaderBackdrop />
            </div>
          </motion.div>
          <motion.div
            className="page-loader__panel page-loader__panel--bottom"
            initial={{ y: 0 }}
            animate={{ y: '100%' }}
            transition={{ duration: SPLIT_MS / 1000, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="page-loader__panel-inner page-loader__panel-inner--bottom">
              <LoaderBackdrop />
            </div>
          </motion.div>
        </>
      ) : (
        <>
          <LoaderBackdrop />

          <div className="absolute inset-x-0 top-0 z-10 flex justify-end px-5 py-5 md:px-8 md:py-6">
            <span className="font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.14em] text-[#6b6b6b]">
              {String(Math.min(typedLen, BRAND.length)).padStart(2, '0')} / {BRAND.length}
            </span>
          </div>

          <div className="relative z-10 flex h-full items-end px-5 pb-[18vh] md:px-8 md:pb-[20vh]">
            <div className="w-full md:grid md:grid-cols-4 md:gap-x-8">
              <div className="relative md:col-span-3 md:col-start-1 overflow-visible">
                <p
                  ref={rowRef}
                  className="inline-block font-[family-name:var(--font-wordmark)] text-[clamp(2rem,10vw,5.25rem)] font-medium leading-[0.94] tracking-[0.04em] text-[#111111] will-change-transform"
                  style={{ textRendering: 'geometricPrecision' }}
                >
                  <span>{body}</span>
                  {pinReady ? (
                    <span ref={charRef} className="relative inline-block">
                      {lastChar}
                      <span
                        ref={focusRef}
                        className="pointer-events-none absolute h-0 w-0"
                        style={{ left: A_PIN.left, top: A_PIN.top }}
                        aria-hidden
                      />
                    </span>
                  ) : (
                    <span>{lastChar}</span>
                  )}
                  {phase === 'typing' && typedLen < BRAND.length && (
                    <span className="page-loader__caret ml-1 inline-block" aria-hidden />
                  )}
                </p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
