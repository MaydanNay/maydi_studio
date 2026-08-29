import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { motion } from 'framer-motion'
import { navigate, appHref } from '../lib/nav'
import { useProjects } from '../context/ProjectsContext'
import { FadeUp, LineReveal, motionViewport, staggerContainer, staggerItem } from './MotionText'
import { ProjectMedia } from './ProjectMedia'
import { SiteLink, SiteLinkText } from './SiteLink'

export function Cases() {
  const { homeProjects } = useProjects()
  const previewRef = useRef<HTMLDivElement>(null)
  const target = useRef({ x: 0, y: 0 })
  const pos = useRef({ x: 0, y: 0 })
  const size = useRef({ w: 360, h: 200 })
  const [hover, setHover] = useState<number | null>(null)
  const lastHover = useRef(0)
  const hoverRef = useRef<number | null>(null)
  hoverRef.current = hover

  useEffect(() => {
    if (hover === null) return

    let frame = 0
    let alive = true
    const tick = () => {
      if (!alive || hoverRef.current === null) return
      pos.current.x += (target.current.x - pos.current.x) * 0.14
      pos.current.y += (target.current.y - pos.current.y) * 0.14
      const el = previewRef.current
      if (el) {
        el.style.transform = `translate3d(${pos.current.x}px, ${pos.current.y}px, 0)`
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)

    return () => {
      alive = false
      cancelAnimationFrame(frame)
    }
  }, [hover])

  const movePreview = (clientX: number, clientY: number, snap = false) => {
    const { w, h } = size.current
    let x = clientX + 22
    let y = clientY + 22
    if (x + w > window.innerWidth - 16) x = clientX - w - 22
    if (y + h > window.innerHeight - 16) y = clientY - h - 22
    x = Math.max(12, x)
    y = Math.max(12, y)
    target.current = { x, y }
    if (snap) pos.current = { x, y }
  }

  const openProject = (event: MouseEvent<HTMLAnchorElement>, slug: string) => {
    event.preventDefault()
    navigate(`/projects/${slug}`)
  }

  const fallback = homeProjects[0]
  const previewProject =
    hover !== null ? homeProjects[hover] : homeProjects[lastHover.current] ?? fallback

  return (
    <section
      id="projects"
      className="section-shell relative"
      onMouseMove={(e) => movePreview(e.clientX, e.clientY)}
      onMouseLeave={() => setHover(null)}
    >
      <div className="page-columns" aria-hidden />

      <div className="relative z-10 w-full py-20 md:py-28">
        <header className="mb-10 flex items-end justify-between gap-6 pr-5 md:mb-14 md:pr-8">
          <h2 className="w-[50vw] pl-5 font-sans text-[clamp(1.6rem,4.2vw,3.15rem)] font-medium uppercase leading-[1.05] tracking-[0.04em] text-[#111111] md:pl-8">
            <LineReveal delay={0.05} className="block">
              Проекты
            </LineReveal>
          </h2>
          <FadeUp delay={0.22} y={8}>
            <SiteLink
              href={appHref('/projects')}
              hit="default"
              label="Все проекты →"
              className="pb-1 font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-[0.14em] text-[#6b6b6b]"
              onClick={(e) => {
                e.preventDefault()
                navigate('/projects')
              }}
            />
          </FadeUp>
        </header>

        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={motionViewport}
          variants={staggerContainer}
          className="w-full border-t border-[#111111]"
        >
          {homeProjects.map((project, i) => (
            <motion.a
              key={project.slug}
              variants={staggerItem}
              href={appHref(`/projects/${project.slug}`)}
              onClick={(e) => openProject(e, project.slug)}
              onMouseEnter={(e) => {
                size.current = { w: project.preview.w, h: project.preview.h }
                const first = hover === null
                movePreview(e.clientX, e.clientY, first)
                lastHover.current = i
                setHover(i)
              }}
              className="group grid w-full grid-cols-1 gap-y-2 border-b border-[#111111] px-5 py-6 md:grid-cols-4 md:items-baseline md:gap-x-8 md:px-8 md:py-9"
            >
              <span className="inline-flex font-sans text-[clamp(1.35rem,2.6vw,2.15rem)] font-medium uppercase leading-[1.1] tracking-[0.04em] text-[#111111] md:col-start-1">
                <SiteLinkText label={project.name} />
              </span>
              <span className="inline-flex font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-[0.12em] text-[#6b6b6b] md:col-start-2">
                <SiteLinkText label={project.tag} />
              </span>
              <span className="inline-flex font-sans text-[12px] font-medium uppercase leading-[1.5] tracking-[0.06em] text-[#111111] md:col-span-2 md:col-start-3 md:justify-end md:text-right md:text-[13px]">
                <SiteLinkText label={project.blurb} />
              </span>
            </motion.a>
          ))}
        </motion.div>
      </div>

      {previewProject ? (
        <div
          ref={previewRef}
          className={`pointer-events-none fixed top-0 left-0 z-40 hidden overflow-hidden border border-[#111111] bg-[#111111] will-change-transform md:block ${
            hover === null ? 'opacity-0' : 'opacity-100'
          }`}
          style={{
            width: previewProject.preview.w,
            height: previewProject.preview.h,
            transition: 'opacity 0.22s ease, width 0.22s ease, height 0.22s ease',
          }}
          aria-hidden
        >
          <ProjectMedia
            src={previewProject.hero}
            className="group h-full w-full"
            mediaClassName="h-full w-full object-cover"
            controllable={false}
          />
        </div>
      ) : null}
    </section>
  )
}
