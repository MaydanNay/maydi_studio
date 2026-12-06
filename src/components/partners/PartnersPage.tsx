import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { partnersRu as T } from '../../i18n/partners.ru'
import {
  PARTNER_PRICING,
  formatNumber,
  resellerPrice,
  tpl,
  type PartnerPlanId,
  type PartnerPlanRow,
} from '../../lib/partnerPricing'
import { appHref, navigate } from '../../lib/nav'
import { track } from '../../lib/analytics'
import { PartnerApplyModal, openPartnerApply } from './PartnerApplyModal'
import { PartnerCalculator } from './PartnerCalculator'
import { usePartnerMode, type PartnerMode } from './usePartnerMode'
import './partners.css'

export const OBJECTIONS_PATH = '/partners/objections'

export function ObjectionList({ items }: { items: ReadonlyArray<{ q: string; a: string }> }) {
  return (
    <div className="mx-auto max-w-[900px]">
      {items.map((o) => (
        <div key={o.q} className="grid gap-2 border-b border-[#d6d6d6] py-4 md:grid-cols-[16rem_1fr] md:gap-8">
          <p className="font-sans text-[14px] font-medium text-[#111111]">{o.q}</p>
          <p className="partners-body text-[14px]">{tpl(o.a)}</p>
        </div>
      ))}
    </div>
  )
}

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

export function Section({
  id,
  title,
  lead,
  children,
  tone,
}: {
  id: string
  title: string
  lead?: string
  children: ReactNode
  tone?: 'alt'
}) {
  return (
    <section id={id} className={`section-shell relative ${tone === 'alt' ? 'bg-[#ececec]' : ''}`}>
      <div className="page-columns" aria-hidden />
      <div className="relative z-10 mx-auto w-full max-w-[1200px] px-5 py-16 md:px-8 md:py-24">
        <h2 className="partners-title mx-auto mb-3 text-center">{title}</h2>
        {lead ? <p className="partners-body mx-auto mb-10 max-w-[56ch] text-center">{lead}</p> : <div className="mb-10" />}
        {children}
      </div>
    </section>
  )
}

function Bullets({ items }: { items: readonly string[] }) {
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item} className="partners-body flex gap-3">
          <span aria-hidden className="mt-[0.7em] h-px w-4 shrink-0 bg-[#111111]" />
          <span>{tpl(item)}</span>
        </li>
      ))}
    </ul>
  )
}

function ReferralMap({ steps }: { steps: readonly { title: string; text: string }[] }) {
  return (
    <ol className="referral-map" aria-label="Схема реферала">
      {steps.map((step, i) => (
        <li key={step.title} className="referral-map__item">
          <div className="referral-map__node">
            <p className="referral-map__title">{step.title}</p>
            <p className="referral-map__text">{tpl(step.text)}</p>
          </div>
          {i < steps.length - 1 && (
            <span className="referral-map__arrow" aria-hidden>
              →
            </span>
          )}
        </li>
      ))}
    </ol>
  )
}

function Numbered({ items }: { items: readonly string[] }) {
  return (
    <ol className="space-y-4">
      {items.map((item, i) => (
        <li key={item} className="partners-body flex gap-4">
          <span className="shrink-0 font-[family-name:var(--font-jetbrains)] text-[12px] text-[#6b6b6b]">
            {String(i + 1).padStart(2, '0')}
          </span>
          <span>{tpl(item)}</span>
        </li>
      ))}
    </ol>
  )
}

function Hero({ mode }: { mode: PartnerMode }) {
  void mode
  return (
    <section className="section-shell relative">
      <div className="page-columns" aria-hidden />
      <div className="relative z-10 mx-auto w-full max-w-[1200px] px-5 pb-16 pt-32 text-center md:px-8 md:pb-24 md:pt-44">
        <p className="partners-eyebrow mb-6">{T.hero.eyebrow}</p>
        <h1 className="partners-hero-title">{T.hero.title}</h1>
        <p className="partners-body mx-auto mt-8 max-w-[1040px] text-[1.0625rem]">{tpl(T.hero.subtitle)}</p>
        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          <button type="button" className="partners-cta partners-cta--solid" onClick={openPartnerApply}>
            {T.hero.ctaApply}
          </button>
          <button type="button" className="partners-cta partners-cta--ghost" onClick={() => scrollToId('partner-calc')}>
            {T.hero.ctaCalc}
          </button>
        </div>
        <ul className="mt-14 grid gap-px border-t border-[#d6d6d6] md:grid-cols-3">
          {T.hero.facts.map((fact) => (
            <li
              key={fact}
              className="border-b border-[#d6d6d6] py-5 font-[family-name:var(--font-brand)] text-[1.0625rem] leading-[1.25] tracking-[-0.02em] text-[#111111] md:border-b-0 md:pr-8"
            >
              {tpl(fact)}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function ModeSwitch({ mode, onChange }: { mode: PartnerMode; onChange: (m: PartnerMode) => void }) {
  return (
    <div className="partners-switch" role="tablist" aria-label={T.models.switchLabel}>
      {(['referral', 'resale'] as const).map((id) => (
        <button
          key={id}
          type="button"
          role="tab"
          id={`partner-tab-${id}`}
          aria-selected={mode === id}
          aria-controls="partner-model-panel"
          onClick={() => onChange(id)}
        >
          {T.models[id].tab}
        </button>
      ))}
    </div>
  )
}

function planCell(value: PartnerPlanRow[keyof PartnerPlanRow]): string {
  if (value === 'custom') return `${T.tariffs.cells.from} ${formatNumber(PARTNER_PRICING.custom.minCredits)}`
  if (value === 'contract') return T.tariffs.cells.contract
  if (value === null) return T.tariffs.cells.none
  if (typeof value === 'number') return formatNumber(value)
  return String(value)
}

type Audience = 'people' | 'business'

function AudienceSwitch({ audience, onChange }: { audience: Audience; onChange: (a: Audience) => void }) {
  return (
    <div className="partners-switch mb-8" role="tablist" aria-label={T.tariffs.audienceSwitch.label}>
      {(['people', 'business'] as const).map((id) => (
        <button key={id} type="button" role="tab" aria-selected={audience === id} onClick={() => onChange(id)}>
          {T.tariffs.audienceSwitch[id]}
        </button>
      ))}
    </div>
  )
}

function priceCells(row: (typeof PARTNER_PRICING.plans)[number]) {
  const isFree = row.id === 'free'
  const isCustom = row.id === 'custom'
  const price = isCustom ? `${T.tariffs.cells.from} ${formatNumber(PARTNER_PRICING.custom.minPrice)}` : planCell(row.retail)
  const reseller = isFree
    ? T.tariffs.cells.dash
    : isCustom
      ? T.tariffs.cells.contract
      : formatNumber(resellerPrice(row.id as PartnerPlanId))
  return { price, reseller }
}

/** Блок 1: тарифы и по сколько продавать. */
function TariffTable({ audience }: { audience: Audience }) {
  const H = T.tariffs.headers
  return (
    <div className="partners-table-wrap" data-testid="tariff-table">
      <table className="partners-table">
        <thead>
          <tr>
            <th>{H.plan}</th>
            <th>{H.credits}</th>
            <th>{H.price}</th>
            <th>{tpl(H.resellerPrice)}</th>
          </tr>
        </thead>
        <tbody>
          {PARTNER_PRICING.plans.filter((row) => row.audience === audience).map((row) => {
            const { price, reseller } = priceCells(row)
            return (
              <tr key={row.id}>
                <td>{T.tariffs.planNames[row.id]}</td>
                <td>{planCell(row.credits)}</td>
                <td>{price}</td>
                <td>{reseller}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

/** Блок 2: сколько запусков влезает в кредиты каждого тарифа. */
function LaunchesTable({ audience }: { audience: Audience }) {
  const H = T.launches.headers
  return (
    <div className="partners-table-wrap" data-testid="launches-table">
      <table className="partners-table">
        <thead>
          <tr>
            <th>{H.plan}</th>
            <th>{H.maxPeople}</th>
            <th>{H.rounds5}</th>
            <th>{H.rounds10}</th>
            <th>{H.ads100}</th>
          </tr>
        </thead>
        <tbody>
          {PARTNER_PRICING.plans.filter((row) => row.audience === audience).map((row) => (
            <tr key={row.id}>
              <td>{T.tariffs.planNames[row.id]}</td>
              <td>{planCell(row.maxPeople)}</td>
              <td>{planCell(row.rounds5)}</td>
              <td>{planCell(row.rounds10)}</td>
              <td>{planCell(row.ads100)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Faq() {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <div className="mx-auto max-w-[760px]">
      {T.faq.items.map((item, i) => {
        const isOpen = open === i
        return (
          <div key={item.q} className="border-b border-[#d6d6d6]">
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpen(isOpen ? null : i)}
              className="flex w-full items-start justify-between gap-5 py-5 text-left"
            >
              <span className="font-sans text-[13px] font-medium uppercase leading-[1.45] tracking-[0.04em] text-[#111111] md:text-[15px]">
                {item.q}
              </span>
              <span
                aria-hidden
                className="mt-0.5 shrink-0 font-[family-name:var(--font-jetbrains)] text-[12px] text-[#6b6b6b] transition-transform duration-300"
                style={{ transform: isOpen ? 'rotate(45deg)' : 'none' }}
              >
                +
              </span>
            </button>
            {isOpen && <p className="partners-body max-w-[60ch] pb-6">{tpl(item.a)}</p>}
          </div>
        )
      })}
    </div>
  )
}

export function PartnersPage() {
  const [mode, setMode] = usePartnerMode()
  const [audience, setAudience] = useState<Audience>('people')
  const text = useMemo(() => tpl(T.meta.description), [])

  useEffect(() => {
    const prevTitle = document.title
    document.title = T.meta.title
    const meta = document.querySelector('meta[name="description"]')
    const prevDesc = meta?.getAttribute('content') ?? null
    meta?.setAttribute('content', text)
    return () => {
      document.title = prevTitle
      if (meta && prevDesc !== null) meta.setAttribute('content', prevDesc)
    }
  }, [text])

  useEffect(() => {
    const id = window.location.hash.replace('#', '')
    if (!id || id === 'resale' || id === 'agency') return
    const t = window.setTimeout(() => scrollToId(id), 50)
    return () => window.clearTimeout(t)
  }, [])

  const changeMode = (next: PartnerMode) => {
    if (next === mode) return
    setMode(next)
    track('partners_mode_change', { mode: next })
  }

  const model = T.models[mode]

  return (
    <div className="partners-page" data-mode={mode}>
      <Hero mode={mode} />

      <Section id="partner-sell" title={T.sell.title}>
        <p className="partners-body mx-auto max-w-[1040px] text-center">{T.sell.body}</p>
      </Section>

      <Section id="partner-models" title={T.models.title} tone="alt">
        <ModeSwitch mode={mode} onChange={changeMode} />
        <div id="partner-model-panel" role="tabpanel" aria-labelledby={`partner-tab-${mode}`} className="mx-auto mt-10 max-w-[760px]">
          <h3 className="mb-6 font-[family-name:var(--font-brand)] text-[1.25rem] leading-[1.2] tracking-[-0.02em] text-[#111111]">
            {tpl(model.title)}
          </h3>
          {mode === 'referral' && <ReferralMap steps={T.models.referral.flow} />}
          <div className={mode === 'referral' ? 'mt-8' : undefined}>
            <Bullets items={model.points} />
          </div>
        </div>
        <p className="partners-body mx-auto mt-10 max-w-[64ch] text-center text-[13px]">{tpl(T.models.note)}</p>
      </Section>

      <Section id="partner-tariffs" title={T.tariffs.title} lead={tpl(T.tariffs.lead)}>
        <AudienceSwitch audience={audience} onChange={setAudience} />
        <TariffTable audience={audience} />
        <p className="partners-body mx-auto mt-8 max-w-[1040px] text-center text-[13px]">{tpl(T.tariffs.note)}</p>
      </Section>

      <Section id="partner-launches" title={T.launches.title} lead={tpl(T.launches.lead)} tone="alt">
        <AudienceSwitch audience={audience} onChange={setAudience} />
        <LaunchesTable audience={audience} />
        <p className="partners-body mx-auto mt-6 max-w-[72ch] text-center text-[13px]">{tpl(T.launches.rule)}</p>
        <div className="mx-auto max-w-[760px]">
          <h3 className="mb-4 mt-10 font-[family-name:var(--font-brand)] text-[1.0625rem] tracking-[-0.02em] text-[#111111]">
            {T.launches.practicalTitle}
          </h3>
          <Bullets items={T.launches.practical} />
        </div>
      </Section>

      <Section id="partner-calc" title={T.calc.title} lead={T.calc.lead}>
        <PartnerCalculator mode={mode} />
        <p className="partners-body mx-auto mt-8 max-w-[72ch] text-center text-[12px]">{T.calc.fine}</p>
        <h3 className="mb-4 mt-12 text-center font-[family-name:var(--font-brand)] text-[1.0625rem] tracking-[-0.02em] text-[#111111]">
          {T.calc.examplesTitle}
        </h3>
        <div className="grid gap-4 md:grid-cols-2">
          {T.calc.examples.map((ex) => (
            <div key={ex.who} className="border border-[#111111]/20 p-5">
              <p className="partners-eyebrow mb-2">{ex.who}</p>
              <p className="mb-2 font-sans text-[14px] font-medium text-[#111111]">{ex.clients}</p>
              <p className="partners-body text-[14px]">{tpl(ex.result)}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section id="partner-sales" title={T.sales.title}>
        <div className="grid gap-12 md:grid-cols-2">
          <div>
            <h3 className="mb-3 font-[family-name:var(--font-brand)] text-[1.0625rem] tracking-[-0.02em]">{T.sales.whomTitle}</h3>
            <p className="partners-body mb-10">{T.sales.whom}</p>
            <h3 className="mb-4 font-[family-name:var(--font-brand)] text-[1.0625rem] tracking-[-0.02em]">{T.sales.demoTitle}</h3>
            <Numbered items={T.sales.demo} />
          </div>
          <div>
            <h3 className="mb-4 font-[family-name:var(--font-brand)] text-[1.0625rem] tracking-[-0.02em]">{T.sales.sayTitle}</h3>
            <Bullets items={T.sales.say} />
          </div>
        </div>
        <p className="partners-body mx-auto mt-8 max-w-[64ch] text-center text-[13px]" data-testid="sales-note">
          {mode === 'resale' ? T.sales.noteResale : T.sales.noteReferral}
        </p>
      </Section>

      <Section id="partner-objections" title={T.objections.title} lead={T.objections.lead} tone="alt">
        <ObjectionList items={T.objections.items.slice(0, T.objections.previewCount)} />
        <div className="mt-8 flex justify-center">
        <a
          href={appHref(OBJECTIONS_PATH)}
          onClick={(e) => {
            e.preventDefault()
            navigate(OBJECTIONS_PATH)
          }}
          className="partners-cta partners-cta--ghost"
        >
          {T.objections.allButton}
        </a>
        </div>
      </Section>

      <Section id="partner-benefits" title={T.benefits.title}>
        <div className="grid gap-px md:grid-cols-2">
          {T.benefits.items.map((b) => (
            <div key={b.t} className="border-t border-[#d6d6d6] py-5 md:pr-10">
              <p className="mb-2 font-sans text-[14px] font-medium text-[#111111]">{b.t}</p>
              <p className="partners-body text-[14px]">{tpl(b.d)}</p>
            </div>
          ))}
        </div>
        <div className="mt-14 grid gap-12 md:grid-cols-2">
          <div>
            <h3 className="mb-4 font-[family-name:var(--font-brand)] text-[1.0625rem] tracking-[-0.02em]">{T.benefits.startTitle}</h3>
            <Numbered items={T.benefits.start} />
          </div>
          <div>
            <h3 className="mb-4 font-[family-name:var(--font-brand)] text-[1.0625rem] tracking-[-0.02em]">{T.benefits.pilotTitle}</h3>
            <Bullets items={T.benefits.pilot} />
          </div>
        </div>
      </Section>

      <Section id="partner-faq" title={T.faq.title} tone="alt">
        <Faq />
      </Section>

      <Section id="partner-apply" title={T.form.title} lead={T.form.ctaLead}>
        <div className="flex justify-center">
          <button type="button" className="partners-cta partners-cta--solid" onClick={openPartnerApply}>
            {T.form.ctaButton}
          </button>
        </div>
      </Section>

      <PartnerApplyModal mode={mode} />

      <div className="section-shell relative">
        <div className="mx-auto w-full max-w-[1200px] px-5 py-10 md:px-8">
          <p className="mx-auto max-w-[900px] text-center font-[family-name:var(--font-jetbrains)] text-[10px] leading-relaxed tracking-[0.04em] text-[#6b6b6b]" data-testid="partners-fine">
            {T.fine}
          </p>
        </div>
      </div>
    </div>
  )
}
