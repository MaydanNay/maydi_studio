import { useEffect, useCallback, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { isVideoSrc } from '../lib/media'
import { ProjectMedia } from './ProjectMedia'

type ProjectLightboxProps = {
  items: string[]
  index: number | null
  onClose: () => void
  onIndexChange: (index: number) => void
}

export function ProjectLightbox({ items, index, onClose, onIndexChange }: ProjectLightboxProps) {
  const open = index !== null && items.length > 0
  const current = open ? items[index!] : null
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])

  const go = useCallback(
    (dir: -1 | 1) => {
      if (index === null || items.length === 0) return
      const next = (index + dir + items.length) % items.length
      onIndexChange(next)
    },
    [index, items.length, onIndexChange],
  )

  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft') go(-1)
      if (e.key === 'ArrowRight') go(1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose, go])

  if (!mounted) return null

  return createPortal(
    <AnimatePresence>
      {open && current ? (
        <motion.div
          className="project-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Галерея проекта"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28 }}
        >
          <button
            type="button"
            className="project-lightbox__backdrop"
            aria-label="Закрыть"
            onClick={onClose}
          />

          <div className="project-lightbox__chrome">
            <p className="project-lightbox__count">
              {String((index ?? 0) + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
            </p>
            <button type="button" className="project-lightbox__close" onClick={onClose}>
              Закрыть
            </button>
          </div>

          {items.length > 1 ? (
            <>
              <button
                type="button"
                className="project-lightbox__nav project-lightbox__nav--prev"
                onClick={() => go(-1)}
                aria-label="Предыдущее"
              >
                ←
              </button>
              <button
                type="button"
                className="project-lightbox__nav project-lightbox__nav--next"
                onClick={() => go(1)}
                aria-label="Следующее"
              >
                →
              </button>
            </>
          ) : null}

          <motion.div
            key={current}
            className="project-lightbox__stage"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.02 }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
          >
            <ProjectMedia
              src={current}
              className="group project-lightbox__media"
              mediaClassName="project-lightbox__asset"
              controllable={isVideoSrc(current)}
            />
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  )
}
