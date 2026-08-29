import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react'
import { motion } from 'framer-motion'
import { navigate, appHref } from '../lib/nav'
import { useProjects } from '../context/ProjectsContext'
import { ProjectsHero } from './ProjectsHero'
import { FooterCta } from './FooterCta'
import { motionViewport, staggerContainer, staggerItem } from './MotionText'
import { SiteLinkText } from './SiteLink'
import { ProjectMedia } from './ProjectMedia'

type ProjectsIndexProps = {
  onBookCall?: () => void
}

export function ProjectsIndex({ onBookCall }: ProjectsIndexProps) {
  const { projects } = useProjects()

  const tags = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => p.tag).filter(Boolean)))
    return ['Все проекты', ...unique]
  }, [projects])

  const [filter, setFilter] = useState('Все проекты')
  const filtered = useMemo(
    () => (filter === 'Все проекты' ? projects : projects.filter((p) => p.tag === filter)),
    [filter, projects],
  )

  const previewRef = useRef<HTMLDivElement>(null)
  const target = useRef({ x: 0, y: 0 })
  const pos = useRef({ x: 0, y: 0 })
  const size = useRef({ w: 360, h: 200 })
  const [hover, setHover] = useState<number | null>(null)
  const lastHover = useRef(0)
  const hoverRef = useRef<number | null>(null)
  hoverRef.current = hover

  useEffect(() => {
    document.title = 'Проекты - maydiStudio'
    window.scrollTo(0, 0)
    return () => {
      document.title = 'maydiStudio'
    }
  }, [])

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

  const previewProject = hover !== null ? filtered[hover] : filtered[lastHover.current]

  return (
    <article className="bg-[#f2f2f2] text-[#111111]">
      <ProjectsHero />

      <div className="projects-index-panel relative z-10 bg-[#f2f2f2]">
        <section
          className="section-shell relative border-t border-[#111111]"
          onMouseMove={(e) => movePreview(e.clientX, e.clientY)}
          onMouseLeave={() => setHover(null)}
        >
          <div className="page-columns" aria-hidden />

          <div className="relative z-10 w-full py-16 md:py-24">
            <div className="mb-10 flex flex-wrap items-center gap-x-4 gap-y-2 px-5 md:mb-14 md:px-8">
              {tags.map((tag, i) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    setFilter(tag)
                    setHover(null)
                    lastHover.current = 0
                  }}
                  className={`font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-[0.14em] transition-colors ${
                    filter === tag ? 'text-[#111111]' : 'text-[#6b6b6b] hover:text-[#111111]'
                  }`}
                >
                  {i > 0 ? <span className="mr-4 text-[#c8c8c8]">,</span> : null}
                  {tag}
                </button>
              ))}
            </div>

            <motion.div
              key={filter}
              initial="hidden"
              whileInView="show"
              viewport={motionViewport}
              variants={staggerContainer}
              className="w-full border-t border-[#111111]"
            >
              {filtered.map((project, i) => (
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

        <FooterCta onBookCall={onBookCall} />
      </div>
    </article>
  )
}
