import { useEffect, useState, type ReactNode } from 'react'
import { MotionConfig } from 'framer-motion'
import artMoney from '../assets/art-money.webp'
import { PartnerApplyModal, openPartnerApply } from '../components/partners/PartnerApplyModal'
import { MATERIALS_PATH, OBJECTIONS_PATH, PARTNERS_LIST_PATH } from '../components/partners/partnersShared'
import { usePartnerMode, type PartnerMode } from '../components/partners/usePartnerMode'
import { DIRECTORY_PARTNERS } from '../data/partnersDirectory'
import { VALIDATION_DISCLAIMER } from '../data/validationMetrics'
import { partnersRu as T } from '../i18n/partners.ru'
import { track } from '../lib/analytics'
import type { LeadContext } from '../lib/leads'
import { PARTNER_PRICING, formatNumber, formatTenge, planPartnerClientDisplay, promoEarnAtZeroDiscount, tpl, type PartnerPlanRow } from '../lib/partnerPricing'
import { FaqSection, ValidationRow } from './blocks'
import { DotArt } from './DotArt'
import { PartnerCalculator } from './PartnerCalculator'
import { A, Footer, Head, Header, R, scrollMode } from './shared'

/** Двухцветный заголовок из одной строки словаря: серым идёт её конец, начиная с `from`. */
function two(text: string, from: string) {
  const line = tpl(text).replace(/\s+/g, ' ')
  const at = line.indexOf(from)
  return at > 0 ? { title: line.slice(0, at).trim(), muted: line.slice(at) } : { title: line }
}

function Section({ id, children }: { id: string; children: ReactNode }) {
  return (
    <section id={id} className="v2-section">
      <div className="v2-wrap">{children}</div>
    </section>
  )
}

function ApplyButton({ children }: { children: ReactNode }) {
  return (
    <button type="button" className="v2-btn v2-btn--red" onClick={openPartnerApply}>
      {children}
    </button>
  )
}

function List({ items }: { items: readonly string[] }) {
  return (
    <ul className="v2-list">
      {items.map((item) => (
        <li key={item}>{tpl(item)}</li>
      ))}
    </ul>
  )
}

function Hero() {
  const names = DIRECTORY_PARTNERS.map((p) => p.name)
  return (
    <>
      <section className="v2-lhero v2-lhero--art v2-lhero--money">
        <div className="v2-wrap v2-lhero__row">
          <R className="v2-hero__text">
            <p className="v2-eyebrow">{T.hero.eyebrow}</p>
            <h1>
              <span className="v2-h1-strong">{T.hero.titleLines[0]}</span> <span className="v2-h1-light">{T.hero.titleLines[1]}</span>
            </h1>
            <div className="v2-hero__copy">
              {T.hero.subtitleLines.map((line) => (
                <p key={line}>{tpl(line)}</p>
              ))}
            </div>
            <div className="v2-ctas">
              <ApplyButton>{T.hero.ctaApply}</ApplyButton>
              <button type="button" className="v2-link" onClick={() => document.getElementById('partner-calc')?.scrollIntoView({ behavior: scrollMode() })}>
                {T.hero.ctaCalc}
              </button>
            </div>
          </R>
          <DotArt src={artMoney} />
        </div>
      </section>
      <section className="v2-section">
        <div className="v2-wrap">
          <div className="v2-row v2-row--3">
            {T.hero.facts.map((fact, i) => (
              <R key={fact} className="v2-cell" delay={i * 0.09}>
                <p className="v2-cell__big">{tpl(fact)}</p>
              </R>
            ))}
          </div>
          {names.length > 0 ? (
            <div className="v2-after">
              <p>
                {T.proof.directoryLead}: {names.join(' · ')}
              </p>
              <A href={PARTNERS_LIST_PATH} className="v2-link">
                {T.proof.directoryCta} →
              </A>
            </div>
          ) : null}
        </div>
      </section>
    </>
  )
}

const LADDER_PLANS = ['pro', 'team', 'agency'] as const

function Ladder() {
  const last = PARTNER_PRICING.ladder.length - 1
  return (
    <Section id="partner-ladder">
      <Head {...two(T.ladder.title, 'количество клиентов')} lead={tpl(T.ladder.lead)} />
      <R className="v2-plans">
        {PARTNER_PRICING.ladder.map((n, i) => (
          <article key={n} className={`v2-plan ${i === 1 ? 'v2-plan--main' : ''}`}>
            <div className="v2-plan__cost v2-plan__cost--first">
              <p className="v2-plan__price">{i === last ? `${n}+` : n}</p>
              <p className="v2-plan__period">{T.ladder.clients}</p>
            </div>
            <dl>
              {LADDER_PLANS.map((id) => (
                <div key={id}>
                  <dt>{T.tariffs.planNames[id]}</dt>
                  <dd>
                    {formatTenge(promoEarnAtZeroDiscount(PARTNER_PRICING.retail[id]).earnMid * n)} {T.ladder.perMonthSuffix}
                  </dd>
                </div>
              ))}
            </dl>
          </article>
        ))}
      </R>
      <div className="v2-pricing__notes">
        <p>{tpl(T.ladder.promoNote)}</p>
      </div>
    </Section>
  )
}

function Sell() {
  return (
    <Section id="partner-sell">
      <Head eyebrow={T.sell.eyebrow} {...two(T.sell.title, 'продавать')}>
        <p className="v2-lead v2-lead--wide">{T.sell.body}</p>
      </Head>
      <ValidationRow />
      <R className="v2-after">
        <p>{VALIDATION_DISCLAIMER}</p>
        <A href="/" className="v2-link">
          {T.sell.cta} →
        </A>
      </R>
    </Section>
  )
}

const MODES = ['referral', 'resale'] as const

function ModeSwitch({ mode, onChange, idPrefix = 'partner-tab', tabIndex }: { mode: PartnerMode; onChange: (mode: PartnerMode) => void; idPrefix?: string; tabIndex?: number }) {
  return (
    <div className="v2-switch" role="tablist" aria-label={T.models.switchLabel}>
      {MODES.map((id) => (
        <button
          key={id}
          type="button"
          role="tab"
          id={`${idPrefix}-${id}`}
          aria-selected={mode === id}
          aria-controls="partner-model-panel"
          tabIndex={tabIndex}
          onClick={() => onChange(id)}
        >
          {T.models[id].tab}
        </button>
      ))}
    </div>
  )
}

function Models({ mode, onChange }: { mode: PartnerMode; onChange: (mode: PartnerMode) => void }) {
  const model = T.models[mode]
  return (
    <Section id="partner-models">
      <Head {...two(T.models.title, 'модель')}>
        <div id="partner-models-switch" className="v2-head__btn">
          <ModeSwitch mode={mode} onChange={onChange} />
        </div>
      </Head>
      <div id="partner-model-panel" role="tabpanel" aria-labelledby={`partner-tab-${mode}`}>
        <ol className="v2-row v2-row--3 v2-flow">
          {model.flow.map((step, i) => (
            <li key={i} className="v2-cell">
              <p className="v2-eyebrow">{step.title}</p>
              <p className="v2-cell__big">{tpl(step.text)}</p>
            </li>
          ))}
        </ol>
        <div className="v2-facts">
          <p className="v2-eyebrow">Кому подходит</p>
          <div>
            {model.points.map((point) => (
              <p key={point}>{tpl(point)}</p>
            ))}
          </div>
        </div>
      </div>
    </Section>
  )
}

/** Цена и заработок с одного клиента на тарифе по выбранной модели. */
function tariffCells(row: PartnerPlanRow, mode: PartnerMode) {
  const unit = `\u00A0${T.tariffs.cells.perMonth}`
  if (typeof row.retail !== 'number') {
    return { price: `${T.tariffs.cells.from} ${formatNumber(PARTNER_PRICING.custom.minPrice)}${unit}`, was: null, earn: T.tariffs.cells.contract }
  }
  const { price, compareAt } = planPartnerClientDisplay(row.retail)
  // По промокоду показываем заработок за год (первая оплата + 11 следующих), в перепродаже — разницу за месяц.
  const earn =
    mode === 'referral'
      ? formatTenge(promoEarnAtZeroDiscount(row.retail).earnFirstYear)
      : `${formatNumber((compareAt ?? row.retail) - price)}${unit}`
  return { price: `${formatNumber(price)}${unit}`, was: compareAt, earn }
}

function Tariffs({ mode }: { mode: PartnerMode }) {
  const H = T.tariffs.headers
  const priceLabel = mode === 'resale' ? H.resalePrice : H.price
  const earnLabel = mode === 'referral' ? tpl(H.promoEarnZero) : H.share
  return (
    <Section id="partner-tariffs">
      <Head {...two(T.models[mode].title, 'и п')} />
      <table className="v2-ptable" data-testid="tariff-table">
        <thead>
          <tr>
            <th scope="col">{H.plan}</th>
            <th scope="col">{H.credits}</th>
            <th scope="col">{priceLabel}</th>
            <th scope="col">{earnLabel}</th>
          </tr>
        </thead>
        <tbody>
          {PARTNER_PRICING.plans
            .filter((row) => row.id !== 'free')
            .map((row) => {
              const { price, was, earn } = tariffCells(row, mode)
              return (
                <tr key={row.id} data-testid={`tariff-${row.id}`}>
                  <th scope="row">{T.tariffs.planNames[row.id]}</th>
                  <td data-label={H.credits}>
                    {typeof row.credits === 'number' ? formatNumber(row.credits) : `${T.tariffs.cells.from} ${formatNumber(PARTNER_PRICING.custom.minCredits)}`}
                  </td>
                  <td data-label={priceLabel}>
                    <span>
                      {was === null ? null : <s>{formatTenge(was)}</s>} {price}
                    </span>
                  </td>
                  <td data-label={earnLabel}>
                    <b>{earn}</b>
                  </td>
                </tr>
              )
            })}
        </tbody>
      </table>
      <p className="v2-note">{tpl(T.tariffs.siteNote[mode])}</p>
    </Section>
  )
}

function Cabinet() {
  const C = T.benefits.cabinet
  return (
    <Section id="partner-cabinet">
      <Head eyebrow="В разработке" {...two(C.title, 'партнёра')} lead={C.lead} />
      <div className="v2-row v2-row--2">
        <div className="v2-cell">
          <h3>{C.nowTitle}</h3>
          <List items={C.now} />
        </div>
        <div className="v2-cell">
          <h3>{C.soonTitle}</h3>
          <List items={C.soon} />
        </div>
      </div>
      <p className="v2-note">{C.note}</p>
    </Section>
  )
}

function Materials() {
  return (
    <Section id="partner-materials">
      <Head {...two(T.materials.title, 'все материалы')} />
      <div className="v2-row v2-row--3 v2-row--grid v2-cards">
        {T.materials.cards.map((card) => (
          <A key={card.id} href={card.id === 'material-objections' ? OBJECTIONS_PATH : `${MATERIALS_PATH}#${card.id}`} className="v2-cell">
            <h3>{card.title}</h3>
            <p>{card.text}</p>
          </A>
        ))}
      </div>
      <div className="v2-ctas">
        <A href={MATERIALS_PATH} className="v2-btn v2-btn--ink">
          {T.materials.button}
        </A>
      </div>
    </Section>
  )
}

function Start() {
  return (
    <Section id="partner-start">
      <Head {...two(T.benefits.startTitle, 'начать')} />
      <div className="v2-row v2-row--4 v2-row--num">
        {T.benefits.start.map((step, i) => (
          <R key={step} className="v2-cell" delay={i * 0.09}>
            <p className="v2-index">{String(i + 1).padStart(2, '0')}</p>
            <p>{tpl(step)}</p>
          </R>
        ))}
      </div>
      <div className="v2-facts">
        <h3>{T.benefits.pilotTitle}</h3>
        <List items={T.benefits.pilot} />
      </div>
    </Section>
  )
}

function Apply() {
  const { taken, total } = PARTNER_PRICING.pilotSlots
  const label = `${T.form.slotsPrefix} ${total} ${T.form.slotsSuffix}`
  return (
    <Section id="partner-apply">
      <div className="v2-apply">
        <Head {...two(T.form.title, 'зарабатывать')} lead={T.form.ctaLead}>
          <div className="v2-ctas">
            <ApplyButton>{T.form.ctaButton}</ApplyButton>
          </div>
        </Head>
        <div className="v2-slots" data-testid="pilot-slots">
          <p className="v2-slots__top">
            <span>{label}</span>
            <b>
              {taken} / {total}
            </b>
          </p>
          <div role="progressbar" aria-label={label} aria-valuenow={taken} aria-valuemin={0} aria-valuemax={total}>
            {Array.from({ length: total }, (_, i) => (
              <i key={i} className={i < taken ? 'is-taken' : undefined} />
            ))}
          </div>
          <p className="v2-slots__foot">
            <span>
              {T.form.slotsTaken}: {taken}
            </span>
            <span>
              {T.form.slotsLeft}: {Math.max(0, total - taken)}
            </span>
          </p>
        </div>
      </div>
      <p className="v2-note" data-testid="partners-fine">
        {T.fine}
      </p>
    </Section>
  )
}

const faq = T.faq.items.map((item) => ({ q: item.q, a: tpl(item.a) }))

/** Партнёрская программа (/partners). Тексты в i18n/partners.ru.ts, цифры в lib/partnerPricing.ts. */
export function V2Partners({ onBookCall }: { onBookCall: (ctx?: LeadContext) => void }) {
  const [mode, setMode] = usePartnerMode()
  const [floating, setFloating] = useState(false)

  // Переключатель модели остаётся под рукой, пока на экране тарифы и калькулятор.
  useEffect(() => {
    const update = () => {
      const from = document.getElementById('partner-models-switch')?.getBoundingClientRect()
      const to = document.getElementById('partner-calc')?.getBoundingClientRect()
      if (from && to) setFloating(from.bottom < 72 && to.bottom > window.innerHeight * 0.7)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  const changeMode = (next: PartnerMode) => {
    if (next === mode) return
    setMode(next)
    track('partners_mode_change', { mode: next })
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="v2">
        <Header />
        <main className="v2-partners" data-mode={mode}>
          <Hero />
          <Ladder />
          <Sell />
          <Models mode={mode} onChange={changeMode} />
          <Tariffs mode={mode} />
          <Section id="partner-calc">
            <Head {...two(T.calc.title, 'сколько')} />
            <PartnerCalculator mode={mode} />
            <div className="v2-ctas">
              <ApplyButton>{T.calcCta.button}</ApplyButton>
              <p>{T.calcCta.lead}</p>
            </div>
          </Section>
          <Cabinet />
          <Materials />
          <Start />
          <FaqSection id="partner-faq" title={T.faq.title} items={faq} first={6} />
          <Apply />
        </main>
        <div className={`v2-float ${floating ? 'is-visible' : ''}`} aria-hidden={!floating} data-testid="floating-mode-switch">
          <ModeSwitch mode={mode} onChange={changeMode} idPrefix="partner-floating-tab" tabIndex={floating ? 0 : -1} />
        </div>
        <Footer onBookCall={() => onBookCall({ source: 'footer' })} />
      </div>
      <div className="v2-modal">
        <PartnerApplyModal mode={mode} />
      </div>
    </MotionConfig>
  )
}
