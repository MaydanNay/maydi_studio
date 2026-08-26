import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { MediaReveal, Reveal, motionEase, motionViewport } from './MotionText'
import { ProjectLightbox } from './ProjectLightbox'
import { ProjectMedia } from './ProjectMedia'
import { SiteLink } from './SiteLink'
import type { Project } from '../lib/projects'

type ProjectGalleryGridProps = {
  project: Project
}

const exitEase = [0.4, 0, 1, 1] as const

/**
 * Headline lines with page-bg fill.
 * Over the photo the fill covers it (= cutout). Over the page bg it's invisible.
 */
function HighlightHeadline({ lines }: { lines: string[] }) {
  return (
    <h2 className="project-highlight" aria-label={lines.join(' ')}>
      {lines.map((line, i) => (
        <motion.span
          key={`${line}-${i}`}
          className={`project-highlight__line project-highlight__line--${Math.min(i + 1, 3)}`}
          initial="hidden"
          whileInView="show"
          viewport={{ ...motionViewport, amount: 0.2 }}
          variants={{
            hidden: {
              opacity: 0,
              x: -28,
              filter: 'blur(6px)',
              transition: { duration: 0.4, ease: exitEase },
            },
            show: {
              opacity: 1,
              x: 0,
              filter: 'blur(0px)',
              transition: {
                duration: 0.75,
                delay: 0.18 + i * 0.12,
                ease: motionEase,
              },
            },
          }}
        >
          {line}
        </motion.span>
      ))}
    </h2>
  )
}

function GallerySlot({
  src,
  aspectClass,
  onOpen,
}: {
  src: string
  aspectClass: string
  onOpen: () => void
}) {
  return (
    <button
      type="button"
      className="project-gallery-trigger group relative block h-full w-full overflow-hidden text-left"
      onClick={onOpen}
      aria-label="Открыть в галерее"
    >
      <ProjectMedia
        src={src}
        className="h-full w-full"
        mediaClassName={`${aspectClass} w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]`}
        controllable={false}
      />
      <span className="project-gallery-trigger__hint" aria-hidden>
        [увеличить]
      </span>
    </button>
  )
}

export function ProjectGalleryGrid({ project }: ProjectGalleryGridProps) {
  const items = useMemo(
    () => (project.gallery.length > 0 ? project.gallery : project.hero ? [project.hero] : []),
    [project.gallery, project.hero],
  )
  const visible = items.slice(0, 3)
  const [m1, m2, m3] = [visible[0], visible[1] ?? null, visible[2] ?? null]
  const [textTop, textBottom] = project.galleryText
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  if (!m1) return null

  const openAt = (src: string) => {
    const i = items.indexOf(src)
    setLightboxIndex(i >= 0 ? i : 0)
  }

  return (
    <section className="section-shell relative">
      <div className="page-columns" aria-hidden />
      <div className="project-gallery-grid page-grid relative z-10 py-12 md:py-20">
        <div className="project-gallery-hero relative md:col-span-4 md:col-start-1">
          <div className="project-gallery-photo overflow-hidden md:w-1/2">
            <motion.div
              initial="hidden"
              whileInView="show"
              viewport={{ ...motionViewport, amount: 0.25 }}
              variants={{
                hidden: {
                  opacity: 0,
                  clipPath: 'inset(12% 12% 12% 12%)',
                  transition: { duration: 0.45, ease: exitEase },
                },
                show: {
                  opacity: 1,
                  clipPath: 'inset(0% 0% 0% 0%)',
                  transition: { duration: 1.05, delay: 0.04, ease: motionEase },
                },
              }}
            >
              <GallerySlot src={m1} aspectClass="aspect-[16/10]" onOpen={() => openAt(m1)} />
            </motion.div>
          </div>

          <div className="project-highlight-wrap">
            <HighlightHeadline lines={project.headlineLines} />
          </div>
        </div>

        <Reveal
          delay={0.1}
          className="project-gallery-text md:col-span-2 md:col-start-1 md:row-span-2 md:row-start-2"
        >
          <div>
            <p className="mb-5 font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-[0.14em] text-[#6b6b6b]">
              [информация]
            </p>
            <div className="flex flex-col gap-6">
              <p className="project-body">{textTop}</p>
              <p className="project-body">{textBottom}</p>
            </div>
          </div>
          <p className="mt-10 md:mt-0">
            <SiteLink
              href={project.url}
              target="_blank"
              rel="noreferrer"
              hit="default"
              label={`· ${project.url.replace(/^https?:\/\//, '')}`}
              className="font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-[0.12em] text-[#6b6b6b]"
            />
          </p>
        </Reveal>

        {m2 ? (
          <MediaReveal
            delay={0.14}
            className="project-gallery-photo project-gallery-photo--mid md:col-span-1 md:col-start-3 md:row-start-2"
          >
            <GallerySlot src={m2} aspectClass="aspect-video" onOpen={() => openAt(m2)} />
          </MediaReveal>
        ) : null}

        {m3 ? (
          <MediaReveal
            delay={0.22}
            className="project-gallery-photo md:col-span-2 md:col-start-3 md:row-start-3"
          >
            <GallerySlot src={m3} aspectClass="aspect-video" onOpen={() => openAt(m3)} />
          </MediaReveal>
        ) : null}
      </div>

      <ProjectLightbox
        items={items}
        index={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onIndexChange={setLightboxIndex}
      />
    </section>
  )
}
