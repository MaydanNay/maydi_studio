import '@fontsource-variable/onest'
import './v2.css'
import { useEffect, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import artBurn from '../assets/art-burn.webp'
import artHelix from '../assets/art-helix.webp'
import artNetwork from '../assets/art-network.webp'
import artPartners from '../assets/art-partners.webp'
import butterflyFooter from '../assets/butterfly_footer.webp'
import { AudienceModeSwitch } from '../components/AudienceModeSwitch'
import { Brandify } from '../components/Brand'
import { ContactsHover } from '../components/ContactsHover'
import { links } from '../components/Navbar'
import { partnersRu } from '../i18n/partners.ru'
import { track } from '../lib/analytics'
import { appHref, getPath, navigate } from '../lib/nav'

export const LABS_URL = 'https://labs.mimora.io'

/** Плавная прокрутка, если на устройстве не включено «уменьшить движение». */
export function scrollMode(): ScrollBehavior {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
}

/** Внутри черновика /v2 ссылки остаются в /v2; с публичных страниц (оферта и др.) ведут на обычный сайт. */
function v2Href(href: string) {
  if (!getPath().startsWith('/v2')) {
    if (href === '#hero') return '/'
    if (href === '#validation') return '/why-it-works'
    return href.startsWith('#') ? `/${href}` : href
  }
  if (href === '/pricing') return '/v2/pricing'
  return href.startsWith('#') && getPath() !== '/v2' ? `/v2${href}` : href
}

function linkHref(href: string) {
  const target = v2Href(href)
  return target.startsWith('#') ? target : appHref(target)
}

/** Переход по ссылке без перезагрузки; якоря прокручиваются внутри /v2. */
export function go(e: MouseEvent<HTMLAnchorElement>, href: string) {
  if (/^https?:/.test(href) || e.metaKey || e.ctrlKey || e.shiftKey) return
  e.preventDefault()
  const target = v2Href(href)
  if (target.startsWith('#')) document.querySelector(target)?.scrollIntoView({ behavior: scrollMode() })
  else navigate(target)
}

export function A({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  const external = /^https?:/.test(href)
  return (
    <a
      href={linkHref(href)}
      className={className}
      onClick={(e) => go(e, href)}
      {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
    >
      {children}
    </a>
  )
}

/** Пропорции картинок: место занято до загрузки, иначе переходы по якорям промахиваются. */
const ART_RATIO: Record<string, string> = {
  [artBurn]: '1048 / 738',
  [artHelix]: '1158 / 511',
  [artNetwork]: '1060 / 714',
  [artPartners]: '1200 / 725',
}

export function artStyle(src: string) {
  return { '--ratio': ART_RATIO[src] } as CSSProperties
}

export function R({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.8, delay, ease: [0.2, 0.7, 0.2, 1] }}
    >
      {children}
    </motion.div>
  )
}

/** Шапка секции: тонкая черта, подпись и двухцветный заголовок по левому краю. */
export function Head({ eyebrow, title, muted, lead, art }: { eyebrow?: string; title: string; muted?: string; lead?: string; art?: string }) {
  return (
    <R className={`v2-head ${art ? 'v2-head--art' : ''}`}>
      <div>
      {eyebrow ? (
        <p className="v2-eyebrow">
          <Brandify text={eyebrow} />
        </p>
      ) : null}
      <h2>
        <Brandify text={title} />
        {muted ? (
          <>
            {' '}
            <span className="v2-t2">
              <Brandify text={muted} />
            </span>
          </>
        ) : null}
      </h2>
      {lead ? (
        <p className="v2-lead">
          <Brandify text={lead} />
        </p>
      ) : null}
      </div>
      {art ? <img className="v2-art" style={artStyle(art)} src={art} alt="" loading="lazy" decoding="async" /> : null}
    </R>
  )
}

export function Header() {
  const [open, setOpen] = useState(false)
  const [forWho, setForWho] = useState(false)

  // На главной первый экран без шапки, она появляется после прокрутки; на остальных видна сразу.
  const solid = getPath() !== '/v2'
  const [scrolled, setScrolled] = useState(false)
  const [dark, setDark] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 48)
      // Над чёрной секцией шапка тоже чёрная.
      const people = document.getElementById('person-layers')?.getBoundingClientRect()
      setDark(!!people && people.top <= 32 && people.bottom > 32)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      setForWho(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const close = () => {
    setOpen(false)
    setForWho(false)
  }

  return (
    <header className={`v2-header ${scrolled || open || solid ? 'is-visible' : ''} ${dark ? 'is-dark' : ''}`}>
      <div className="v2-wrap v2-header__row">
        <A href="#hero" className="v2-logo">
          mimora
        </A>
        <nav className={`v2-nav ${open ? 'is-open' : ''}`}>
          {links.map((l) =>
            l.children ? (
              <div key={l.href} className="v2-drop" onMouseLeave={() => setForWho(false)}>
                <button type="button" aria-expanded={forWho} onClick={() => setForWho((v) => !v)}>
                  {l.label}
                  <svg viewBox="0 0 10 6" width="10" height="6" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden>
                    <path d="M1 1l4 4 4-4" />
                  </svg>
                </button>
                <div className={`v2-drop__menu ${forWho ? 'is-open' : ''}`}>
                  {l.children.map((c) => (
                    <a
                      key={c.href}
                      href={appHref(c.href)}
                      onClick={(e) => {
                        close()
                        go(e, c.href)
                      }}
                    >
                      <span>{c.label}</span>
                      <small>{c.hint}</small>
                    </a>
                  ))}
                </div>
              </div>
            ) : (
              <a
                key={l.href}
                href={linkHref(l.href)}
                onClick={(e) => {
                  close()
                  go(e, l.href)
                }}
              >
                {l.label}
              </a>
            ),
          )}
        </nav>
        <a className="v2-login" href={LABS_URL} target="_blank" rel="noreferrer">
          Войти
        </a>
        <button
          type="button"
          className="v2-burger"
          aria-expanded={open}
          aria-label={open ? 'Закрыть меню' : 'Открыть меню'}
          onClick={() => setOpen((v) => !v)}
        >
          <span aria-hidden />
        </button>
      </div>
    </header>
  )
}

const footerSections: { title: string; links: { href: string; label: string }[] }[] = [
  {
    title: 'Разделы',
    links: [
      { href: '#problem', label: 'Проблема' },
      { href: '#validation', label: 'Точность' },
      { href: '#partner-offer', label: 'Партнёрам' },
      { href: '/pricing', label: 'Тарифы' },
      { href: '#faq', label: 'FAQ' },
    ],
  },
  {
    title: 'mimora',
    links: [
      { href: LABS_URL, label: 'mimora Labs' },
      { href: '/why-it-works', label: 'Почему это работает' },
      { href: '/manifesto', label: 'Манифест' },
      { href: '/partners', label: partnersRu.nav.label },
      { href: 'https://zero.age.mimora.io', label: 'Zero Age' },
    ],
  },
  {
    title: 'Документы',
    links: [
      { href: '/terms', label: 'Публичная оферта' },
      { href: '/privacy', label: 'Конфиденциальность' },
      { href: '/payment', label: 'Оплата и возврат' },
      { href: 'https://support.mimora.io/', label: 'Справка' },
    ],
  },
]

/** Подвал: миссия крупно, ссылки по сетке секций, бабочка закрывает страницу. */
export function Footer({ onBookCall }: { onBookCall: () => void }) {
  return (
    <footer id="contact" className="v2-footer">
      <div className="v2-wrap">
        <R className="v2-footer__top">
          <div>
            <p className="v2-eyebrow">mimora · mission</p>
            <p className="v2-footer__mission">
              Мы делаем будущее <span className="v2-t2">прогнозируемым</span>
            </p>
          </div>
          <div className="v2-ctas">
            <button
              type="button"
              className="v2-btn v2-btn--ink"
              onClick={() => {
                track('footer_cta_clicked', { action: 'booking' })
                onBookCall()
              }}
            >
              Забронировать разбор
            </button>
            <ContactsHover variant="text" />
          </div>
        </R>
        <nav className="v2-footer__cols" aria-label="Подвал">
          {footerSections.map((section) => (
            <div key={section.title}>
              <p className="v2-eyebrow">{section.title}</p>
              <ul>
                {section.links.map((link) => (
                  <li key={link.href}>
                    <A href={link.href}>
                      {link.label}
                      {link.href.startsWith('http') ? <span aria-hidden> ↗</span> : null}
                    </A>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <div className="v2-footer__bottom">
          <p>© 2026 mimora</p>
          <AudienceModeSwitch />
        </div>
      </div>
      <img className="v2-footer__butterfly" src={butterflyFooter} alt="" loading="lazy" decoding="async" draggable={false} />
    </footer>
  )
}
