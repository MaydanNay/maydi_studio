import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { navigate, appHref } from '../lib/nav'
import { useProjects } from '../context/ProjectsContext'
import type { Project } from '../lib/projects'
import { ProjectHeroMosaic } from './ProjectHeroMosaic'
import { ProjectGalleryGrid } from './ProjectGalleryGrid'
import { SiteLink, SiteLinkText } from './SiteLink'
import { Reveal, motionViewport, staggerContainer, staggerItem } from './MotionText'

type ProjectPageProps = {
  project: Project
}

export function ProjectPage({ project }: ProjectPageProps) {
  const { projects, getNextProject } = useProjects()
  const next = getNextProject(project.slug)
  const index = projects.findIndex((p) => p.slug === project.slug)

  useEffect(() => {
    document.title = `${project.name} - maydiStudio`
    window.scrollTo(0, 0)
    return () => {
      document.title = 'maydiStudio'
    }
  }, [project.name, project.slug])

  if (!next) return null

  return (
    <article className="bg-[#f2f2f2] text-[#111111]">
      <ProjectHeroMosaic
        key={project.slug}
        src={project.hero}
        title={project.name}
        year={project.year}
        role={project.role}
        heroSize={project.heroSize}
        tone={project.heroTone ?? 'dark'}
        overlay={project.overlay}
        titleSpread={project.slug === 'origanima'}
      />

      <section className="section-shell relative">
        <div className="page-columns" aria-hidden />
        <div className="page-grid relative z-10 py-24 md:py-32">
          <Reveal delay={0.05} className="page-cell md:col-span-2">
            <p className="mb-4 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.18em] text-[#6b6b6b]">
              Project Overview
            </p>
            <h2 className="font-sans text-[clamp(1.6rem,3.4vw,2.6rem)] font-medium uppercase leading-[1.05] tracking-[0.04em] text-[#111111]">
              {project.name}
            </h2>
          </Reveal>

          <motion.dl
            initial="hidden"
            whileInView="show"
            viewport={motionViewport}
            variants={staggerContainer}
            className="page-cell md:col-span-2 md:col-start-3"
          >
            {[
              { label: 'Role', value: project.role },
              { label: 'Year', value: project.year },
              { label: 'Note', value: project.note },
            ].map((row) => (
              <motion.div
                key={row.label}
                variants={staggerItem}
                className="grid grid-cols-1 gap-2 border-t border-[#111111] py-5 sm:grid-cols-[7rem_1fr] sm:gap-8"
              >
                <dt className="font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-[0.14em] text-[#6b6b6b]">
                  · {row.label}
                </dt>
                <dd className="font-sans text-[13px] font-medium uppercase leading-[1.7] tracking-[0.05em] text-[#111111] md:text-[15px]">
                  {row.value}
                </dd>
              </motion.div>
            ))}
            <div className="border-t border-[#111111] pt-8">
              <SiteLink
                href={project.url}
                target="_blank"
                rel="noreferrer"
                hit="default"
                label="Launch Website ↗"
                className="font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-[0.14em] text-[#111111]"
              />
            </div>
          </motion.dl>
        </div>
      </section>

      <ProjectGalleryGrid project={project} />

      <section className="section-shell relative min-h-[50vh] md:min-h-[60vh]">
        <div className="page-columns" aria-hidden />
        <a
          href={appHref(`/projects/${next.slug}`)}
          onClick={(e) => {
            e.preventDefault()
            navigate(`/projects/${next.slug}`)
          }}
          className="project-next-link group relative z-10 flex min-h-[50vh] w-full flex-col justify-center py-16 md:min-h-[60vh] md:py-20"
        >
          <div className="flex w-full items-center justify-between px-5 md:px-8">
            <span className="flex items-center gap-3 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.18em] text-[#6b6b6b]">
              <span className="block h-px w-5 bg-[#111111]" />
              Next Project
            </span>
            <span className="font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.18em] text-[#6b6b6b]">
              <span className="text-[#111111]">
                {String(((index + 1) % projects.length) + 1).padStart(2, '0')}
              </span>
              {' / '}
              {String(projects.length).padStart(2, '0')}
            </span>
          </div>

          <p className="project-next-title mt-10 w-full px-5 text-center font-[family-name:var(--font-brand)] text-[clamp(2.4rem,10vw,8rem)] font-extrabold uppercase tracking-[0.16em] text-[#111111] md:px-8">
            <SiteLinkText alwaysWide label={next.name} />
          </p>
        </a>
      </section>
    </article>
  )
}
