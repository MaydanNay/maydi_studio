import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from 'react'
import butterflySrc from '../assets/butterfly.mp4'

const REVEAL_MS = 1900

function easeOutExpo(t: number) {
  return t >= 1 ? 1 : 1 - 2 ** (-10 * t)
}

type HeroVideoRevealProps = {
  revealed: boolean
  className?: string
  videoRef?: RefObject<HTMLVideoElement | null>
}

export const HeroVideoReveal = forwardRef<HTMLVideoElement, HeroVideoRevealProps>(
  function HeroVideoReveal({ revealed, className, videoRef: externalRef }, ref) {
    const innerRef = useRef<HTMLVideoElement>(null)
    const turbRef = useRef<SVGFETurbulenceElement>(null)
    const dispRef = useRef<SVGFEDisplacementMapElement>(null)
    const [progress, setProgress] = useState(0)
    const [settled, setSettled] = useState(false)

    const setVideoRef = (node: HTMLVideoElement | null) => {
      innerRef.current = node
      if (typeof ref === 'function') ref(node)
      else if (ref) ref.current = node
      if (externalRef) externalRef.current = node
    }

    useEffect(() => {
      const video = innerRef.current
      if (!video) return

      let raf = 0
      let cancelled = false

      const tick = () => {
        if (cancelled) return
        raf = requestAnimationFrame(tick)

        const duration = video.duration
        if (!Number.isFinite(duration) || duration < 0.3 || video.readyState < 2) return

        const t = video.currentTime
        const wrapAt = duration - 0.12
        const speedFrom = duration * 0.7

        if (t >= wrapAt) {
          video.playbackRate = 1
          video.currentTime = 0.03
          return
        }

        if (t >= speedFrom) {
          const p = Math.min(1, (t - speedFrom) / (wrapAt - speedFrom))
          video.playbackRate = 1 + p * 1.1
        } else if (video.playbackRate !== 1) {
          video.playbackRate = 1
        }
      }

      const startPlayback = () => {
        if (cancelled) return
        video.playbackRate = 1
        void video.play().catch(() => {})
        raf = requestAnimationFrame(tick)
      }

      if (video.readyState >= 2) startPlayback()
      else video.addEventListener('loadeddata', startPlayback, { once: true })

      return () => {
        cancelled = true
        cancelAnimationFrame(raf)
      }
    }, [])

    useEffect(() => {
      if (!revealed) return

      const video = innerRef.current
      let raf = 0
      let cancelled = false
      let started = false

      const runReveal = () => {
        if (cancelled || started) return
        started = true
        const t0 = performance.now()

        const frame = (now: number) => {
          if (cancelled) return
          const t = Math.min(1, (now - t0) / REVEAL_MS)
          const eased = easeOutExpo(t)
          const deform = 1 - eased

          setProgress(eased)

          turbRef.current?.setAttribute(
            'baseFrequency',
            `${0.005 + deform * 0.032} ${0.008 + deform * 0.048}`,
          )
          dispRef.current?.setAttribute('scale', String(deform * 78))

          if (t < 1) raf = requestAnimationFrame(frame)
          else setSettled(true)
        }

        raf = requestAnimationFrame(frame)
      }

      if (video && video.readyState >= 2) runReveal()
      else if (video) video.addEventListener('loadeddata', runReveal, { once: true })
      else runReveal()

      return () => {
        cancelled = true
        cancelAnimationFrame(raf)
      }
    }, [revealed])

    const deform = 1 - progress

    return (
      <>
        <svg
          className="pointer-events-none absolute h-0 w-0 overflow-hidden"
          aria-hidden
        >
          <filter
            id="hero-video-displace"
            x="-25%"
            y="-25%"
            width="150%"
            height="150%"
            colorInterpolationFilters="sRGB"
          >
            <feTurbulence
              ref={turbRef}
              type="fractalNoise"
              baseFrequency="0.037 0.056"
              numOctaves={2}
              seed={11}
              result="noise"
            />
            <feDisplacementMap
              ref={dispRef}
              in="SourceGraphic"
              in2="noise"
              scale={78}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </svg>

        <div className={`hero-video-reveal${settled ? ' hero-video-reveal--settled' : ''}`}>
          <video
            ref={setVideoRef}
            className={className}
            src={butterflySrc}
            autoPlay
            muted
            playsInline
            preload="auto"
            aria-hidden
            style={
              settled
                ? undefined
                : {
                    filter: `url(#hero-video-displace) blur(${deform * 5}px) saturate(${1 + deform * 0.35})`,
                    transform: `scale(${1 + deform * 0.09})`,
                    opacity: 0.18 + progress * 0.82,
                  }
            }
          />
        </div>
      </>
    )
  },
)
