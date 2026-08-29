import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { isVideoSrc, publicUrl } from '../lib/media'

type ProjectMediaProps = {
  src: string
  className?: string
  /** Extra class on the media element (img/video) */
  mediaClassName?: string
  alt?: string
  /** Autoplay when in view (default true for video) */
  autoPlay?: boolean
  /** Allow click to pause/play (default true) */
  controllable?: boolean
  draggable?: boolean
}

/**
 * Image or autoplaying video. Videos are muted (required for autoplay);
 * click toggles pause when controllable.
 */
export function ProjectMedia({
  src,
  className = '',
  mediaClassName = 'h-full w-full object-cover',
  alt = '',
  autoPlay = true,
  controllable = true,
  draggable = false,
}: ProjectMediaProps) {
  const resolved = publicUrl(src)
  const video = isVideoSrc(src)
  const ref = useRef<HTMLVideoElement>(null)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    setPaused(false)
    const el = ref.current
    if (!el || !video) return
    if (autoPlay) {
      el.muted = true
      void el.play().catch(() => setPaused(true))
    }
  }, [resolved, video, autoPlay])

  if (!video) {
    return (
      <div className={className}>
        <img src={resolved} alt={alt} className={mediaClassName} loading="lazy" decoding="async" draggable={draggable} />
      </div>
    )
  }

  const toggle = (e: MouseEvent) => {
    if (!controllable) return
    e.preventDefault()
    e.stopPropagation()
    const el = ref.current
    if (!el) return
    if (el.paused) {
      void el.play().then(() => setPaused(false)).catch(() => setPaused(true))
    } else {
      el.pause()
      setPaused(true)
    }
  }

  return (
    <div
      className={`project-media project-media--video relative ${className}`.trim()}
      onClick={controllable ? toggle : undefined}
      role={controllable ? 'button' : undefined}
      tabIndex={controllable ? 0 : undefined}
      onKeyDown={
        controllable
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                toggle(e as unknown as MouseEvent)
              }
            }
          : undefined
      }
      aria-label={paused ? 'Воспроизвести видео' : 'Пауза'}
    >
      <video
        ref={ref}
        src={resolved}
        className={mediaClassName}
        muted
        loop
        playsInline
        autoPlay={autoPlay}
        preload="metadata"
      />
      {controllable ? (
        <span
          className={`project-media__badge pointer-events-none absolute bottom-3 left-3 font-[family-name:var(--font-jetbrains)] text-[9px] uppercase tracking-[0.16em] text-white mix-blend-difference ${
            paused ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
          }`}
          aria-hidden
        >
          {paused ? '[play]' : '[pause]'}
        </span>
      ) : null}
    </div>
  )
}
