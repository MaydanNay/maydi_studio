import { useState, useEffect, useLayoutEffect, useRef, type MouseEvent } from 'react'
import { motion } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { ContactsHover } from './ContactsHover'
import { SiteButton, SiteLink } from './SiteLink'
import { navigate, usePath, appHref } from '../lib/nav'

type NavbarProps = {
  onBookCall: () => void
}

const links: { href: string; label: string; external?: boolean }[] = [
  { href: '#problem', label: 'Проблема' },
  { href: '#solution', label: 'Метод' },
  { href: '#how-it-works', label: 'Как работает' },
  { href: '/founders', label: 'Фаундеры' },
  { href: '/projects', label: 'Проекты' },
  { href: '#ai-roaster', label: 'AI-прожарка' },
  { href: '#faq', label: 'FAQ' },
]

const logoEase = [0.22, 1, 0.36, 1] as const

const logoTransition = {
  duration: 0.6,
  ease: logoEase,
}

const STUDIO_GAP = 4

const navLinkClass =
  'font-[family-name:var(--font-brand)] text-xs font-light tracking-tight text-white'

const navBtnClass =
  'site-header__nav-cta shrink-0 border border-white font-[family-name:var(--font-brand)] text-xs font-medium tracking-tight text-white'

const studioTextClass =
  'whitespace-nowrap font-medium text-sm sm:text-base font-[family-name:var(--font-brand)] tracking-[-0.03em] text-white'

function SiteLogo({ scrolled }: { scrolled: boolean }) {
  const measureRef = useRef<HTMLSpanElement>(null)
  const [studioWidth, setStudioWidth] = useState<number | null>(null)

  useLayoutEffect(() => {
    const el = measureRef.current
    if (!el) return

    const measure = () => setStudioWidth(el.offsetWidth)
    measure()

    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  return (
    <a
      href={appHref('/')}
      onClick={(e) => {
        e.preventDefault()
        navigate('/')
      }}
      className="site-header__logo pointer-events-auto absolute left-1/2 top-1/2 inline-flex -translate-x-1/2 -translate-y-1/2 items-center font-[family-name:var(--font-brand)] text-sm leading-none tracking-[-0.03em] text-white sm:text-base"
      aria-label="maydiStudio"
    >
      <span className="shrink-0 font-semibold">.md</span>

      <span ref={measureRef} aria-hidden className={`pointer-events-none invisible absolute ${studioTextClass}`}>
        Studio
      </span>

      <motion.span
        initial={false}
        animate={{
          opacity: scrolled ? 0 : 1,
          maxWidth: scrolled ? 0 : (studioWidth ?? undefined),
          marginLeft: scrolled ? 0 : STUDIO_GAP,
        }}
        transition={logoTransition}
        className={`inline-block overflow-hidden ${studioTextClass}`}
        aria-hidden={scrolled}
      >
        Studio
      </motion.span>
    </a>
  )
}

export function Navbar({ onBookCall }: NavbarProps) {
  const path = usePath()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const isHome = path === '/'
  const isHeroPage = isHome || path.startsWith('/projects')

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48)
    onScroll()
    // App scrolls to top on route change after this effect - resync next frames
    const a = requestAnimationFrame(onScroll)
    const b = requestAnimationFrame(() => requestAnimationFrame(onScroll))
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(a)
      cancelAnimationFrame(b)
      window.removeEventListener('scroll', onScroll)
    }
  }, [path])

  useEffect(() => {
    if (!scrolled) setOpen(false)
  }, [scrolled])

  const showNav = scrolled || open || !isHeroPage

  const hrefFor = (href: string) => {
    if (href.startsWith('#') && !isHome) return appHref(`/${href}`)
    return appHref(href)
  }

  const onNavClick = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
    if (href.startsWith('http')) return
    event.preventDefault()
    setOpen(false)
    if (href.startsWith('#')) navigate(isHome ? href : `/${href}`)
    else navigate(href)
  }

  return (
    <>
      <div
        aria-hidden
        className={`site-header__blur pointer-events-none fixed inset-x-0 top-0 z-40 transition-opacity duration-500 ease-out ${open ? 'bottom-0' : 'h-[5.5rem] sm:h-24'
          } ${showNav ? 'opacity-100' : 'opacity-0'}`}
      />

      <header className="site-header-invert pointer-events-none fixed inset-x-0 top-0 z-50">
        <nav className="relative mx-auto flex h-16 w-full items-center px-5 md:h-[4.5rem] md:px-8">
          <div
            className={`flex flex-1 items-center transition-opacity duration-300 lg:hidden ${showNav ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
              }`}
          >
            <button
              type="button"
              className="inline-flex text-white"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? 'Закрыть меню' : 'Открыть меню'}
              tabIndex={showNav ? 0 : -1}
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>

          <div
            className={`hidden w-full grid-cols-4 items-center lg:grid ${showNav ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
              } transition-opacity duration-300`}
          >
            <div className="col-span-2 grid grid-cols-2">
              <div className="flex items-center justify-between pr-5 md:pr-6">
                {links.slice(0, 2).map((l) => (
                  <SiteLink
                    key={l.href}
                    hit="nav"
                    href={hrefFor(l.href)}
                    label={l.label}
                    onClick={(e) => onNavClick(e, l.href)}
                    className={navLinkClass}
                    tabIndex={showNav ? 0 : -1}
                  />
                ))}
              </div>
              <div className="flex items-center justify-between pr-10 md:pr-14">
                {links.slice(2, 4).map((l) => (
                  <SiteLink
                    key={l.href}
                    hit="nav"
                    href={hrefFor(l.href)}
                    label={l.label}
                    onClick={(e) => onNavClick(e, l.href)}
                    className={navLinkClass}
                    tabIndex={showNav ? 0 : -1}
                  />
                ))}
              </div>
            </div>

            <div className="col-span-2 grid grid-cols-2">
              <div className="flex items-center justify-between pl-10 md:pl-14">
                {links.slice(4, 6).map((l) => (
                  <SiteLink
                    key={l.href}
                    hit="nav"
                    href={hrefFor(l.href)}
                    label={l.label}
                    onClick={(e) => onNavClick(e, l.href)}
                    className={navLinkClass}
                    tabIndex={showNav ? 0 : -1}
                  />
                ))}
              </div>
              <div className="flex items-center justify-end gap-5 pl-5 md:gap-6 md:pl-6">
                <SiteLink
                  hit="nav"
                  href={hrefFor(links[6].href)}
                  label={links[6].label}
                  onClick={(e) => onNavClick(e, links[6].href)}
                  className={navLinkClass}
                  tabIndex={showNav ? 0 : -1}
                />
                <ContactsHover variant="nav" />
                <SiteButton
                  hit="none"
                  className={`${navBtnClass} ml-1 hidden sm:inline-flex md:ml-2`}
                  onClick={onBookCall}
                  tabIndex={showNav ? 0 : -1}
                >
                  Разбор
                </SiteButton>
              </div>
            </div>
          </div>

          <SiteLogo scrolled={scrolled} />

          <div className="flex flex-1 justify-end lg:hidden" aria-hidden />
        </nav>

        {open && (
          <div className="pointer-events-auto border-t border-white/30 lg:hidden">
            <ul className="flex flex-col px-4 py-3">
              {links.map((l) => (
                <li key={l.href} className="py-2">
                  <SiteLink
                    hit="nav"
                    href={hrefFor(l.href)}
                    label={l.label}
                    onClick={(e) => onNavClick(e, l.href)}
                    className={navLinkClass}
                    tabIndex={showNav ? 0 : -1}
                  />
                </li>
              ))}
              <li className="py-2">
                <ContactsHover variant="nav" className="w-full" />
              </li>
              <li className="pt-2 pb-1">
                <SiteButton
                  hit="default"
                  className={`${navBtnClass} inline-flex w-full px-3 py-2.5 text-sm`}
                  onClick={() => {
                    setOpen(false)
                    onBookCall()
                  }}
                  tabIndex={showNav ? 0 : -1}
                >
                  Забронировать разбор
                </SiteButton>
              </li>
            </ul>
          </div>
        )}
      </header>
    </>
  )
}
