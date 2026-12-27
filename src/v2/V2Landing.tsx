import '@fontsource-variable/onest'
import './v2.css'
import type { ReactNode } from 'react'
import { MotionConfig } from 'framer-motion'
import artCreatives from '../assets/art-creatives.webp'
import artBuild from '../assets/art-build.webp'
import artFunnel from '../assets/art-funnel.webp'
import artInterview from '../assets/art-interview.webp'
import artPiles from '../assets/art-piles.webp'
import artRanking from '../assets/art-ranking.webp'
import artSilence from '../assets/art-silence.webp'
import { LazyRoaster } from '../components/landings/LazyRoaster'
import { scrollToRoaster } from '../components/landings/landingCta'
import { creativesLandingRu } from '../i18n/creatives.ru'
import { custdevLandingRu } from '../i18n/custdev.ru'
import { objectionsLandingRu } from '../i18n/objections.ru'
import { pricingRu } from '../i18n/pricing.ru'
import { roastLandingRu } from '../i18n/roast.ru'
import { track } from '../lib/analytics'
import type { LeadContext } from '../lib/leads'
import { PARTNERS_LIST_PATH } from '../lib/partnerPaths'
import { FaqSection, Validation } from './blocks'
import { CreativesArt, CustdevArt, ObjectionsArt, RoastArt } from './LandingArt'
import { A, Footer, Head, Header, LABS_URL, R } from './shared'
import { Plans } from './V2Pricing'

type Book = (ctx?: LeadContext) => void
type Card = { num?: string; title: string; body: string }

/** Крупная кнопка первого экрана и кнопки внутри страницы: в прожарку или в Labs. */
function Cta({ children, event, labs, placement, ink }: { children: ReactNode; event: string; labs?: boolean; placement: string; ink?: boolean }) {
  const className = `v2-btn ${ink ? 'v2-btn--ink' : 'v2-btn--red'}`
  return labs ? (
    <a className={className} href={LABS_URL} target="_blank" rel="noreferrer" onClick={() => track(event, { action: 'labs', placement })}>
      {children}
    </a>
  ) : (
    <a
      className={className}
      href="#ai-roaster-slot"
      onClick={(e) => {
        e.preventDefault()
        scrollToRoaster(event, placement === 'hero' ? 'roast' : placement)
      }}
    >
      {children}
    </a>
  )
}

/** Первый экран: текст слева, своя сцена справа (на телефоне снизу). */
function Intro({ art, eyebrow, title, subtitle, note, cta, secondary, onSecondary }: {
  art: ReactNode
  eyebrow: string
  title: [string, string]
  subtitle: string
  note?: string
  cta: ReactNode
  secondary: string
  onSecondary: () => void
}) {
  return (
    <section className="v2-lhero">
      <div className="v2-wrap v2-lhero__row">
        <R className="v2-hero__text">
          <p className="v2-eyebrow">{eyebrow}</p>
          <h1>
            <span className="v2-h1-strong">{title[0]}</span> <span className="v2-h1-light">{title[1]}</span>
          </h1>
          <div className="v2-hero__copy">
            <p>{subtitle}</p>
          </div>
          <div className="v2-ctas">
            {cta}
            <button type="button" className="v2-link" onClick={onSecondary}>
              {secondary}
            </button>
          </div>
          {note ? <p className="v2-note">{note}</p> : null}
        </R>
        {art}
      </div>
    </section>
  )
}

/** Номер из «01 · Гипотеза» показываем крупно, название — заголовком. */
function split(card: Card): Card {
  if (card.num) return card
  const [num, title] = card.title.split(' · ')
  return { num, title, body: card.body }
}

function Cards({ cards, four }: { cards: readonly Card[]; four?: boolean }) {
  return (
    <div className={`v2-row ${four ? 'v2-row--4 v2-row--num' : 'v2-row--3'}`}>
      {cards.map(split).map((c, i) => (
        <R key={c.title} className="v2-cell" delay={i * 0.09}>
          <p className="v2-index">{c.num}</p>
          <h3>{c.title}</h3>
          <p>{c.body}</p>
        </R>
      ))}
    </div>
  )
}

type Finding = { id: string; severity: string; title: string; detail: string; fix: string }

/** Три находки из примера отчёта. */
function Findings({ items }: { items: readonly Finding[] }) {
  return (
    <div className="v2-row v2-row--3">
      {items.map((item, i) => (
        <R key={item.id} className="v2-cell v2-finding" delay={i * 0.09}>
          <p className="v2-finding__top">
            <span>{item.id}</span>
            <em>{item.severity === 'HIGH' ? 'важно' : 'средне'}</em>
          </p>
          <h3>{item.title}</h3>
          <p>{item.detail}</p>
          <p className="v2-finding__fix">
            <b>Правка:</b> {item.fix}
          </p>
        </R>
      ))}
    </div>
  )
}

function Creatives({ onBookCall }: { onBookCall: Book }) {
  const T = creativesLandingRu
  return (
    <>
      <Intro
        art={<CreativesArt />}
        eyebrow={T.hero.eyebrow}
        title={['Отбирай рабочие креативы', 'без слива бюджета']}
        subtitle={T.hero.subtitle}
        cta={<Cta event="creatives_cta_clicked" placement="hero">{T.hero.ctaPrimary}</Cta>}
        secondary={T.hero.ctaSecondary}
        onSecondary={() => {
          track('creatives_cta_clicked', { action: 'booking' })
          onBookCall({ source: 'booking', niche: 'Реклама и креативы' })
        }}
      />
      <section className="v2-section">
        <div className="v2-wrap">
          <div className="v2-row v2-row--3">
            {T.hero.metrics.map((m, i) => (
              <R key={m.value} className="v2-cell" delay={i * 0.09}>
                <p className="v2-stat">{m.value}</p>
                <p>{m.label}</p>
              </R>
            ))}
          </div>
        </div>
      </section>
      <section className="v2-section">
        <div className="v2-wrap">
          <Head eyebrow={T.pain.eyebrow} title="Бюджет сгорает" muted="на проверке слабых макетов" art={artCreatives} />
          <Cards cards={T.pain.cards} />
        </div>
      </section>
      <section className="v2-section">
        <div className="v2-wrap">
          <Head title="Как проходит" muted="тест креативов" art={artRanking} />
          <Cards cards={T.steps.items} four />
          <div className="v2-ctas">
            <Cta event="creatives_cta_clicked" placement="mid" ink>{T.hero.midCta}</Cta>
          </div>
        </div>
      </section>
    </>
  )
}

function Roast({ onBookCall }: { onBookCall: Book }) {
  const T = roastLandingRu
  return (
    <>
      <Intro
        art={<RoastArt />}
        eyebrow={T.hero.eyebrow}
        title={['Узнай, почему с сайта', 'уходят без заявки']}
        subtitle={T.hero.subtitle}
        cta={<Cta event="roast_landing_cta_clicked" placement="hero">{T.hero.ctaPrimary}</Cta>}
        secondary={T.hero.ctaSecondary}
        onSecondary={() => {
          track('roast_landing_cta_clicked', { action: 'booking' })
          onBookCall({ source: 'booking', niche: 'Аудит сайта и оффера' })
        }}
      />
      <section className="v2-section">
        <div className="v2-wrap">
          <Head eyebrow={T.findings.eyebrow} title="Три дыры," muted="из-за которых трафик не окупается" art={artFunnel} />
          <Cards cards={T.findings.cards} />
        </div>
      </section>
      <section className="v2-section">
        <div className="v2-wrap">
          <Head eyebrow={T.example.eyebrow} title="Что ты получишь" muted="после прожарки" lead={T.example.source} />
          <Findings items={T.example.items} />
          <p className="v2-note">{T.example.note}</p>
          <div className="v2-ctas">
            <Cta event="roast_landing_cta_clicked" placement="mid" ink>{T.hero.midCta}</Cta>
            <p>Поправил страницу? Прогони ещё раз и сравни.</p>
          </div>
        </div>
      </section>
    </>
  )
}

function Custdev({ onBookCall }: { onBookCall: Book }) {
  const T = custdevLandingRu
  const book = (placement: string) => {
    track('custdev_cta_clicked', { action: 'booking', placement })
    onBookCall({ source: 'booking', niche: 'Фаундеры и кастдев' })
  }
  return (
    <>
      <Intro
        art={<CustdevArt />}
        eyebrow={T.hero.eyebrow}
        title={['Найди слабые места идеи', 'до разработки']}
        subtitle={T.hero.subtitle}
        note={T.hero.trust}
        cta={<Cta event="custdev_cta_clicked" placement="hero" labs>{T.hero.ctaPrimary}</Cta>}
        secondary={T.hero.ctaSecondary}
        onSecondary={() => book('hero')}
      />
      <section className="v2-section">
        <div className="v2-wrap">
          <Head eyebrow={T.pain.eyebrow} title="Первая проверка" muted="обычно случается после разработки" art={artBuild} />
          <Cards cards={T.pain.cards} />
        </div>
      </section>
      <section className="v2-section">
        <div className="v2-wrap">
          <Head title="Как проходит" muted="AI-кастдев" art={artInterview} />
          <Cards cards={T.steps.items} four />
          <div className="v2-ctas">
            <Cta event="custdev_cta_clicked" placement="mid" labs ink>{T.hero.midCta}</Cta>
          </div>
        </div>
      </section>
      <section className="v2-section">
        <div className="v2-wrap">
          <Head eyebrow={T.example.eyebrow} title="Гипотеза:" muted={T.example.hypothesis.replace('Гипотеза: ', '')} />
          <div className="v2-row v2-row--3">
            {T.example.items.map((item, i) => (
              <R key={item.author} className="v2-cell v2-quote" delay={i * 0.09}>
                <p className="v2-cell__big">{item.quote}</p>
                <p className="v2-cell__foot">{item.author}</p>
              </R>
            ))}
          </div>
          <p className="v2-note">{T.example.note}</p>
        </div>
      </section>
      <section id="custdev-start" className="v2-section">
        <div className="v2-wrap">
          <Head eyebrow={T.start.eyebrow} title="Опиши гипотезу" muted="и задай вопросы ЦА" lead={T.start.body} />
          <div className="v2-ctas v2-ctas--head">
            <Cta event="custdev_cta_clicked" placement="start" labs>{T.start.ctaPrimary}</Cta>
            <button type="button" className="v2-link" onClick={() => book('start')}>
              {T.start.ctaSecondary}
            </button>
          </div>
        </div>
      </section>
    </>
  )
}

function Objections({ onBookCall }: { onBookCall: Book }) {
  const T = objectionsLandingRu
  return (
    <>
      <Intro
        art={<ObjectionsArt />}
        eyebrow={T.hero.eyebrow}
        title={['Узнай, что мешает купить —', 'до запуска']}
        subtitle={T.hero.subtitle}
        cta={<Cta event="objections_cta_clicked" placement="hero">{T.hero.ctaPrimary}</Cta>}
        secondary={T.hero.ctaSecondary}
        onSecondary={() => {
          track('objections_cta_clicked', { action: 'booking' })
          onBookCall({ source: 'booking', niche: 'Возражения аудитории' })
        }}
      />
      <section className="v2-section">
        <div className="v2-wrap">
          <div className="v2-row v2-row--3">
            {T.hero.metrics.map((m, i) => (
              <R key={m.value} className="v2-cell" delay={i * 0.09}>
                <p className="v2-stat v2-stat--word">{m.value}</p>
                <p>{m.label}</p>
              </R>
            ))}
          </div>
        </div>
      </section>
      <section className="v2-section">
        <div className="v2-wrap">
          <Head eyebrow={T.pain.eyebrow} title="Клиент молчит на сайте" muted="и отказывает на звонке" art={artSilence} />
          <Cards cards={T.pain.cards} />
        </div>
      </section>
      <section className="v2-section">
        <div className="v2-wrap">
          <Head title="Как собираем" muted="возражения" art={artPiles} />
          <Cards cards={T.steps.items} four />
          <div className="v2-ctas">
            <Cta event="objections_cta_clicked" placement="mid" ink>{T.hero.midCta}</Cta>
          </div>
        </div>
      </section>
      <section className="v2-section">
        <div className="v2-wrap">
          <Head eyebrow={T.example.eyebrow} title="Какие возражения" muted="всплывают чаще" lead={T.example.source} />
          <Findings items={T.example.items} />
          <p className="v2-note">{T.example.note}</p>
        </div>
      </section>
    </>
  )
}

const pages = {
  '/creatives': { Body: Creatives, faq: creativesLandingRu.faq },
  '/roast': { Body: Roast, faq: roastLandingRu.faq },
  '/custdev': { Body: Custdev, faq: custdevLandingRu.faq },
  '/objections': { Body: Objections, faq: objectionsLandingRu.faq },
}

/** Лендинги «Для кого»: свой верх у каждого, дальше общие точность, тарифы, прожарка и вопросы. */
export function V2Landing({ path, onBookCall }: { path: string; onBookCall: Book }) {
  const { Body, faq } = pages[path as keyof typeof pages]
  return (
    <MotionConfig reducedMotion="user">
      <div className="v2">
        <Header />
        {/* key: при переходе между лендингами вкладки и вопросы начинают заново */}
        <main key={path}>
          <Body onBookCall={onBookCall} />
          <Validation />
          <Plans onBookCall={onBookCall} />
          <div className="v2-wrap">
            <div className="v2-after">
              <p>{pricingRu.viaPartners.body}</p>
              <A href={PARTNERS_LIST_PATH} className="v2-link">
                {pricingRu.viaPartners.button} →
              </A>
            </div>
          </div>
          <div id="ai-roaster-slot" className="v2-roaster">
            <LazyRoaster onBookCall={onBookCall} />
          </div>
          <FaqSection title={faq.title} items={faq.items} />
        </main>
        <Footer onBookCall={() => onBookCall({ source: 'footer' })} />
      </div>
    </MotionConfig>
  )
}
