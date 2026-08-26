import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'

const BRAND = 'MAYDI STUDIO'
const TYPE_MS = 68
const PAUSE_AFTER_TYPE_MS = 480
const ZOOM_MS = 1400
const TEXT_OUT_MS = 220
const SPLIT_MS = 980
const BG_LIGHT = '#f2f2f2'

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
  const [scale, setScale] = useState(1)
  const [origin, setOrigin] = useState({ x: 0, y: 0 })
  const [textVisible, setTextVisible] = useState(true)

  const lastCharRef = useRef<HTMLSpanElement>(null)
  const textRowRef = useRef<HTMLParagraphElement>(null)
  const revealedRef = useRef(false)

  const typed = BRAND.slice(0, typedLen)
  const body = typed.slice(0, -1)
  const lastChar = typed.slice(-1)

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
    if (phase !== 'zoom' || !lastCharRef.current || !textRowRef.current) return

    const char = lastCharRef.current.getBoundingClientRect()
    const row = textRowRef.current.getBoundingClientRect()

    const originX = char.left + char.width / 2 - row.left
    const originY = char.top + char.height / 2 - row.top

    setOrigin({ x: originX, y: originY })

    const leftClearScale = originX > 0 ? 1 + (row.left + 48) / originX : 1
    const coverScale = Math.max(
      (window.innerWidth / char.width) * 1.85,
      (window.innerHeight / char.height) * 1.85,
      leftClearScale * 1.12,
      56,
    )

    requestAnimationFrame(() => {
      requestAnimationFrame(() => setScale(coverScale))
    })

    const fadeText = window.setTimeout(() => setTextVisible(false), ZOOM_MS - 160)
    const endZoom = window.setTimeout(() => setPhase('textOut'), ZOOM_MS)
    return () => {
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
    }, 6000)
    document.body.style.overflow = 'hidden'
    return () => {
      window.clearTimeout(fallback)
      document.body.style.overflow = ''
    }
  }, [onReveal, onComplete])

  if (phase === 'done') return null

  const isZooming = phase === 'zoom' || phase === 'textOut'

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

          <div className="relative z-10 flex h-full items-center px-5 md:px-8">
            <div className="w-full md:grid md:grid-cols-4 md:gap-x-8">
              <div className="md:col-span-3 md:col-start-1">
                <p
                  ref={textRowRef}
                  className="inline-block font-[family-name:var(--font-brand)] text-[clamp(2rem,10vw,5.25rem)] font-medium uppercase leading-[0.94] tracking-[0.04em] text-[#111111] will-change-transform"
                  style={{
                    transform: isZooming ? `scale(${scale})` : undefined,
                    transformOrigin: isZooming ? `${origin.x}px ${origin.y}px` : undefined,
                    opacity: textVisible ? 1 : 0,
                    transition:
                      phase === 'zoom'
                        ? `transform ${ZOOM_MS}ms cubic-bezier(0.65, 0, 0.35, 1), opacity 0.18s ease`
                        : 'opacity 0.18s ease',
                  }}
                >
                  <span>{body}</span>
                  <span ref={lastCharRef}>{lastChar}</span>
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
