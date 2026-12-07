import { useEffect, useState, type FormEvent } from 'react'
import { Loader2 } from 'lucide-react'
import { partnersRu as T } from '../../i18n/partners.ru'
import { submitPartnerLead } from '../../lib/leads'
import { track } from '../../lib/analytics'
import type { PartnerMode } from './usePartnerMode'

type Role = 'freelancer' | 'agency' | 'other'
type Interest = 'referral' | 'resale' | 'both'

const PRIVACY_HREF = 'https://mimora.io/privacy'
const TELEGRAM_URL = 'https://t.me/MaydanMR'

const labelClass =
  'mb-3 block font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.16em] text-[#6b6b6b]'
const fieldClass =
  'w-full bg-transparent font-sans text-[14px] text-[#111111] placeholder:text-[#111111]/35 focus:outline-none disabled:opacity-50 md:text-[15px]'

export function PartnerApplyForm({ mode }: { mode: PartnerMode }) {
  // Модель страницы подставляется в «Какая модель интересует»; человек может выбрать другую или «Обе».
  const [role, setRole] = useState<Role>('freelancer')
  const [interest, setInterest] = useState<Interest>(mode)
  const [touchedInterest, setTouchedInterest] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!touchedInterest) setInterest(mode)
  }, [mode, touchedInterest])

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const name = String(form.get('name') ?? '').trim()
    const contact = String(form.get('contact') ?? '').trim()
    const about = String(form.get('about') ?? '').trim()
    const website = String(form.get('website') ?? '')
    const consent = form.get('consent') === 'on'

    if (contact.length < 2) return setError(T.form.errorContact)
    if (!consent) return setError(T.form.errorConsent)

    setError(null)
    setSubmitting(true)
    submitPartnerLead({
      name,
      contact,
      role: T.form.roles[role],
      mode: interest,
      note: about || undefined,
      website,
    })
      .then(() => {
        track('partners_lead_submit', { mode: interest, role })
        setDone(true)
      })
      .catch((err: unknown) => {
        const message = err instanceof Error ? err.message : ''
        setError(message.startsWith('rate_limited') || message === 'http_429' ? T.form.errorRate : T.form.errorGeneric)
      })
      .finally(() => setSubmitting(false))
  }

  if (done) {
    return (
      <p
        className="max-w-[40ch] font-[family-name:var(--font-brand)] text-[clamp(1.25rem,3vw,1.75rem)] leading-[1.2] tracking-[-0.03em] text-[#111111]"
        role="status"
        data-testid="apply-success"
      >
        {T.form.success}
      </p>
    )
  }

  return (
    <form onSubmit={onSubmit} className="space-y-7" noValidate data-testid="apply-form">
      <div>
        <label htmlFor="partner-name" className={labelClass}>
          {T.form.name}
        </label>
        <div className="border-b border-[#111111] pb-3">
          <input
            id="partner-name"
            name="name"
            required
            autoComplete="name"
            disabled={submitting}
            placeholder={T.form.namePlaceholder}
            className={fieldClass}
          />
        </div>
      </div>

      <div>
        <label htmlFor="partner-contact" className={labelClass}>
          {T.form.contact}
        </label>
        <div className="border-b border-[#111111] pb-3">
          <input
            id="partner-contact"
            name="contact"
            required
            disabled={submitting}
            placeholder={T.form.contactPlaceholder}
            className={fieldClass}
          />
        </div>
      </div>

      <fieldset>
        <legend className={labelClass}>{T.form.role}</legend>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(T.form.roles) as Role[]).map((id) => (
            <label
              key={id}
              className={`cursor-pointer border px-4 py-2.5 font-sans text-[13px] font-medium transition-colors ${
                role === id ? 'border-[#111111] bg-[#111111] text-[#f2f2f2]' : 'border-[#111111]/30 text-[#111111]'
              }`}
            >
              <input
                type="radio"
                name="role"
                value={id}
                checked={role === id}
                onChange={() => setRole(id)}
                className="sr-only"
              />
              {T.form.roles[id]}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className={labelClass}>{T.form.interest}</legend>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(T.form.interests) as Interest[]).map((id) => (
            <label
              key={id}
              className={`cursor-pointer border px-4 py-2.5 font-sans text-[13px] font-medium transition-colors ${
                interest === id ? 'border-[#111111] bg-[#111111] text-[#f2f2f2]' : 'border-[#111111]/30 text-[#111111]'
              }`}
            >
              <input
                type="radio"
                name="interest"
                value={id}
                checked={interest === id}
                onChange={() => {
                  setTouchedInterest(true)
                  setInterest(id)
                }}
                className="sr-only"
              />
              {T.form.interests[id]}
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="partner-about" className={labelClass}>
          {T.form.about}
        </label>
        <div className="border-b border-[#111111] pb-3">
          <textarea
            id="partner-about"
            name="about"
            rows={3}
            maxLength={1000}
            disabled={submitting}
            placeholder={T.form.aboutPlaceholder}
            className={`${fieldClass} resize-none`}
          />
        </div>
      </div>

      {/* Ловушка для ботов: человек поле не видит. */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <label className="flex items-start gap-3 font-sans text-[13px] leading-snug text-[#111111]/70">
        <input type="checkbox" name="consent" required className="mt-0.5 h-4 w-4 accent-[#111111]" />
        <span>
          {T.form.consent}{' '}
          <a href={PRIVACY_HREF} className="underline underline-offset-2" target="_blank" rel="noreferrer">
            {T.form.consentLink}
          </a>
        </span>
      </label>

      {error && (
        <p className="font-[family-name:var(--font-jetbrains)] text-[11px] leading-relaxed text-[#8a3a3a]" role="alert">
          {error}{' '}
          {error === T.form.errorGeneric && (
            <a href={TELEGRAM_URL} className="underline" target="_blank" rel="noreferrer">
              @MaydanMR
            </a>
          )}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full items-center justify-center gap-2 bg-[#111111] px-4 py-3.5 text-[12px] font-medium uppercase tracking-[0.08em] text-[#f2f2f2] transition-opacity hover:opacity-80 focus:outline-none disabled:opacity-50 md:w-auto md:min-w-[16rem]"
      >
        {submitting ? (
          <>
            <Loader2 size={15} className="animate-spin" strokeWidth={1.5} />
            {T.form.sending}
          </>
        ) : (
          T.form.submit
        )}
      </button>
    </form>
  )
}
