import '@fontsource-variable/onest'
import './v2.css'
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode, type RefObject } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import artBurn from '../assets/art-burn.webp'
import artHelix from '../assets/art-helix.webp'
import artNetwork from '../assets/art-network.webp'
import artPartners from '../assets/art-partners.webp'
import peoplePoster from '../assets/auth-people.jpg'
import peopleSrc from '../assets/auth-people.mp4'
import butterflyFooter from '../assets/butterfly_footer.webp'
import crowd from '../assets/crowd.webp'
import { AudienceMapSection } from '../components/AudienceMapSection'
import { AudienceModeSwitch } from '../components/AudienceModeSwitch'
import { cards } from '../components/BehaviorSection'
import { Brandify } from '../components/Brand'
import { ComparisonSection } from '../components/ComparisonSection'
import { ContactsHover } from '../components/ContactsHover'
import { included } from '../components/EntryOfferSection'
import { faqs } from '../components/Faq'
import { HeroVideoReveal } from '../components/HeroVideoReveal'
import { LetterReveal } from '../components/MotionText'
import { SmartScanner } from '../components/SmartScanner'
import { tags } from '../components/HelixaSection'
import { links } from '../components/Navbar'
import { layers } from '../components/PersonLayersSection'
import { VALIDATION_DISCLAIMER, VALIDATION_METRICS } from '../data/validationMetrics'
import { partnersRu } from '../i18n/partners.ru'
import { solutionTabs } from '../i18n/solutionTabs.ru'
import { track } from '../lib/analytics'
import type { LeadContext } from '../lib/leads'
import { appHref, navigate } from '../lib/nav'
import { tpl } from '../lib/partnerPricing'

const LABS_URL = 'https://labs.mimora.io'

/** Плавная прокрутка, если на устройстве не включено «уменьшить движение». */
function scrollMode(): ScrollBehavior {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
}

/** Переход по ссылке без перезагрузки; якоря прокручиваются внутри /v2. */
function go(e: MouseEvent<HTMLAnchorElement>, href: string) {
  if (/^https?:/.test(href) || e.metaKey || e.ctrlKey || e.shiftKey) return
  e.preventDefault()
  if (href.startsWith('#')) document.querySelector(href)?.scrollIntoView({ behavior: scrollMode() })
  else navigate(href)
}

function A({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  const external = /^https?:/.test(href)
  return (
    <a
      href={href.startsWith('#') ? href : appHref(href)}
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

function artStyle(src: string) {
  return { '--ratio': ART_RATIO[src] } as CSSProperties
}

function R({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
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
function Head({ eyebrow, title, muted, lead, art }: { eyebrow?: string; title: string; muted?: string; lead?: string; art?: string }) {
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

function Header() {
  const [open, setOpen] = useState(false)
  const [forWho, setForWho] = useState(false)

  // Как в v1: на первом экране шапки нет, появляется после прокрутки.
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
    <header className={`v2-header ${scrolled || open ? 'is-visible' : ''} ${dark ? 'is-dark' : ''}`}>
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
                href={l.href.startsWith('#') ? l.href : appHref(l.href)}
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

function Hero({ onBookCall }: { onBookCall: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  return (
    <section id="hero">
      {/* Первый экран как в v1: бабочка на весь блок */}
      <MotionConfig reducedMotion="never">
        <div ref={stageRef} className="v2-butterfly">
          <HeroVideoReveal revealed videoRef={videoRef} className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center" />
          <span className="v2-butterfly__label">AI-люди</span>
          <motion.p
            className="v2-butterfly__line"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.2, delay: 1.3 }}
          >
            <span>Реакция аудитории</span> <span>до запуска</span>
          </motion.p>
          <div className="v2-butterfly__word" aria-hidden>
            <LetterReveal text="mimora" className="flex w-full items-end justify-between" delay={0.35} />
          </div>
          <SmartScanner videoRef={videoRef as RefObject<HTMLVideoElement | null>} containerRef={stageRef as RefObject<HTMLElement | null>} />
        </div>
      </MotionConfig>
      <div className="v2-intro">
      <div className="v2-intro__image" style={{ backgroundImage: `url(${crowd})` }} aria-hidden />
      <div className="v2-wrap v2-hero">
        <R className="v2-hero__text">
          <p className="v2-eyebrow">Synthetic Audience Intelligence</p>
          <h1>
            <span className="v2-h1-strong">Тестируйте продукты, офферы, цены и идеи</span>{' '}
            <span className="v2-h1-light">на AI-аудитории до запуска</span>
          </h1>
          <div className="v2-hero__copy">
            <p>Симулируем живое поведение целевой аудитории: что поняли, что зацепило, чему не поверили и что остановит решение.</p>
            <p>Находите слабые места в маркетинге, продукте и коммуникации до того, как за них заплатит бизнес.</p>
          </div>
          <div className="v2-ctas">
            <a
              className="v2-btn v2-btn--red"
              href={LABS_URL}
              target="_blank"
              rel="noreferrer"
              onClick={() => track('hero_cta_clicked', { placement: 'v2_hero', action: 'labs' })}
            >
              Открыть платформу
            </a>
            <button
              type="button"
              className="v2-link"
              onClick={() => {
                track('hero_cta_clicked', { placement: 'v2_hero', action: 'booking' })
                onBookCall()
              }}
            >
              Забронировать разбор
            </button>
          </div>
        </R>
      </div>
      </div>
    </section>
  )
}

function Problem() {
  const lines = ['Слабый креатив жжёт бюджет.', 'Живой тест — недели и трафик.', 'Правду видишь после слива.']
  return (
    <section id="problem" className="v2-section">
      <div className="v2-wrap">
        <Head title="Классический запуск" muted="сжигает бюджет до первой заявки" art={artBurn} />
        <div className="v2-row v2-row--3">
          {lines.map((line, i) => (
            <R key={line} className="v2-cell" delay={i * 0.09}>
              <p className="v2-cell__big">{line}</p>
            </R>
          ))}
        </div>
      </div>
    </section>
  )
}

function Solution() {
  const [active, setActive] = useState(solutionTabs[0].id)
  const tab = solutionTabs.find((t) => t.id === active) ?? solutionTabs[0]
  return (
    <section id="solution" className="v2-section">
      <div className="v2-wrap">
        <Head title="Что можно" muted="тестировать" />
        <div className="v2-tabs" role="tablist" aria-label="Что проверяем">
          {solutionTabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab.id === t.id}
              onClick={(e) => {
                setActive(t.id)
                // На телефоне вкладки листаются: выбранную ставим по центру.
                const tab = e.currentTarget
                const row = tab.parentElement
                row?.scrollTo({ left: tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2, behavior: scrollMode() })
                track('solution_tab_selected', { tab_id: t.id })
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={tab.id}
            role="tabpanel"
            className="v2-row v2-row--4"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22 }}
          >
            {tab.steps.map((step, i) => (
              <article key={step.title} className="v2-cell v2-step">
                <h3>{i === 0 ? tab.label : step.title}</h3>
                <p>{step.body.join(' ')}</p>
              </article>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  )
}

/** «Совпадение по кликам 75–83%.» → крупная цифра и подпись; тексты общие с другими страницами. */
function matchOf(body: string) {
  const value = body.match(/~?\d+(?:–\d+)?%/)?.[0] ?? ''
  return { value, label: body.replace(value, '').replace(/\s*\.$/, '').trim() }
}

function Validation() {
  return (
    <section id="validation" className="v2-section">
      <div className="v2-wrap">
        <Head
          eyebrow="Не теория и не «магическая» цифра."
          title="Мы сверили"
          muted="с живым трафиком"
          lead="Прогнали реальные креативы, опросы и сайты — и сравнили с тем, что было в рекламе и метрике."
        />
        <div className="v2-row v2-row--3">
          {VALIDATION_METRICS.map((m, i) => (
            <R key={m.kicker} className="v2-cell" delay={i * 0.09}>
              <p className="v2-eyebrow">
                {m.kicker}
                {m.beta ? <em> бета</em> : null}
              </p>
              <p className="v2-stat">{matchOf(m.body).value}</p>
              <p className="v2-cell__note">{matchOf(m.body).label}</p>
              <p className="v2-cell__foot">
                <b>{m.stat}</b>
                {m.stat === '50+' ? 'реальных сайтов' : m.note}
              </p>
            </R>
          ))}
        </div>
        <R className="v2-after">
          <p>
            <Brandify text={VALIDATION_DISCLAIMER} />
          </p>
          <A href="/why-it-works" className="v2-link">
            Подробнее о проверке →
          </A>
        </R>
      </div>
    </section>
  )
}

function Layers() {
  const videoRef = useRef<HTMLVideoElement>(null)

  // Видео грузим и играем, только пока блок на экране.
  useEffect(() => {
    const video = videoRef.current
    if (!video || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    video.muted = true
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) void video.play().catch(() => {})
      else video.pause()
    })
    observer.observe(video)
    return () => observer.disconnect()
  }, [])

  return (
    <section id="person-layers" className="v2-section v2-people">
      {/* Сначала человек крупно (видео со страницы входа в Labs), слои — ниже на чистом фоне */}
      <div className="v2-people__stage">
      <video ref={videoRef} className="v2-people__video" src={peopleSrc} poster={peoplePoster} muted loop playsInline preload="none" aria-hidden />
      <div className="v2-people__shade" aria-hidden />
      <div className="v2-wrap">
        <Head
          eyebrow="AI-человек · не AI-агент"
          title="Вот, что делает их"
          muted="AI-людьми."
          lead="У каждого AI-человека mimora — своя личность, своя жизнь, свои данные"
        />
      </div>
      </div>
      <div className="v2-wrap">
        <div className="v2-row v2-row--3 v2-row--grid v2-swipe">
          {layers.map((layer, i) => (
            <R key={layer.num} className="v2-cell" delay={(i % 3) * 0.09}>
              <p className="v2-index">{layer.num}</p>
              <h3>{layer.title}</h3>
              <p>{layer.body}</p>
            </R>
          ))}
        </div>
        <p className="v2-note">Связи между слоями и симуляцией ведёт графовый AI-движок Helixa.</p>
      </div>
    </section>
  )
}

function Helixa() {
  return (
    <section id="helixa" className="v2-section">
      <div className="v2-wrap">
        <div className="v2-split">
          <div>
            <Head eyebrow="[ Как устроено Helixa ]" title="Не промпт в ChatGPT." muted="Свой движок." />
            <img className="v2-art v2-art--helix" style={artStyle(artHelix)} src={artHelix} alt="" loading="lazy" decoding="async" />
          </div>
          <R className="v2-split__side" delay={0.09}>
            <p className="v2-lead">
              Собран на базе +150к реальных опросов, решений и открытых данных. У AI-людей разные профили и разные реакции —
              уникальные личности для фокус-групп, а не обычные AI-запросы.
            </p>
            <ul className="v2-tags">
              {tags.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
            <p className="v2-note">Пре-тест для рекламы · опросов · лендингов — до закупки трафика</p>
            <A href="/whitepaper" className="v2-link">
              подробнее про движок →
            </A>
          </R>
        </div>
      </div>
    </section>
  )
}

/** На /v2 герои — AI-люди, а не агенты; общие тексты v1 не меняем. */
const toPeople = (text: string) => text.replace('Наши агенты', 'Наши AI-люди').replace('Агенты', 'AI-люди')

function Behavior() {
  return (
    <section id="behavior" className="v2-section">
      <div className="v2-wrap">
        <Head
          eyebrow="Механика симуляции"
          title="Один AI даёт мнение."
          muted="mimora — поведение."
          art={artNetwork}
          lead="У каждого AI-человека — своя биография. Благодаря этому реакции, мнения и решения на то, что вы им показываете, разные."
        />
        <div className="v2-row v2-row--3">
          {cards.map((card, i) => (
            <R key={card.num} className="v2-cell" delay={i * 0.09}>
              <p className="v2-index">{card.num}</p>
              <h3>{toPeople(card.title)}</h3>
              <p>{toPeople(card.body)}</p>
            </R>
          ))}
        </div>
        <div className="v2-ctas">
          <a
            className="v2-btn v2-btn--ink"
            href="https://b2c.mimora.io/brands/"
            target="_blank"
            rel="noreferrer"
            onClick={() => track('behavior_cta_clicked', { target: 'brand_dna' })}
          >
            Workspace и Brand DNA ↗
          </a>
        </div>
      </div>
    </section>
  )
}

function Partner({ onBookCall }: { onBookCall: (ctx: LeadContext) => void }) {
  return (
    <section id="partner-offer" className="v2-section">
      <div className="v2-wrap">
        <Head
          eyebrow="Партнёрам · агентствам и маркетологам"
          art={artPartners}
          title="Станьте партнёром"
          muted="mimora"
          lead="Мы развиваемся через партнёров: агентства и специалисты приводят клиентов и получают долю с их подписок. Клиенты могут тестировать сами в Labs, а с партнёрами работаем напрямую."
        />
        <div className="v2-row v2-row--3">
          {included.map((item, i) => (
            <R key={item.num} className={`v2-cell ${i === 0 ? 'v2-cell--accent' : ''}`} delay={i * 0.09}>
              <p className="v2-index">{item.num}</p>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </R>
          ))}
        </div>
        <div className="v2-ctas">
          <button
            type="button"
            className="v2-btn v2-btn--red"
            onClick={() => {
              track('entry_offer_cta_clicked', { action: 'partner_booking' })
              onBookCall({ source: 'partner' })
            }}
          >
            Обсудить партнёрство
          </button>
          <A href="/partners" className="v2-link">
            Условия партнёрства
          </A>
        </div>
        <p className="v2-note">
          Вы клиент и нужен разбор своего оффера?{' '}
          <button
            type="button"
            className="v2-inline"
            onClick={() => {
              track('entry_offer_cta_clicked', { action: 'client_review' })
              onBookCall({ source: 'booking' })
            }}
          >
            Запишитесь на 15 минут
          </button>
        </p>
      </div>
    </section>
  )
}

function Faq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0)
  const items = faqs.map((f) => (f.q === partnersRu.home.faqQ ? { q: f.q, a: tpl(partnersRu.home.faqA) } : f))
  return (
    <section id="faq" className="v2-section">
      <div className="v2-wrap">
        <Head title="Вопросы?" />
        <div className="v2-faq">
          {items.map((item, i) => {
            const isOpen = openIndex === i
            return (
              <div key={item.q} className={`v2-faq__item ${isOpen ? 'is-open' : ''}`}>
                <button type="button" aria-expanded={isOpen} onClick={() => setOpenIndex(isOpen ? null : i)}>
                  <span>
                    <Brandify text={item.q} />
                  </span>
                  <i aria-hidden>+</i>
                </button>
                <div className="v2-faq__body">
                  <div>
                    <p>{item.a}</p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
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
      { href: 'https://mimora.io/terms', label: 'Публичная оферта' },
      { href: 'https://mimora.io/privacy', label: 'Конфиденциальность' },
      { href: 'https://mimora.io/payment', label: 'Оплата и возврат' },
      { href: 'https://support.mimora.io/', label: 'Справка' },
    ],
  },
]

/** Подвал: миссия крупно, ссылки по сетке секций, бабочка закрывает страницу. */
function Footer({ onBookCall }: { onBookCall: () => void }) {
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

/** Второй вариант дизайна главной (/v2). Тексты те же, что на `/`. */
export function V2Page({ onBookCall }: { onBookCall: (ctx?: LeadContext) => void }) {
  const book = () => onBookCall({ source: 'booking' })
  return (
    <MotionConfig reducedMotion="user">
      <div className="v2">
        <Header />
        <main>
          <Hero onBookCall={book} />
          <Problem />
          <Solution />
          <Validation />
          <AudienceMapSection />
          <Layers />
          <Helixa />
          <Behavior />
          <ComparisonSection />
          <Partner onBookCall={onBookCall} />
          <Faq />
        </main>
        <Footer onBookCall={() => onBookCall({ source: 'footer' })} />
      </div>
    </MotionConfig>
  )
}
