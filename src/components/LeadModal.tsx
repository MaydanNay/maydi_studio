import { useEffect, useState } from 'react'
import { X, Loader2 } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { submitLead, telegramLeadUrl, type LeadContext, type LeadPayload } from '../lib/leads'
import { track } from '../lib/analytics'
import { SiteLink } from './SiteLink'
import { Brandify } from './Brand'
import { motionEase } from './MotionText'

type LeadModalProps = {
  open: boolean
  onClose: () => void
  context?: LeadContext | null
}

export function LeadModal({ open, onClose, context }: LeadModalProps) {
  const [submitting, setSubmitting] = useState(false)
  const [failed, setFailed] = useState(false)
  /** Последняя отправленная заявка: из неё собирается ссылка на Telegram. */
  const [sent, setSent] = useState<LeadPayload | null>(null)
  const [done, setDone] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  useEffect(() => {
    if (!open) return
    setFailed(false)
    setSent(null)
    setDone(false)
  }, [open])

  const fromRoast = context?.source === 'ai_roaster'
  const fromPartner = context?.source === 'partner'
  const selectedPlan = context?.plan

  return (
    <AnimatePresence>
      {open && (
        <div className="lead-modal fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8">
          <motion.div
            className="absolute inset-0 bg-[#111111]/45"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: motionEase }}
            onClick={onClose}
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="lead-modal-title"
            className="lead-modal__panel relative w-full max-w-xl overflow-hidden border border-[#111111] bg-[#f2f2f2] text-[#111111]"
            initial={{ opacity: 0, y: 28, skewY: 1.2, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, skewY: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: 16, filter: 'blur(4px)' }}
            transition={{ duration: 0.45, ease: motionEase }}
          >
            <div className="page-columns pointer-events-none absolute inset-0 opacity-50" aria-hidden />
            <div className="lead-modal__grain pointer-events-none absolute inset-0" aria-hidden />

            <div className="relative z-10 px-5 py-7 md:px-8 md:py-9">
              <div className="mb-8 flex items-start justify-between gap-6">
                <p className="font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.2em] text-[#6b6b6b]">
                  {fromRoast ? 'Post-Roast · Strategic Call' : fromPartner ? 'Партнёрам · mimora' : selectedPlan ? `Тариф · ${selectedPlan}` : 'Strategic Call'}
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="shrink-0 text-[#6b6b6b] transition-opacity hover:opacity-55 focus:outline-none"
                  aria-label="Закрыть"
                >
                  <X size={18} strokeWidth={1.5} />
                </button>
              </div>

              <h2
                id="lead-modal-title"
                className="mb-4 max-w-[18ch] font-sans text-[clamp(1.45rem,3.4vw,2.15rem)] font-medium uppercase leading-[1.05] tracking-[0.04em] text-[#111111]"
              >
                {fromRoast
                  ? 'Разберём эти возражения на созвоне'
                  : fromPartner
                    ? 'Обсудить партнёрство'
                    : selectedPlan
                      ? `Подключить тариф ${selectedPlan}`
                      : 'Забронировать стратегический разбор'}
              </h2>
              <p className="mb-8 max-w-[34rem] font-sans text-[12px] font-medium uppercase leading-[1.7] tracking-[0.06em] text-[#111111] md:text-[13px]">
                <Brandify
                  text={
                    fromRoast
                      ? '15 мин. Разберём дыры из AI-прожарки и что править в оффере до запуска трафика.'
                      : fromPartner
                        ? '15 мин. Расскажем о долях с подписок, условиях для агентств и поддержке. Оставь контакт — ответим в Telegram.'
                      : selectedPlan
                        ? '15 мин. Подключим тариф и соберём первый тест под твой объём.'
                        : 'Стратегический разбор · 15 мин. Разбор материала, формат теста в mimora и следующий шаг до рекламы.'
                  }
                />
              </p>
              {!fromRoast && !fromPartner && !selectedPlan ? (
                <ul className="mb-8 grid gap-2 border border-[#111111] bg-[#f2f2f2] p-4 font-sans text-[12px] uppercase leading-[1.5] tracking-[0.04em] text-[#111111] md:grid-cols-3 md:gap-3 md:p-5 md:text-[11px]">
                  <li>
                    <span className="mb-1 block font-[family-name:var(--font-jetbrains)] text-[9px] tracking-[0.14em] text-[#6b6b6b]">
                      01
                    </span>
                    Разбор материала
                  </li>
                  <li>
                    <span className="mb-1 block font-[family-name:var(--font-jetbrains)] text-[9px] tracking-[0.14em] text-[#6b6b6b]">
                      02
                    </span>
                    Формат теста
                  </li>
                  <li>
                    <span className="mb-1 block font-[family-name:var(--font-jetbrains)] text-[9px] tracking-[0.14em] text-[#6b6b6b]">
                      03
                    </span>
                    Следующий шаг
                  </li>
                </ul>
              ) : null}

              {fromRoast && context?.objectionTitles && context.objectionTitles.length > 0 && (
                <div className="mb-8 border border-[#111111] bg-[#f2f2f2] p-4 md:p-5">
                  <p className="mb-3 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.16em] text-[#6b6b6b]">
                    roast attached · {context.roastSource || 'offer'}
                  </p>
                  <ul className="flex flex-col gap-2">
                    {context.objectionTitles.map((title, i) => (
                      <li
                        key={title}
                        className="font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-[0.06em] text-[#111111]"
                      >
                        {String(i + 1).padStart(2, '0')} · {title}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {done && sent ? (
                <div role="status" data-testid="lead-success">
                  <p className="mb-3 font-sans text-[18px] font-medium text-[#111111]">Заявка принята</p>
                  <p className="font-sans text-[14px] leading-relaxed text-[#111111]">
                    Напишем тебе: {sent.contact}. Хочешь быстрее —{' '}
                    <a href={telegramLeadUrl(sent)} target="_blank" rel="noreferrer" className="underline underline-offset-2">
                      напиши нам в Telegram
                    </a>
                    .
                  </p>
                </div>
              ) : (
              <form
                className="flex flex-col gap-7"
                onSubmit={(e) => {
                  e.preventDefault()
                  const form = e.currentTarget
                  const data = new FormData(form)
                  const name = String(data.get('name') || '').trim()
                  const contact = String(data.get('contact') || '').trim()
                  if (!name || !contact) return

                  setSubmitting(true)
                  setFailed(false)
                  const payload: LeadPayload = {
                    name,
                    contact,
                    source: context?.source || 'booking',
                    roast_source: context?.roastSource,
                    objection_titles: context?.objectionTitles,
                    niche: context?.niche,
                    buyer_role: context?.buyerRole,
                    plan: context?.plan,
                  }
                  setSent(payload)
                  submitLead(payload)
                    .then(() => {
                      track('lead_submitted', {
                        source: context?.source || 'booking',
                        plan: context?.plan,
                        niche: context?.niche,
                      })
                      setDone(true)
                    })
                    .catch(() => setFailed(true))
                    .finally(() => setSubmitting(false))
                }}
              >
                <div>
                  <label
                    htmlFor="lead-name"
                    className="mb-3 block font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.16em] text-[#6b6b6b]"
                  >
                    Имя
                  </label>
                  <div className="border-b border-[#111111] pb-3">
                    <input
                      id="lead-name"
                      name="name"
                      required
                      maxLength={120}
                      disabled={submitting}
                      placeholder="Майдан"
                      className="w-full bg-transparent font-sans text-[14px] text-[#111111] placeholder:text-[#111111]/35 focus:outline-none disabled:opacity-50 md:text-[15px]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="lead-contact"
                    className="mb-3 block font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.16em] text-[#6b6b6b]"
                  >
                    Telegram / WhatsApp
                  </label>
                  <div className="border-b border-[#111111] pb-3">
                    <input
                      id="lead-contact"
                      name="contact"
                      required
                      minLength={2}
                      maxLength={200}
                      disabled={submitting}
                      placeholder="@MaydanMR / +77024383624"
                      className="w-full bg-transparent font-sans text-[14px] text-[#111111] placeholder:text-[#111111]/35 focus:outline-none disabled:opacity-50 md:text-[15px]"
                    />
                  </div>
                </div>

                {failed && sent && (
                  <p
                    className="font-[family-name:var(--font-jetbrains)] text-[11px] leading-relaxed text-[#8a3a3a]"
                    role="alert"
                  >
                    Заявка не отправилась. Попробуй ещё раз или{' '}
                    <a href={telegramLeadUrl(sent)} target="_blank" rel="noreferrer" className="underline underline-offset-2">
                      отправь её в Telegram
                    </a>
                    : текст уже готов.
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 bg-[#111111] px-4 py-3.5 text-[12px] font-medium uppercase tracking-[0.08em] text-[#f2f2f2] transition-opacity hover:opacity-80 focus:outline-none disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <Loader2 size={15} className="animate-spin" strokeWidth={1.5} />
                      Отправка…
                    </>
                  ) : (
                    'Отправить заявку'
                  )}
                </button>
              </form>
              )}

              <p className="mt-8 border-t border-[#111111] pt-5 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase leading-relaxed tracking-[0.12em] text-[#6b6b6b]">
                Или напрямую:{' '}
                <SiteLink
                  href="https://t.me/MaydanMR"
                  target="_blank"
                  rel="noreferrer"
                  hit="none"
                  label="@MaydanMR"
                  className="text-[#111111]"
                />
                {' · '}
                <SiteLink
                  href="https://t.me/chmahustle"
                  target="_blank"
                  rel="noreferrer"
                  hit="none"
                  label="@chmahustle"
                  className="text-[#111111]"
                />
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
