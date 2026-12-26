import { useEffect, useRef, useState, type RefObject } from 'react'
import { AnimatePresence, MotionConfig, animate, motion } from 'framer-motion'
import artBurn from '../assets/art-burn.webp'
import peoplePoster from '../assets/auth-people.jpg'
import peopleSrc from '../assets/auth-people.mp4'
import { AudienceMapSection } from '../components/AudienceMapSection'
import { CountryDots } from './CountryDots'
import { cards } from '../components/BehaviorSection'
import { ComparisonSection } from '../components/ComparisonSection'
import { faqs } from '../components/Faq'
import { HeroVideoReveal } from '../components/HeroVideoReveal'
import { LetterReveal } from '../components/MotionText'
import { SmartScanner } from '../components/SmartScanner'
import { layers } from '../components/PersonLayersSection'
import { partnersRu } from '../i18n/partners.ru'
import { solutionTabs } from '../i18n/solutionTabs.ru'
import { track } from '../lib/analytics'
import type { LeadContext } from '../lib/leads'
import { tpl } from '../lib/partnerPricing'
import { FaqSection, Validation } from './blocks'
import { CrowdArt } from './DotArt'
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
            <span className="v2-h1-strong">Тестируй что угодно</span>{' '}
            <span className="v2-h1-light">на AI-аудитории до запуска</span>
          </h1>
          <div className="v2-hero__copy">
            <p>Симулируем поведение и реакции людей: что поняли, что зацепило, чему не поверили и что остановит решение.</p>
            <p>Находи слабые места в маркетинге, продукте и коммуникации до того, как потратишь деньги.</p>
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
        <Head
          eyebrow="Знакомо каждому, кто запускал рекламу."
          title="Обычный запуск"
          muted="сжигает твой бюджет"
          art={artBurn}
        />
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

/** Листаемый ряд: `more` — справа есть ещё; при первом показе ряд один раз сдвигается и возвращается. */
function useRowHint(ref: RefObject<HTMLDivElement | null>) {
  const [more, setMore] = useState(false)
  useEffect(() => {
    const row = ref.current
    if (!row) return
    const room = () => row.scrollWidth - row.clientWidth - row.scrollLeft
    const update = () => setMore(room() > 4)
    update()
    row.addEventListener('scroll', update, { passive: true })
    const resize = new ResizeObserver(update)
    resize.observe(row)

    let hint: { stop: () => void } | undefined
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        seen.disconnect()
        if (row.scrollLeft > 0 || room() <= 4 || scrollMode() === 'auto') return
        hint = animate(0, [0, Math.min(64, room()), 0], {
          duration: 1.5,
          delay: 0.5,
          ease: 'easeInOut',
          onUpdate: (x) => { row.scrollLeft = x },
        })
      },
      { threshold: 0.9 },
    )
    seen.observe(row)
    // Человек сам взялся за ряд — подсказка не нужна.
    const cancel = () => {
      seen.disconnect()
      hint?.stop()
    }
    const events = ['pointerdown', 'touchstart', 'wheel', 'keydown'] as const
    events.forEach((name) => row.addEventListener(name, cancel, { passive: true }))
    return () => {
      cancel()
      resize.disconnect()
      row.removeEventListener('scroll', update)
      events.forEach((name) => row.removeEventListener(name, cancel))
    }
  }, [ref])
  return more
}

function Solution() {
  const rowRef = useRef<HTMLDivElement>(null)
  const more = useRowHint(rowRef)
  const [active, setActive] = useState(solutionTabs[0].id)
  const tab = solutionTabs.find((t) => t.id === active) ?? solutionTabs[0]
  return (
    <section id="solution" className="v2-section">
      <div className="v2-wrap">
        <Head title="Что можно" muted="тестировать" />
        <div ref={rowRef} className={more ? 'v2-tabs has-more' : 'v2-tabs'} role="tablist" aria-label="Что проверяем">
          {solutionTabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab.id === t.id}
              onClick={(e) => {
                setActive(t.id)
                // На телефоне вкладки стоят в одну строку и листаются: выбранную ставим по центру.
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
            className="v2-answer"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22 }}
          >
            <p>{tab.steps[0].body.join(' ')}</p>
            <ol aria-label="Что получаешь">
              {tab.steps.slice(1).map((step) => (
                <li key={step.title}>{step.title}</li>
              ))}
            </ol>
          </motion.div>
        </AnimatePresence>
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
          title="Вот что делает их"
          muted="AI-людьми."
          lead="У каждого AI-человека mimora — своя личность, своя жизнь, свои данные"
        />
      </div>
      </div>
      <div className="v2-wrap">
        <div className="v2-row v2-row--3 v2-swipe">
          {cards.map((card, i) => (
            <R key={card.num} className="v2-cell" delay={i * 0.09}>
              <p className="v2-index">{card.num}</p>
              <h3>{toPeople(card.title)}</h3>
              <p>{toPeople(card.body)}</p>
            </R>
          ))}
        </div>
        <details className="v2-more">
          <summary><span>6 слоёв каждого <span style={{ whiteSpace: 'nowrap' }}>AI-человека</span></span></summary>
          <div className="v2-row v2-row--3 v2-row--grid">
            {layers.map((layer) => (
              <div key={layer.num} className="v2-cell">
                <h3>{layer.title}</h3>
                <p>{layer.body}</p>
              </div>
            ))}
          </div>
        </details>
        <div className="v2-people__foot">
          <p>Не промпт в ChatGPT: реакции считает наш движок Helixa.</p>
          <A href="/whitepaper" className="v2-link">
            Подробнее про движок →
          </A>
          <a
            className="v2-link"
            href={LABS_URL}
            target="_blank"
            rel="noreferrer"
            onClick={() => track('behavior_cta_clicked', { target: 'labs' })}
          >
            Открыть платформу ↗
          </a>
        </div>
      </div>
    </section>
  )
}

/** На /v2 герои — AI-люди, а не агенты; общие тексты v1 не меняем. */
const toPeople = (text: string) => text.replace('Наши агенты', 'Наши AI-люди').replace('Агенты', 'AI-люди')

function Partner({ onBookCall }: { onBookCall: (ctx: LeadContext) => void }) {
  return (
    <section id="partner-offer" className="v2-section">
      <div className="v2-wrap">
        <Head
          eyebrow="Партнёрам · агентствам и маркетологам"
          title="Стань партнёром"
          muted="mimora"
          lead="Мы развиваемся через партнёров: агентства и специалисты приводят клиентов и получают долю с их подписок."
        />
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
          <p className="v2-note v2-ctas__side">
            Ты клиент и нужен разбор своего оффера?{' '}
            <button
              type="button"
              className="v2-inline"
              onClick={() => {
                track('entry_offer_cta_clicked', { action: 'client_review' })
                onBookCall({ source: 'booking' })
              }}
            >
              Запишись на 15 минут
            </button>
          </p>
        </div>
      </div>
    </section>
  )
}

/** FAQ главной: ответ про партнёров подставляет актуальные цифры, вопрос про чат-боты называет их по именам. */
const CHATBOTS = 'Чем отличается от ChatGPT?'
const homeFaq = faqs.map((f) => {
  if (f.q === partnersRu.home.faqQ) return { q: f.q, a: tpl(partnersRu.home.faqA) }
  return f.q === CHATBOTS ? { q: 'Чем отличается от ChatGPT, Gemini, Claude и других?', a: f.a } : f
})
/** Этот вопрос открыт сразу. */
const openFaq = faqs.findIndex((f) => f.q === CHATBOTS)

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
          <ComparisonSection costRow />
          <Partner onBookCall={onBookCall} />
          <FaqSection title="Вопросы?" items={homeFaq} first={5} open={openFaq} />
        </main>
        <Footer onBookCall={() => onBookCall({ source: 'footer' })} />
      </div>
    </MotionConfig>
  )
}
