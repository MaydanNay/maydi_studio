import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { partnersRu as T } from '../../i18n/partners.ru'
import { motionEase } from '../MotionText'
import { PartnerApplyForm } from './PartnerApplyForm'
import type { PartnerMode } from './usePartnerMode'

const OPEN_EVENT = 'partner:apply'

/** Открыть модалку заявки из любой кнопки на партнёрских страницах. */
export function openPartnerApply() {
  window.dispatchEvent(new Event(OPEN_EVENT))
}

export function PartnerApplyModal({ mode }: { mode: PartnerMode }) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onOpen = () => setOpen(true)
    window.addEventListener(OPEN_EVENT, onOpen)
    return () => window.removeEventListener(OPEN_EVENT, onOpen)
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8">
          <motion.div
            className="absolute inset-0 bg-[#111111]/45"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: motionEase }}
            onClick={() => setOpen(false)}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="partner-modal-title"
            className="relative max-h-full w-full max-w-xl overflow-y-auto border border-[#111111] bg-[#f2f2f2] text-[#111111]"
            initial={{ opacity: 0, y: 28, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: 16, filter: 'blur(4px)' }}
            transition={{ duration: 0.4, ease: motionEase }}
          >
            <div className="px-5 py-7 md:px-8 md:py-9">
              <div className="mb-6 flex items-start justify-between gap-6">
                <h2
                  id="partner-modal-title"
                  className="font-sans text-[clamp(1.3rem,3vw,1.9rem)] font-medium uppercase leading-[1.1] tracking-[0.04em]"
                >
                  {T.form.modalTitle}
                </h2>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="shrink-0 text-[#6b6b6b] transition-opacity hover:opacity-55 focus:outline-none"
                  aria-label={T.form.close}
                >
                  <X size={18} strokeWidth={1.5} />
                </button>
              </div>
              <p className="partners-body mb-8 text-[14px]">{T.form.lead}</p>
              <PartnerApplyForm mode={mode} />
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
