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

const labelClass = 'p-label'
const fieldClass = 'p-input'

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
        className="p-heading max-w-[40ch] text-[1.25rem] leading-[1.35]"
        role="status"
        data-testid="apply-success"
      >
        {T.form.success}
      </p>
    )
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6" noValidate data-testid="apply-form">
      <div>
        <label htmlFor="partner-name" className={labelClass}>
          {T.form.name}
        </label>
        <div>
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
        <div>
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
              className="p-option"
              data-checked={role === id}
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
              className="p-option"
              data-checked={interest === id}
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
        <div>
          <textarea
            id="partner-about"
            name="about"
            rows={3}
            maxLength={1000}
            disabled={submitting}
            placeholder={T.form.aboutPlaceholder}
            className={fieldClass}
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

      <label className="flex items-start gap-3 text-[13px] leading-snug text-[var(--text-2)]">
        <input type="checkbox" name="consent" required className="mt-0.5 h-4 w-4 accent-[var(--accent)]" />
        <span>
          {T.form.consent}{' '}
          <a href={PRIVACY_HREF} className="underline underline-offset-2" target="_blank" rel="noreferrer">
            {T.form.consentLink}
          </a>
        </span>
      </label>

      {error && (
        <p className="text-[13px] leading-relaxed text-[var(--danger)]" role="alert">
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
        className="partners-cta partners-cta--solid w-full md:w-auto md:min-w-[14rem]"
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
