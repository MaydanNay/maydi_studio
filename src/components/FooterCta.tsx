import { motion } from 'framer-motion'
import butterflyFooter from '../assets/butterfly_footer.webp'
import { ContactsHover } from './ContactsHover'
import { SiteLink } from './SiteLink'
import { Brandify } from './Brand'
import { partnersRu } from '../i18n/partners.ru'
import { navigate, appHref, siteHref } from '../lib/nav'
import { track } from '../lib/analytics'
import { MediaReveal, Reveal, motionViewport, staggerContainer, staggerItem } from './MotionText'

type FooterCtaProps = {
  onBookCall?: () => void
}

function FooterLink({
  href,
  label,
  external,
}: {
  href: string
  label: string
  external?: boolean
}) {
  return (
    <SiteLink
      href={appHref(siteHref(href))}
      hit="default"
      label={`${label}${external ? ' ↗' : ''}`}
      {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
      onClick={(e) => {
        if (external || href.startsWith('http')) return
        e.preventDefault()
        navigate(siteHref(href))
      }}
      className="font-sans text-[12px] font-medium uppercase tracking-[0.06em] text-[#111111] md:text-[13px]"
    />
  )
}

export function FooterCta({ onBookCall }: FooterCtaProps) {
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
        { href: '/why-it-works', label: 'Почему это работает' },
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
    <footer id="contact" className="section-shell relative overflow-hidden">
      <div className="page-columns" aria-hidden />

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
              <p className="mb-4 border-b border-[#111111] pb-3 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.16em] text-[#6b6b6b]">
                <Brandify text={section.title} />
              </p>
              <ul className="flex flex-col gap-2.5">
                {section.links.map((link) => (
                  <li key={link.href + link.label}>
                    <FooterLink href={link.href} label={link.label} external={link.external} />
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
              <p className="mb-4 border-b border-[#111111] pb-3 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.16em] text-[#6b6b6b]">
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
                  className="mt-4 border border-[#111111] bg-[#111111] px-4 py-3 font-sans text-[12px] font-medium uppercase tracking-[0.08em] text-[#f2f2f2] transition-opacity hover:opacity-85"
                >
                  Забронировать разбор
                </button>
              ) : null}
            </div>
            <p className="font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.14em] text-[#6b6b6b]">
              © 2026 <Brandify text="mimora" />
            </p>
          </motion.div>
        </motion.div>
      </Reveal>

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
    </footer>
  )
}
