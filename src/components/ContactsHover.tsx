import { useEffect, useId, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Mail, Phone, Plus, X } from 'lucide-react'
import { SiteLink, SiteLinkText } from './SiteLink'

export const FOUNDERS = [
  {
    name: 'Найманов Майдан',
    telegram: 'MaydanMR',
    phone: '+77024383624',
    email: 'donttouchegoista@gmail.com',
  },
  {
    name: 'Бушанская Диана',
    telegram: 'chmahustle',
    phone: '+77470470059',
    email: 'diana.bush.bd@gmail.com',
  },
] as const

type ContactsHoverProps = {
  variant?: 'nav' | 'footer' | 'text'
  className?: string
  placement?: 'top' | 'bottom'
  label?: string
}

const linkClass =
  'inline-flex items-center gap-2 font-sans text-[12px] font-medium uppercase tracking-[0.06em] text-[#111111] md:text-[13px]'

const navTriggerClass =
  'site-link site-link--nav inline-flex items-center gap-1 font-[family-name:var(--font-brand)] text-xs font-light tracking-tight text-white'

const drawerEase = [0.22, 1, 0.36, 1] as const

function FoundersPanel({ className = '' }: { className?: string }) {
  return (
    <div className={className}>
      <p className="mb-5 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.14em] text-[#6b6b6b]">
        фаундеры · direct
      </p>

      <ul className="space-y-6">
        {FOUNDERS.map((person) => (
          <li
            key={person.telegram}
            className="border-t border-[#111111] pt-5 first:border-t-0 first:pt-0"
          >
            <p className="mb-3 font-sans text-[13px] font-medium uppercase tracking-[0.06em] text-[#111111] md:text-[14px]">
              {person.name}
            </p>
            <div className="flex flex-col gap-2.5">
              <SiteLink
                href={`https://t.me/${person.telegram}`}
                target="_blank"
                rel="noreferrer"
                hit="none"
                className={linkClass}
              >
                <span className="font-[family-name:var(--font-jetbrains)] text-[10px] tracking-[0.12em] text-[#6b6b6b]">
                  TG
                </span>
                <SiteLinkText label={`@${person.telegram}`} />
              </SiteLink>
              <SiteLink href={`tel:${person.phone}`} hit="none" className={linkClass}>
                <Phone size={11} className="shrink-0 text-[#6b6b6b]" strokeWidth={1.5} />
                <SiteLinkText label={person.phone} />
              </SiteLink>
              <SiteLink
                href={`mailto:${person.email}`}
                hit="none"
                className={`${linkClass} break-all`}
              >
                <Mail size={11} className="shrink-0 text-[#6b6b6b]" strokeWidth={1.5} />
                <SiteLinkText label={person.email} />
              </SiteLink>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

function ContactsDrawer({
  open,
  panelId,
  onClose,
}: {
  open: boolean
  panelId: string
  onClose: () => void
}) {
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
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (typeof document === 'undefined') return null

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="contacts-drawer-root">
          <motion.button
            type="button"
            aria-label="Закрыть контакты"
            className="contacts-drawer__backdrop fixed inset-0 z-[110] cursor-default bg-[#111111]/15"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: drawerEase }}
            onClick={onClose}
          />

          <motion.aside
            id={panelId}
            role="dialog"
            aria-modal="true"
            aria-label="Контакты фаундеров"
            className="contacts-drawer fixed inset-y-0 right-0 z-[120] flex w-[min(100vw-1.25rem,22rem)] flex-col border-l border-[#111111] bg-[#f2f2f2] sm:w-[min(42vw,26rem)]"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.34, ease: drawerEase }}
          >
            <div className="page-columns pointer-events-none absolute inset-0 opacity-40" aria-hidden />

            <div className="relative flex min-h-0 flex-1 flex-col overflow-y-auto px-5 py-6 md:px-8 md:py-8">
              <div className="mb-8 flex items-start justify-between gap-4 border-b border-[#111111] pb-5">
                <div>
                  <p className="mb-2 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.14em] text-[#6b6b6b]">
                    maydiStudio
                  </p>
                  <h2 className="font-sans text-[clamp(1.45rem,4vw,2rem)] font-medium uppercase leading-[1.02] tracking-[0.04em] text-[#111111]">
                    Связь
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Закрыть"
                  className="contacts-drawer__close inline-flex h-8 w-8 shrink-0 items-center justify-center border border-[#111111] text-[#111111] transition-colors hover:bg-[#111111] hover:text-[#f2f2f2]"
                >
                  <X size={14} strokeWidth={1.5} />
                </button>
              </div>

              <FoundersPanel className="flex-1" />

              <p className="mt-10 font-sans text-[11px] font-medium uppercase tracking-[0.08em] text-[#6b6b6b] md:text-[12px]">
                без регистрации · ответим в течение дня
              </p>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  )
}

export function ContactsHover({
  variant = 'footer',
  className = '',
  label = 'Контакты',
}: ContactsHoverProps) {
  const [open, setOpen] = useState(false)
  const panelId = useId()

  const close = () => setOpen(false)

  const rootClass =
    variant === 'footer' ? `relative block w-full ${className}` : `relative inline-flex ${className}`

  const triggerLabel = variant === 'footer' ? (open ? 'свернуть' : 'контакты') : label

  return (
    <>
      <div className={rootClass}>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={variant === 'nav' ? panelId : undefined}
          aria-haspopup={variant === 'nav' ? 'dialog' : undefined}
          aria-label={open ? 'Закрыть контакты' : 'Открыть контакты'}
          onClick={() => setOpen((v) => !v)}
          className={
            variant === 'nav'
              ? navTriggerClass
              : variant === 'footer'
                ? 'group inline-flex items-center gap-2.5 text-left'
                : 'group inline-flex items-center gap-2 text-left'
          }
        >
          {variant === 'footer' ? (
            <>
              <span className={`contacts-trigger${open ? ' contacts-trigger--open' : ''}`}>
                <span className="contacts-trigger__corners" aria-hidden />
                <Plus size={14} strokeWidth={1.5} className="contacts-trigger__plus" />
              </span>
              <span className="font-sans text-[12px] font-medium uppercase tracking-[0.06em] text-[#111111] md:text-[13px]">
                <SiteLinkText label={triggerLabel} />
              </span>
            </>
          ) : (
            <SiteLinkText label={triggerLabel} alwaysWide />
          )}
        </button>

        {variant === 'footer' && (
          <AnimatePresence>
            {open && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.22, ease: drawerEase }}
                className="overflow-hidden"
              >
                <FoundersPanel className="mt-4 border-t border-[#111111] pt-4" />
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>

      {variant === 'nav' && (
        <ContactsDrawer open={open} panelId={panelId} onClose={close} />
      )}
    </>
  )
}
