import { useEffect, useState } from 'react'
import { Loader2, X } from 'lucide-react'

const STORAGE_KEY = 'mimora_roast_contact'

export function hasRoastContact(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

export function markRoastContact() {
  try {
    window.localStorage.setItem(STORAGE_KEY, '1')
  } catch {
    /* без хранилища спросим снова, это безопасно */
  }
}

type Props = {
  open: boolean
  onClose: () => void
  onSubmit: (name: string, contact: string) => Promise<void>
}

/** «Куда отправить результат»: имя и контакт перед первым запуском прожарки. */
export function RoastContactModal({ open, onClose, onSubmit }: Props) {
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onClose()
      }
    }
    document.addEventListener('keydown', onKey, true)
    return () => document.removeEventListener('keydown', onKey, true)
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[#111111]/45" onClick={onClose} aria-hidden />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="roast-contact-title"
        className="relative w-full max-w-md border border-[#111111] bg-[#f2f2f2] px-5 py-7 text-[#111111] md:px-8 md:py-9"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Закрыть"
          className="absolute right-4 top-4 text-[#6b6b6b] transition-opacity hover:opacity-55"
        >
          <X size={18} strokeWidth={1.5} />
        </button>
        <h2
          id="roast-contact-title"
          className="mb-3 pr-8 font-sans text-[clamp(1.3rem,3vw,1.7rem)] font-medium uppercase leading-[1.05] tracking-[0.04em]"
        >
          Куда отправить результат?
        </h2>
        <p className="mb-7 font-sans text-[12px] font-medium uppercase leading-[1.7] tracking-[0.06em] text-[#6b6b6b]">
          Оставьте контакт: пришлём отчёт и, если нужно, поможем с правками. Прожарка запустится сразу.
        </p>
        <form
          className="flex flex-col gap-6"
          onSubmit={(e) => {
            e.preventDefault()
            const data = new FormData(e.currentTarget)
            const name = String(data.get('name') || '').trim()
            const contact = String(data.get('contact') || '').trim()
            if (!name || !contact) return
            setSubmitting(true)
            void onSubmit(name, contact).finally(() => setSubmitting(false))
          }}
        >
          {[
            { id: 'roast-contact-name', name: 'name', label: 'Имя', placeholder: 'Как к вам обращаться' },
            { id: 'roast-contact-contact', name: 'contact', label: 'Telegram / WhatsApp', placeholder: '@username / +7…' },
          ].map((f) => (
            <div key={f.id}>
              <label
                htmlFor={f.id}
                className="mb-3 block font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.16em] text-[#6b6b6b]"
              >
                {f.label}
              </label>
              <div className="border-b border-[#111111] pb-3">
                <input
                  id={f.id}
                  name={f.name}
                  required
                  disabled={submitting}
                  placeholder={f.placeholder}
                  className="w-full bg-transparent font-sans text-[14px] text-[#111111] placeholder:text-[#111111]/35 focus:outline-none disabled:opacity-50"
                />
              </div>
            </div>
          ))}
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 bg-[#111111] px-4 py-3.5 text-[12px] font-medium uppercase tracking-[0.08em] text-[#f2f2f2] transition-opacity hover:opacity-80 disabled:opacity-50"
          >
            {submitting ? (
              <>
                <Loader2 size={15} className="animate-spin" strokeWidth={1.5} />
                Запускаем…
              </>
            ) : (
              'Отправить и запустить прожарку'
            )}
          </button>
        </form>
      </div>
    </div>
  )
}
