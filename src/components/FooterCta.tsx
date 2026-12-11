import { motion } from 'framer-motion'
import butterflyFooter from '../assets/butterfly_footer.webp'
import { ContactsHover } from './ContactsHover'
import { SiteLink } from './SiteLink'
import { Brandify } from './Brand'
import { partnersRu } from '../i18n/partners.ru'
import { navigate, appHref } from '../lib/nav'
import { track } from '../lib/analytics'
import { MediaReveal, Reveal, motionViewport, staggerContainer, staggerItem } from './MotionText'

type FooterCtaProps = {
  onBookCall?: () => void
  /** Тёмный футер (канвас mimora labs) — пока только на страницах /partners. */
  tone?: 'light' | 'dark'
}

function FooterLink({
  href,
  label,
  external,
  dark,
}: {
  href: string
  label: string
  external?: boolean
  dark?: boolean
}) {
  return (
    <SiteLink
      href={appHref(href)}
      hit="default"
      label={`${label}${external ? ' ↗' : ''}`}
      {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
      onClick={(e) => {
        if (external || href.startsWith('http')) return
        e.preventDefault()
        navigate(href)
      }}
      className={`font-sans text-[12px] font-medium uppercase tracking-[0.06em] md:text-[13px] ${dark ? 'text-white/90' : 'text-[#111111]'}`}
    />
  )
}

export function FooterCta({ onBookCall, tone = 'light' }: FooterCtaProps) {
  const dark = tone === 'dark'
  const headClass = `mb-4 border-b pb-3 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.16em] ${
    dark ? 'border-white/12 text-white/40' : 'border-[#111111] text-[#6b6b6b]'
  }`
  const sections: {
    title: string
    links: { href: string; label: string; external?: boolean }[]
  }[] = [
    {
      title: 'Разделы',
      links: [
        { href: '#problem', label: 'Проблема' },
        { href: '#cases', label: 'Кейсы' },
        { href: '#partner-offer', label: 'Партнёрам' },
        { href: '/pricing', label: 'Тарифы' },
        { href: '#faq', label: 'FAQ' },
      ],
    },
    {
      title: 'mimora',
      links: [
        { href: 'https://labs.mimora.io', label: 'mimora Labs', external: true },
        { href: '/manifesto', label: 'Манифест' },
        { href: '/partners', label: partnersRu.nav.label },
        { href: 'https://zero.age.mimora.io', label: 'Zero Age', external: true },
      ],
    },
    {
      title: 'Документы',
      links: [
        { href: 'https://mimora.io/terms', label: 'Публичная оферта', external: true },
        { href: 'https://mimora.io/privacy', label: 'Конфиденциальность', external: true },
        { href: 'https://mimora.io/payment', label: 'Оплата и возврат', external: true },
        { href: 'https://support.mimora.io/', label: 'Справка', external: true },
      ],
    },
  ]

  return (
    <footer id="contact" className={`section-shell relative overflow-hidden${dark ? ' site-footer--dark' : ''}`}>
      {!dark && <div className="page-columns" aria-hidden />}

      <Reveal
        delay={0.08}
        y={20}
        className="relative z-20 mx-auto w-full max-w-[1400px] px-5 pt-16 pb-6 md:absolute md:inset-x-0 md:top-[20%] md:px-8 md:py-0"
      >
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={motionViewport}
          variants={staggerContainer}
          className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:grid-cols-4"
        >
          {sections.map((section) => (
            <motion.div key={section.title} variants={staggerItem} className="min-w-0">
              <p className={headClass}>
                <Brandify text={section.title} />
              </p>
              <ul className="flex flex-col gap-2.5">
                {section.links.map((link) => (
                  <li key={link.href + link.label}>
                    <FooterLink href={link.href} label={link.label} external={link.external} dark={dark} />
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}

          <motion.div
            variants={staggerItem}
            className="col-span-2 flex flex-col justify-between gap-6 sm:col-span-3 md:col-span-1"
          >
            <div>
              <p className={headClass}>
                Связь
              </p>
              <ContactsHover variant="footer" placement="bottom" />
              {onBookCall ? (
                <button
                  type="button"
                  onClick={() => {
                    track('footer_cta_clicked', { action: 'booking' })
                    onBookCall()
                  }}
                  className={`mt-4 border px-4 py-3 font-sans font-medium transition-opacity hover:opacity-85 ${
                    dark
                      ? 'rounded-[10px] border-[#f2f2f2] bg-[#f2f2f2] text-[14px] text-[#0b0b0c]'
                      : 'border-[#111111] bg-[#111111] text-[12px] uppercase tracking-[0.08em] text-[#f2f2f2]'
                  }`}
                >
                  Забронировать разбор
                </button>
              ) : null}
            </div>
            <p className={`font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.14em] ${dark ? 'text-white/40' : 'text-[#6b6b6b]'}`}>
              © 2026 <Brandify text="mimora" />
            </p>
          </motion.div>
        </motion.div>
      </Reveal>

      {dark ? (
        <div className="md:min-h-[46vh]" aria-hidden />
      ) : (
      <div className="relative z-[5] mx-auto flex w-full items-end justify-center md:min-h-[62vh]">
        <MediaReveal className="w-full">
          <img
            src={butterflyFooter}
            alt=""
            loading="lazy"
            decoding="async"
            className="pointer-events-none w-full max-w-none translate-y-[32%] select-none object-contain object-bottom md:translate-y-[58%]"
            draggable={false}
            aria-hidden
          />
        </MediaReveal>
      </div>
      )}
    </footer>
  )
}
