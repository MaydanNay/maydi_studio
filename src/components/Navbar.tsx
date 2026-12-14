import { useState, useEffect, useRef, type MouseEvent } from 'react'
import { createPortal } from 'react-dom'
import { ChevronDown, Menu, X } from 'lucide-react'
import { SiteLink } from './SiteLink'
import { partnersRu } from '../i18n/partners.ru'
import { navigate, usePath, appHref } from '../lib/nav'

const LOGIN_URL = 'https://labs.mimora.io'

type ForWhoItem = { href: string; label: string; hint: string }

/** Лендинги под роль: «Для кого» вместо отдельного пункта «Кейсы». */
const forWhoItems: ForWhoItem[] = [
  { href: '/creatives', label: 'Таргетологам и агентствам', hint: 'Креативы и реклама' },
  { href: '/roast', label: 'Бизнесу и маркетологам', hint: 'Оффер и лендинг' },
  { href: '/objections', label: 'Продажам и партнёрам', hint: 'Возражения аудитории' },
  { href: '/custdev', label: 'Фаундерам и продактам', hint: 'Идеи и кастдев' },
]

type NavLink = { href: string; label: string; external?: boolean; children?: ForWhoItem[] }

const links: NavLink[] = [
  { href: '#problem', label: 'Проблема' },
  { href: 'for-who', label: 'Для кого', children: forWhoItems },
  { href: '/pricing', label: 'Тарифы' },
  { href: '/manifesto', label: 'Манифест' },
  { href: '/partners', label: partnersRu.nav.label },
  { href: '#faq', label: 'FAQ' },
]

const navLinkClass =
  'font-[family-name:var(--font-brand)] text-xs font-light tracking-tight text-white'

const navBtnClass =
  'site-header__nav-cta shrink-0 border border-white font-[family-name:var(--font-brand)] text-xs font-medium tracking-tight text-white'

function SiteLogo({ label, onNavigate }: { label: string; onNavigate?: () => void }) {
  return (
    <a
      href={appHref('/')}
      onClick={(e) => {
        e.preventDefault()
        onNavigate?.()
        navigate('/')
      }}
      className="site-header__logo pointer-events-auto absolute left-1/2 top-1/2 inline-flex -translate-x-1/2 -translate-y-1/2 items-center font-[family-name:var(--font-brand)] text-sm font-semibold leading-none tracking-[-0.03em] text-white transition-opacity duration-300 sm:text-base"
      aria-label="mimora"
    >
      {label}
    </a>
  )
}

/** Выпадающее меню «Для кого» на десктопе: открывается по клику, закрывается по клику вне, Escape или выбору. */
function ForWhoMenu({
  items,
  tabIndex,
  onPick,
}: {
  items: ForWhoItem[]
  tabIndex: number
  onPick: (href: string) => void
}) {
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null)
  const ref = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const updatePos = () => {
      const rect = ref.current?.getBoundingClientRect()
      if (rect) setPos({ top: rect.bottom + 14, left: rect.left + rect.width / 2 })
    }
    updatePos()
    const onDoc = (e: globalThis.MouseEvent) => {
      const target = e.target as Node
      if (!ref.current?.contains(target) && !menuRef.current?.contains(target)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    window.addEventListener('resize', updatePos)
    window.addEventListener('scroll', updatePos, { passive: true })
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', updatePos)
      window.removeEventListener('scroll', updatePos)
    }
  }, [open])

  return (
    <div ref={ref} className="pointer-events-auto relative">
      <button
        type="button"
        className={`${navLinkClass} inline-flex items-center gap-1`}
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((v) => !v)}
        tabIndex={tabIndex}
      >
        Для кого
        <ChevronDown size={12} strokeWidth={1.5} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open &&
        pos &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            style={{ top: pos.top, left: pos.left }}
            className="fixed z-[60] w-[248px] -translate-x-1/2 border border-[#111111] bg-[#111111] p-2 text-[#f2f2f2] shadow-lg"
          >
            <ul>
              {items.map((item) => (
                <li key={item.href}>
                  <a
                    href={appHref(item.href)}
                    onClick={(e) => {
                      e.preventDefault()
                      setOpen(false)
                      onPick(item.href)
                    }}
                    className="block px-3 py-3 transition-colors hover:bg-white/10"
                  >
                    <span className="block font-[family-name:var(--font-brand)] text-xs font-medium tracking-tight text-[#f2f2f2]">
                      {item.label}
                    </span>
                    <span className="mt-1 block font-sans text-[11px] text-[#f2f2f2]/65">{item.hint}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>,
          document.body,
        )}
    </div>
  )
}

export function Navbar() {
  const path = usePath()
  const [scrolled, setScrolled] = useState(false)
  const [pastHero, setPastHero] = useState(false)
  const [open, setOpen] = useState(false)
  const isHome = path === '/'
  const isHeroPage = isHome
  /** CRO: на целевых лендингах — только лого + Labs, без полной навигации хаба. */
  const isLanding = path === '/roast' || path === '/creatives' || path === '/custdev'
  const navLinks = isLanding ? [] : links

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 48)
      setPastHero(window.scrollY > Math.max(320, window.innerHeight * 0.75))
    }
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

  const showNav = scrolled || open || !isHeroPage || isLanding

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
          {isLanding ? (
            <>
              <div className="flex flex-1" aria-hidden />
              <SiteLogo label="mimora" onNavigate={() => setOpen(false)} />
              <div className="pointer-events-auto flex flex-1 justify-end">
                <a
                  href={LOGIN_URL}
                  target="_blank"
                  rel="noreferrer"
                  className={`${navBtnClass} inline-flex items-center justify-center px-3 py-2 transition-opacity hover:opacity-75`}
                >
                  Labs
                </a>
              </div>
            </>
          ) : (
            <>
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
                    {navLinks.slice(0, 2).map((l) =>
                      l.children ? (
                        <ForWhoMenu
                          key={l.href}
                          items={l.children}
                          tabIndex={showNav ? 0 : -1}
                          onPick={(href) => {
                            setOpen(false)
                            navigate(href)
                          }}
                        />
                      ) : (
                        <SiteLink
                          key={l.href}
                          hit="nav"
                          href={hrefFor(l.href)}
                          label={l.label}
                          onClick={(e) => onNavClick(e, l.href)}
                          className={navLinkClass}
                          tabIndex={showNav ? 0 : -1}
                        />
                      ),
                    )}
                  </div>
                  <div className="flex items-center justify-between pr-10 md:pr-14">
                    {navLinks.slice(2, 3).map((l) => (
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
                  <div className="flex items-center justify-end pr-5 md:pr-6">
                    {navLinks[3] && (
                      <SiteLink
                        hit="nav"
                        href={hrefFor(navLinks[3].href)}
                        label={navLinks[3].label}
                        onClick={(e) => onNavClick(e, navLinks[3].href)}
                        className={navLinkClass}
                        tabIndex={showNav ? 0 : -1}
                      />
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-5 md:gap-6">
                    {navLinks[4] && (
                      <SiteLink
                        hit="nav"
                        href={hrefFor(navLinks[4].href)}
                        label={navLinks[4].label}
                        onClick={(e) => onNavClick(e, navLinks[4].href)}
                        className={navLinkClass}
                        tabIndex={showNav ? 0 : -1}
                      />
                    )}
                    <a
                      href={LOGIN_URL}
                      target="_blank"
                      rel="noreferrer"
                      className={`${navBtnClass} ml-1 hidden items-center justify-center transition-opacity hover:opacity-75 sm:inline-flex md:ml-2`}
                      tabIndex={showNav ? 0 : -1}
                    >
                      Войти
                    </a>
                  </div>
                </div>
              </div>

              <SiteLogo
                label={isHeroPage && !pastHero && !open ? 'AI-люди' : 'mimora'}
                onNavigate={() => setOpen(false)}
              />

              <div className="flex flex-1 justify-end lg:hidden" aria-hidden />
            </>
          )}
        </nav>

        {open && !isLanding && (
          <div className="pointer-events-auto border-t border-white/30 lg:hidden">
            <ul className="flex flex-col px-4 py-3">
              {navLinks.map((l) =>
                l.children ? (
                  <li key={l.href} className="py-2">
                    <span className="block py-1 font-sans text-[11px] uppercase tracking-[0.12em] text-white/55">
                      {l.label}
                    </span>
                    <ul className="ml-1 border-l border-white/30 pl-3">
                      {l.children.map((c) => (
                        <li key={c.href} className="py-1.5">
                          <SiteLink
                            hit="nav"
                            href={appHref(c.href)}
                            label={c.label}
                            onClick={(e) => onNavClick(e, c.href)}
                            className={navLinkClass}
                            tabIndex={showNav ? 0 : -1}
                          />
                        </li>
                      ))}
                    </ul>
                  </li>
                ) : (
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
                ),
              )}
              <li className="pt-3 pb-1">
                <a
                  href={LOGIN_URL}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => setOpen(false)}
                  className="inline-flex w-full items-center justify-center border border-white px-4 py-3 font-[family-name:var(--font-brand)] text-xs font-medium tracking-tight text-white"
                  tabIndex={showNav ? 0 : -1}
                >
                  Войти
                </a>
              </li>
            </ul>
          </div>
        )}
      </header>
    </>
  )
}
