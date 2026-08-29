import { motion } from 'framer-motion'
import butterflyFooter from '../assets/butterfly_footer.webp'
import { ContactsHover } from './ContactsHover'
import { SiteLink } from './SiteLink'
import { navigate, appHref } from '../lib/nav'
import { useProjects } from '../context/ProjectsContext'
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
      href={appHref(href)}
      hit="default"
      label={`${label}${external ? ' ↗' : ''}`}
      {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
      onClick={(e) => {
        if (external || href.startsWith('http')) return
        e.preventDefault()
        navigate(href)
      }}
      className="font-sans text-[12px] font-medium uppercase tracking-[0.06em] text-[#111111] md:text-[13px]"
    />
  )
}

export function FooterCta({ onBookCall: _onBookCall }: FooterCtaProps) {
  const { projects } = useProjects()

  const sections = [
    {
      title: 'Разделы',
      links: [
        { href: '#problem', label: 'Проблема' },
        { href: '#solution', label: 'Метод' },
        { href: '#how-it-works', label: 'Как работает' },
        { href: '#faq', label: 'FAQ' },
      ],
    },
    {
      title: 'Студия',
      links: [
        { href: '/founders', label: 'Фаундеры' },
        { href: '#ai-roaster', label: 'AI-прожарка' },
        { href: '#contact', label: 'Контакт' },
        { href: 'https://maydi.net/', label: 'maydi.net', external: true },
        { href: 'https://mixlink.one/', label: 'Mixlink', external: true },
      ],
    },
    {
      title: 'Проекты',
      links: [
        { href: '/projects', label: 'Все проекты' },
        ...projects.slice(0, 6).map((p) => ({
          href: `/projects/${p.slug}`,
          label: p.name,
        })),
      ],
    },
  ]

  return (
    <footer id="contact" className="section-shell relative overflow-hidden">
      <div className="page-columns" aria-hidden />

      <div className="relative z-[5] mx-auto flex min-h-[56vh] w-full items-end justify-center md:min-h-[62vh]">
        <MediaReveal className="w-full">
          <img
            src={butterflyFooter}
            alt=""
            loading="lazy"
            decoding="async"
            className="pointer-events-none w-full max-w-none translate-y-[58%] select-none object-contain object-bottom"
            draggable={false}
            aria-hidden
          />
        </MediaReveal>
      </div>

      <Reveal
        delay={0.08}
        y={20}
        className="absolute inset-x-0 top-[18%] z-20 mx-auto w-full max-w-[1400px] px-5 md:top-[20%] md:px-8"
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
                {section.title}
              </p>
              <ul className="flex flex-col gap-2.5">
                {section.links.map((link) => (
                  <li key={link.href + link.label}>
                    <FooterLink href={link.href} label={link.label} />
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
            </div>
            <p className="font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.14em] text-[#6b6b6b]">
              © 2026 maydiStudio
            </p>
          </motion.div>
        </motion.div>
      </Reveal>
    </footer>
  )
}
