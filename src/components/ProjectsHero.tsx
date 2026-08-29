import { useEffect, useMemo, useRef } from 'react'
import { useProjects } from '../context/ProjectsContext'
import { isVideoSrc, publicUrl } from '../lib/media'
import type { Project } from '../lib/projects'

type Particle = {
  src: string
  angle: number
  offset: number
  aspect: number
  baseW: number
  radiusMul: number
  el: HTMLDivElement | null
}

function collectSources(list: Project[]) {
  const srcs: string[] = []
  for (const p of list) {
    if (p.hero && !isVideoSrc(p.hero)) srcs.push(publicUrl(p.hero))
    for (const g of p.gallery) {
      if (!isVideoSrc(g)) srcs.push(publicUrl(g))
    }
  }
  if (srcs.length === 0) return []
  const pool = [...srcs]
  while (pool.length < 16) {
    pool.push(...srcs)
  }
  return pool.slice(0, 16)
}

function hash(n: number) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

/** Keep short side roughly similar so portrait/landscape both read clearly */
function sizeFromAspect(aspect: number, seed: number) {
  const short = 155 + seed * 75
  if (aspect >= 1) return { aspect, baseW: short * aspect }
  return { aspect, baseW: short }
}

function applyCardSize(p: Particle) {
  const el = p.el
  if (!el) return
  el.style.aspectRatio = String(p.aspect)
  el.style.width = `min(${p.baseW}px, ${p.aspect >= 1 ? 42 : 28}vw)`
}

/** Directions around the circle + shuffled depths (no spiral) */
function buildParticles(sources: string[]): Particle[] {
  const n = sources.length

  const offsets = Array.from({ length: n }, (_, i) => i / n)
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(hash(i * 47 + 3) * (i + 1))
    const tmp = offsets[i]
    offsets[i] = offsets[j]
    offsets[j] = tmp
  }

  return sources.map((src, i) => {
    const h = hash(i + 3)
    const h2 = hash(i + 19)
    const angle = (i / n) * Math.PI * 2 + (h - 0.5) * 1.1
    // Placeholder until natural size loads
    const sized = sizeFromAspect(1.6, h2)
    return {
      src,
      angle,
      offset: offsets[i],
      aspect: sized.aspect,
      baseW: sized.baseW,
      radiusMul: 0.88 + h * 0.28,
      el: null,
    }
  })
}

function clamp01(n: number) {
  return Math.min(1, Math.max(0, n))
}

/** Images fly from center → edges; scroll speeds them up and fades the title */
export function ProjectsHero() {
  const { projects } = useProjects()
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLDivElement>(null)
  const hintRef = useRef<HTMLParagraphElement>(null)
  const particlesRef = useRef<Particle[]>([])
  const scrollProgressRef = useRef(0)

  const sources = useMemo(() => collectSources(projects), [projects])
  const particles = useMemo(() => buildParticles(sources), [sources])
  particlesRef.current = particles

  // Read real image dimensions → set each card's aspect
  useEffect(() => {
    let cancelled = false
    const cache = new Map<string, number>()

    const apply = (p: Particle, aspect: number, i: number) => {
      const sized = sizeFromAspect(aspect, hash(i + 19))
      p.aspect = sized.aspect
      p.baseW = sized.baseW
      applyCardSize(p)
    }

    particles.forEach((p, i) => {
      const cached = cache.get(p.src)
      if (cached) {
        apply(p, cached, i)
        return
      }

      const img = new Image()
      img.onload = () => {
        if (cancelled || !img.naturalWidth || !img.naturalHeight) return
        const aspect = img.naturalWidth / img.naturalHeight
        cache.set(p.src, aspect)
        apply(p, aspect, i)
      }
      img.src = p.src
      if (img.complete && img.naturalWidth) {
        const aspect = img.naturalWidth / img.naturalHeight
        cache.set(p.src, aspect)
        apply(p, aspect, i)
      }
    })

    return () => {
      cancelled = true
    }
  }, [particles])

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const updateScroll = () => {
      const next = section.nextElementSibling as HTMLElement | null
      if (!next) {
        scrollProgressRef.current = 0
        return
      }
      const progress = clamp01(1 - next.getBoundingClientRect().top / window.innerHeight)
      scrollProgressRef.current = progress

      const titleFade = clamp01(progress / 0.55)
      if (titleRef.current) {
        titleRef.current.style.opacity = String(1 - titleFade)
        titleRef.current.style.transform = `scale(${1 - titleFade * 0.06})`
      }
      if (hintRef.current) {
        hintRef.current.style.opacity = String(1 - clamp01(progress / 0.35))
      }
    }

    updateScroll()
    window.addEventListener('scroll', updateScroll, { passive: true })
    window.addEventListener('resize', updateScroll)
    return () => {
      window.removeEventListener('scroll', updateScroll)
      window.removeEventListener('resize', updateScroll)
    }
  }, [])

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      particlesRef.current.forEach((p, i) => {
        const el = p.el
        if (!el) return
        const r = 0.22 + (i / particlesRef.current.length) * 0.4
        const x = Math.cos(p.angle) * r * stage.clientWidth
        const y = Math.sin(p.angle) * r * stage.clientHeight
        el.style.transform = `translate3d(calc(-50% + ${x}px), calc(-50% + ${y}px), 0) scale(0.45)`
        el.style.opacity = '0.5'
        el.style.filter = 'none'
      })
      return
    }

    let raf = 0
    const duration = 16000
    let last = performance.now()
    let animTime = 0

    const tick = (now: number) => {
      if (document.hidden) {
        last = now
        raf = requestAnimationFrame(tick)
        return
      }

      const dt = now - last
      last = now
      const speed = 1 + scrollProgressRef.current * 4
      animTime += dt * speed

      const stageW = stage.clientWidth
      const stageH = stage.clientHeight
      const radius = Math.hypot(stageW, stageH) * 0.58

      for (const p of particlesRef.current) {
        const el = p.el
        if (!el) continue

        const t = ((animTime / duration + p.offset) % 1)
        const eased = t * t * (3 - 2 * t)
        const fly = Math.pow(t, 1.28)

        const x = Math.cos(p.angle) * radius * p.radiusMul * fly
        const y = Math.sin(p.angle) * radius * p.radiusMul * fly * 0.9

        const scale = 0.06 + eased * 1.4
        const sharpness = Math.min(1, Math.pow(eased, 0.65) * 1.25)
        const blur = Math.pow(1 - sharpness, 2) * 16

        let opacity = 1
        if (t < 0.08) opacity = t / 0.08
        else if (t > 0.82) opacity = (1 - t) / 0.18
        opacity *= 0.92

        el.style.transform = `translate3d(calc(-50% + ${x}px), calc(-50% + ${y}px), 0) scale(${scale})`
        el.style.opacity = String(opacity)
        el.style.filter = blur > 0.15 ? `blur(${blur.toFixed(2)}px)` : 'none'
        el.style.zIndex = String(1 + Math.floor(eased * 40))
      }

      raf = requestAnimationFrame(tick)
    }

    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [particles])

  return (
    <section
      ref={sectionRef}
      className="projects-hero sticky top-0 z-0 h-dvh min-h-[32rem] overflow-hidden bg-[#f2f2f2]"
    >
      <div className="page-columns opacity-40" aria-hidden />

      <div ref={stageRef} className="projects-hero__stage absolute inset-0 z-[1]" aria-hidden>
        {particles.map((p, i) => (
          <div
            key={`${p.src}-${i}`}
            ref={(el) => {
              p.el = el
              if (el) applyCardSize(p)
            }}
            className="projects-hero__card absolute left-1/2 top-1/2 will-change-transform"
            style={{ opacity: 0 }}
          >
            <img src={p.src} alt="" className="h-full w-full object-cover" draggable={false} />
          </div>
        ))}
      </div>

      <div
        ref={titleRef}
        className="projects-hero__title-layer pointer-events-none absolute inset-0 flex items-center justify-center px-5 will-change-[opacity,transform]"
      >
        <h1 className="projects-hero__title max-w-[16ch] text-center font-sans text-[clamp(2rem,6.5vw,4.75rem)] font-medium uppercase leading-[1.02] tracking-[0.04em]">
          Наши проекты
        </h1>
      </div>

      <p
        ref={hintRef}
        className="pointer-events-none absolute bottom-10 left-1/2 z-20 -translate-x-1/2 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.18em] text-[#6b6b6b] will-change-[opacity]"
      >
        [скролл]
      </p>
    </section>
  )
}
