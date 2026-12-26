import { useState } from 'react'
import { MotionConfig } from 'framer-motion'
import artPartners from '../assets/art-partners.webp'
import { PARTNERS_LIST_PATH } from '../components/PricingSection'
import { partnersRu } from '../i18n/partners.ru'
import { pricingRu as T } from '../i18n/pricing.ru'
import { track } from '../lib/analytics'
import type { LeadContext } from '../lib/leads'
import { PARTNER_PRICING, adTestsFor, formatNumber, formatTenge, publicPrice, tpl, type PartnerPlanRow } from '../lib/partnerPricing'
import { ads100Label, planText, priceText, type Billing } from '../lib/planText'
import { A, Footer, Head, Header, LABS_URL, R } from './shared'

type Audience = PartnerPlanRow['audience']

const BADGES: Partial<Record<PartnerPlanRow['id'], string>> = {
  pro: T.card.popularBadge,
  team: T.card.recommendedBadge,
  agency: T.card.agencyBadge,
}

/** Скидка первым клиентам. Только помесячная оплата; саму скидку должна применять оплата в Labs. */
const FIRST = { plans: ['solo', 'pro'] as string[], off: 0.5, months: 3, seats: 100 }
const firstPrice = (row: PartnerPlanRow, billing: Billing) =>
  billing === 'month' && typeof row.retail === 'number' && FIRST.plans.includes(row.id)
    ? Math.floor((publicPrice(row.retail) * (1 - FIRST.off)) / 100) * 100
    : null

function Plan({ row, billing, onSelect }: { row: PartnerPlanRow; billing: Billing; onSelect: (row: PartnerPlanRow) => void }) {
  const custom = row.id === 'custom'
  const free = row.id === 'free'
  const main = row.id === 'pro' || row.id === 'team'
  const features = [
    { key: 'credits', value: planText(row.credits), label: T.card.credits },
    {
      key: 'ads10',
      value: typeof row.credits === 'number' ? formatNumber(adTestsFor(row.credits, 10)) : T.card.contract,
      label: T.card.ads10,
    },
    { key: 'ads100', value: planText(row.ads100), label: ads100Label(row.ads100) },
    { key: 'maxPeople', value: planText(row.maxPeople), label: T.card.maxPeople },
    // Подпись здесь слева, поэтому «CRM» это подпись, а не значение, как на /v1/pricing.
    ...(row.teamSeats
      ? [
          { key: 'crm', value: T.card.crm.label, label: T.card.crm.value },
          {
            key: 'teamSeats',
            value: typeof row.teamSeats === 'number' ? `${T.card.upTo} ${row.teamSeats}` : T.card.contract,
            label: T.card.teamSeats,
          },
        ]
      : []),
  ]
  const promo = firstPrice(row, billing)
  return (
    <article className={`v2-plan ${main ? 'v2-plan--main' : ''}`} data-testid={`plan-${row.id}`}>
      <div className="v2-plan__top">
        <h2>{partnersRu.tariffs.planNames[row.id]}</h2>
        {BADGES[row.id] ? <span>{BADGES[row.id]}</span> : null}
      </div>
      <div className="v2-plan__cost">
        <p className="v2-plan__price">{promo === null ? priceText(row, billing) : formatTenge(promo)}</p>
        {custom ? null : <p className="v2-plan__period">{T.card.perMonth}</p>}
      </div>
      {/* Строка есть у всех карточек, чтобы списки стояли вровень. */}
      {billing === 'year' ? <p className="v2-plan__yearly">{free || custom ? '\u00a0' : 'при оплате за год'}</p> : null}
      {billing === 'month' && row.audience === 'people' ? (
        <p className="v2-plan__yearly">
          {promo === null ? (
            '\u00a0'
          ) : (
            <>
              <s>{priceText(row, billing)}</s> · −{FIRST.off * 100}% первые {FIRST.months} месяца для первых {FIRST.seats}
            </>
          )}
        </p>
      ) : null}
      <dl>
        {features.map((f) => (
          <div key={f.key}>
            <dt>{f.label}</dt>
            <dd>{f.value}</dd>
            {f.key === 'ads100' && typeof row.ads100 === 'number' ? <dd className="v2-plan__hint">Тест рекламы идёт отдельно, на 100 людей</dd> : null}
          </div>
        ))}
      </dl>
      <button type="button" className={`v2-btn ${main ? 'v2-btn--red' : 'v2-btn--line'}`} onClick={() => onSelect(row)}>
        {free ? T.card.cta.free : custom ? T.card.cta.custom : T.card.cta.select}
      </button>
    </article>
  )
}

/** Переключатели, карточки и примечания: на /pricing это вся страница, на лендингах блок. */
export function Plans({ onBookCall, page = false }: { onBookCall: (ctx?: LeadContext) => void; page?: boolean }) {
  const Title = page ? 'h1' : 'h2'
  const [audience, setAudience] = useState<Audience>('people')
  const [billing, setBilling] = useState<Billing>('month')

  const select = (row: PartnerPlanRow) => {
    track('pricing_plan_clicked', { plan_id: row.id, audience, billing })
    if (row.id === 'free') {
      window.open(LABS_URL, '_blank', 'noopener,noreferrer')
      return
    }
    const billingLabel =
      billing === 'year'
        ? `${T.billing.year} ${T.billing.yearDiscount}`
        : firstPrice(row, billing) === null
          ? T.billing.month
          : `${T.billing.month}, скидка первым ${FIRST.seats}`
    onBookCall({ source: 'booking', plan: `${partnersRu.tariffs.planNames[row.id]} (${T.audience[audience]} · ${billingLabel})` })
  }

  return (
    <section id="pricing" className={page ? 'v2-pricing' : 'v2-section v2-pricing--block'}>
      <div className="v2-wrap">
              <R className="v2-pricing__head">
                <Title>
                  Тарифы <span className={page ? 'v2-h1-light' : 'v2-t2'}>и цены</span>
                </Title>
                <div className="v2-pricing__switches">
                  <div className="v2-switch" role="tablist" aria-label={T.switchLabel}>
                    {(['people', 'business'] as const).map((id) => (
                      <button
                        key={id}
                        type="button"
                        role="tab"
                        aria-selected={audience === id}
                        onClick={() => {
                          setAudience(id)
                          track('pricing_audience_switched', { audience: id })
                        }}
                      >
                        {T.audience[id]}
                      </button>
                    ))}
                  </div>
                  <div className="v2-switch" role="tablist" aria-label={T.billingLabel}>
                    {(['month', 'year'] as const).map((id) => (
                      <button
                        key={id}
                        type="button"
                        role="tab"
                        aria-selected={billing === id}
                        onClick={() => {
                          setBilling(id)
                          track('pricing_billing_switched', { billing: id })
                        }}
                      >
                        {T.billing[id]}
                        {id === 'year' ? <em>{T.billing.yearDiscount}</em> : null}
                      </button>
                    ))}
                  </div>
                </div>
              </R>
              <R className="v2-plans" delay={0.09}>
                {PARTNER_PRICING.plans
                  .filter((p) => p.audience === audience)
                  .map((row) => (
                    <Plan key={row.id} row={row} billing={billing} onSelect={select} />
                  ))}
              </R>
              <div className="v2-pricing__notes">
                <p>{tpl(T.topup)}</p>
                <p>{T.billingNote}</p>
              </div>
      </div>
    </section>
  )
}

/** Тарифы. Цены, пакеты и тексты общие с /v1/pricing. */
export function V2Pricing({ onBookCall }: { onBookCall: (ctx?: LeadContext) => void }) {
  return (
    <MotionConfig reducedMotion="user">
      <div className="v2">
        <Header />
        <main>
          <Plans onBookCall={onBookCall} page />
          <section className="v2-section">
            <div className="v2-wrap">
              <Head title="Или используй mimora" muted="через партнёров" lead={T.viaPartners.body} art={artPartners}>
                <A href={PARTNERS_LIST_PATH} className="v2-btn v2-btn--ink v2-head__btn">
                  {T.viaPartners.button}
                </A>
              </Head>
            </div>
          </section>
        </main>
        <Footer onBookCall={() => onBookCall({ source: 'footer' })} />
      </div>
    </MotionConfig>
  )
}
