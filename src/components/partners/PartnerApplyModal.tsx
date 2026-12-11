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
            className="p-scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: motionEase }}
            onClick={() => setOpen(false)}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="partner-modal-title"
            className="p-modal"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.2, ease: motionEase }}
          >
            <div className="px-6 py-6 md:px-8 md:py-8">
              <div className="mb-6 flex items-start justify-between gap-6">
                <h2
                  id="partner-modal-title"
                  className="partners-title text-[1.5rem]"
                >
                  {T.form.modalTitle}
                </h2>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="p-icon-btn p-icon-btn--plain -mr-2 -mt-1"
                  aria-label={T.form.close}
                >
                  <X size={18} strokeWidth={1.5} />
                </button>
              </div>
              <p className="partners-body mb-7 text-[14px]">{T.form.lead}</p>
              <PartnerApplyForm mode={mode} />
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
