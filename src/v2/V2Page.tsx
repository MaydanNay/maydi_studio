import { useEffect, useRef, useState, type RefObject } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import artBurn from '../assets/art-burn.webp'
import artHelix from '../assets/art-helix.webp'
import artNetwork from '../assets/art-network.webp'
import artPartners from '../assets/art-partners.webp'
import peoplePoster from '../assets/auth-people.jpg'
import peopleSrc from '../assets/auth-people.mp4'
import { AudienceMapSection } from '../components/AudienceMapSection'
import { CountryDots } from './CountryDots'
import { cards } from '../components/BehaviorSection'
import { Brandify } from '../components/Brand'
import { ComparisonSection } from '../components/ComparisonSection'
import { included } from '../components/EntryOfferSection'
import { faqs } from '../components/Faq'
import { HeroVideoReveal } from '../components/HeroVideoReveal'
import { LetterReveal } from '../components/MotionText'
import { SmartScanner } from '../components/SmartScanner'
import { tags } from '../components/HelixaSection'
import { layers } from '../components/PersonLayersSection'
import { VALIDATION_DISCLAIMER, VALIDATION_METRICS } from '../data/validationMetrics'
import { partnersRu } from '../i18n/partners.ru'
import { solutionTabs } from '../i18n/solutionTabs.ru'
import { track } from '../lib/analytics'
import type { LeadContext } from '../lib/leads'
import { tpl } from '../lib/partnerPricing'
import { CrowdArt, DotArt } from './DotArt'
import { A, Footer, Head, Header, LABS_URL, R, scrollMode } from './shared'
import { V2Pricing } from './V2Pricing'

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
      <CrowdArt />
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

// Цифры уже есть на сайте: 20–30 креативов на /creatives, неделя-две и «кабинет не объясняет почему» там же и в возражениях партнёров.
const problems = [
  { stat: '20–30', line: 'Слабый креатив жжёт бюджет.', note: 'Столько креативов в месяц проверяют обычно. За показы слабых тоже платят.' },
  { stat: '1–2 недели', line: 'Живой тест — недели и трафик.', note: 'Столько ждут, пока реклама наберёт данные для выводов.' },
  { stat: '0 причин', line: 'Правду видишь после слива.', note: 'Рекламный кабинет покажет клики, но не скажет, почему не купили.' },
]

function Problem() {
  return (
    <section id="problem" className="v2-section">
      <div className="v2-wrap">
        <Head title="Классический запуск" muted="сжигает бюджет до первой заявки" art={artBurn} />
        <div className="v2-row v2-row--3">
          {problems.map((p, i) => (
            <R key={p.line} className="v2-cell" delay={i * 0.09}>
              <p className="v2-stat">{p.stat}</p>
              <p className="v2-cell__big">{p.line}</p>
              <p>{p.note}</p>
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
                // Вкладки стоят в одну строку и листаются: выбранную ставим по центру.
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

// Объём проверки на главной короче, чем в общих данных: одна строка под процентом.
const checked: Record<string, { stat: string; note: string; label?: string }> = {
  'Реклама и креативы': { stat: '+1 000', note: 'реальных бизнес-креативов' },
  'Опросы и решения': { stat: '+150к', note: 'реальных опросов' },
  'Лендинги и сайты': { stat: '+50', note: 'реальных сайтов', label: 'Совпадение с данными веб-аналитики' },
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
              <p className="v2-cell__note">{checked[m.kicker].label ?? matchOf(m.body).label}</p>
              <p className="v2-cell__foot">
                <b>{checked[m.kicker].stat}</b> {checked[m.kicker].note}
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
            <DotArt src={artHelix} className="v2-art--helix" />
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

type PageProps = { onBookCall: (ctx?: LeadContext) => void }

/** Страницы нового дизайна: главная / и тарифы /pricing. */
export function V2Page({ path, onBookCall }: PageProps & { path: string }) {
  return path === '/pricing' ? <V2Pricing onBookCall={onBookCall} /> : <V2Home onBookCall={onBookCall} />
}

/** Главная. Прежний дизайн лежит на /v1, тексты общие. */
function V2Home({ onBookCall }: PageProps) {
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
          <AudienceMapSection
            compact
            renderCountry={(code, paths, center) => <CountryDots key={code} paths={paths} center={center} />}
          />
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
