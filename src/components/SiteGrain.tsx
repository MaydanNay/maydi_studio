import { useEffect, useRef } from 'react'

const FRAME_COUNT = 8
const FPS = 12
const SCALE = 0.22
/** Soft grain — visible but not loud */
const PIXEL_ALPHA = 28

/**
 * Film grain via cycling pre-baked noise frames (cheap).
 */
export function SiteGrain() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    let frameIndex = 0
    let lastPaint = 0
    let frames: ImageData[] = []

    const bakeFrames = (w: number, h: number) => {
      const next: ImageData[] = []
      for (let f = 0; f < FRAME_COUNT; f++) {
        const image = ctx.createImageData(w, h)
        const { data } = image
        for (let i = 0; i < data.length; i += 4) {
          const v = (Math.random() * 255) | 0
          data[i] = v
          data[i + 1] = v
          data[i + 2] = v
          data[i + 3] = PIXEL_ALPHA
        }
        next.push(image)
      }
      frames = next
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25)
      const w = Math.ceil(window.innerWidth * dpr)
      const h = Math.ceil(window.innerHeight * dpr)
      const cw = Math.max(1, Math.floor(w * SCALE))
      const ch = Math.max(1, Math.floor(h * SCALE))
      canvas.width = cw
      canvas.height = ch
      bakeFrames(cw, ch)
      frameIndex = 0
      if (frames[0]) ctx.putImageData(frames[0], 0, 0)
    }

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      if (document.hidden) return
      if (now - lastPaint < 1000 / FPS) return
      lastPaint = now
      if (!frames.length) return
      frameIndex = (frameIndex + 1) % frames.length
      ctx.putImageData(frames[frameIndex], 0, 0)
    }

    resize()

    if (!reduced) {
      raf = requestAnimationFrame(tick)
    }

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf)
        raf = 0
      } else if (!reduced && !raf) {
        lastPaint = 0
        raf = requestAnimationFrame(tick)
      }
    }

    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-[9998] h-full w-full opacity-[0.16] mix-blend-multiply"
      aria-hidden
    />
  )
}
