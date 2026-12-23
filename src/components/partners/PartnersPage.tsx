import { useEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent as ReactMouseEvent, type ReactNode } from 'react'
import { partnersRu as T } from '../../i18n/partners.ru'
import {
  PARTNER_PRICING,
  formatNumber,
  formatTenge,
  planPartnerClientDisplay,
  promoEarnAtZeroDiscount,
  tpl,
  type PartnerPlanRow,
} from '../../lib/partnerPricing'
import { DIRECTORY_PARTNERS } from '../../data/partnersDirectory'
import { VALIDATION_DISCLAIMER, VALIDATION_METRICS } from '../../data/validationMetrics'
import { appHref, navigate } from '../../lib/nav'
import { track } from '../../lib/analytics'
import { Brandify } from '../Brand'
import { PartnerApplyModal, openPartnerApply } from './PartnerApplyModal'
import { PartnerCalculator } from './PartnerCalculator'
import { usePartnerMode, type PartnerMode } from './usePartnerMode'
import './partners.css'

export const MATERIALS_PATH = '/partners/materials'
export const OBJECTIONS_PATH = '/partners/objections'
export const PARTNERS_LIST_PATH = '/partners/list'

export function ObjectionList({
  items,
  start = 1,
}: {
  items: ReadonlyArray<{ n?: string; q: string; tag?: string; a: string; step?: string; plain?: boolean }>
  /** Номер первого пункта (для превью на материалах — с 1). */
  start?: number
}) {
  return (
    <div className="mx-auto max-w-[900px]">
      {items.map((o, i) => {
        const n = o.n ?? String(start + i).padStart(2, '0')
        return (
          <div
            key={`${n}-${o.q}`}
            id={`o-${n}`}
            className="grid scroll-mt-24 gap-2 border-b border-[#d6d6d6] py-5 md:scroll-mt-28 md:grid-cols-[17rem_1fr] md:gap-8"
          >
            <p className="font-sans text-[14px] font-medium text-[#111111]">
              <span className="mr-2 inline-block min-w-[2.75ch] tabular-nums text-[#888888]" aria-hidden>
                {n}.
              </span>
              {o.q}
              {o.tag ? (
                <span className="ml-1.5 inline-block text-[12px] font-normal text-[#6b6b6b]">{o.tag}</span>
              ) : null}
            </p>
            <div>
              {o.plain ? (
                <p className="partners-body whitespace-pre-line text-[14px]">{tpl(o.a)}</p>
              ) : (
                <>
                  <p className="mb-1 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.12em] text-[#6b6b6b]">
                    {T.objections.answerLabel}
                  </p>
                  <p className="partners-body whitespace-pre-line text-[14px]">{tpl(o.a)}</p>
                  {o.step ? (
                    <p className="mt-2.5 text-[13px] text-[#555555]">
                      <span className="font-medium text-[#111111]">{T.objections.stepLabel}:</span> {tpl(o.step)}
                    </p>
                  ) : null}
                </>
              )}
            </div>
          </div>
        )
      })}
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
  wideLead,
}: {
  id: string
  title?: string
  lead?: string
  children: ReactNode
  tone?: 'alt'
  /** Подзаголовок в один ряд на широком экране. */
  wideLead?: boolean
}) {
  return (
    <section id={id} className={`section-shell relative ${tone === 'alt' ? 'bg-[#ececec]' : ''}`}>
      <div className="page-columns" aria-hidden />
      <div className="relative z-10 mx-auto w-full max-w-[1200px] px-5 py-16 md:px-8 md:py-24">
        {title && (
          <>
            <h2 className="partners-title mx-auto mb-3 whitespace-pre-line text-center">
              <Brandify text={title} />
            </h2>
            {lead ? <p className={`partners-body mx-auto mb-10 text-center ${wideLead ? 'max-w-[1040px]' : 'max-w-[56ch]'}`}>{lead}</p> : <div className="mb-10" />}
          </>
        )}
        {children}
      </div>
    </section>
  )
}

export function Bullets({ items }: { items: readonly string[] }) {
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item} className="partners-body flex gap-3">
          <span aria-hidden className="mt-[0.65em] h-1.5 w-1.5 shrink-0 bg-[#111111]" />
          <span>{tpl(item)}</span>
        </li>
      ))}
    </ul>
  )
}

function ReferralMap({ steps }: { steps: readonly { title: string; text: string }[] }) {
  return (
    <ol
      className="referral-map"
      aria-label={T.models.switchLabel}
      style={{ '--steps': steps.length } as CSSProperties}
    >
      {steps.map((step, i) => (
        <li key={`${step.title}-${i}`} className="referral-map__item">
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

export function Numbered({ items }: { items: readonly string[] }) {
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

const LADDER_PLANS = ['pro', 'team', 'agency'] as const

function Ladder() {
  return (
    <div className="grid gap-3 md:grid-cols-3 md:gap-4">
      {PARTNER_PRICING.ladder.map((n, i) => {
        const main = i === 1
        const isLast = i === PARTNER_PRICING.ladder.length - 1
        return (
          <div
            key={n}
            className={`flex flex-col items-center border p-6 text-center ${main ? 'border-[#111111] bg-[#111111] text-[#f2f2f2]' : 'border-[#111111]/30 bg-[#f3f3f3] text-[#111111]'}`}
          >
            <p className="font-[family-name:var(--font-brand)] text-[2.5rem] leading-none tracking-[-0.03em]">
              {isLast ? `${n}+` : n}
            </p>
            <p className={`mt-1 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.14em] ${main ? 'text-[#f2f2f2]/70' : 'text-[#6b6b6b]'}`}>
              {T.ladder.clients}
            </p>
            <dl
              className={`mt-5 w-full divide-y text-left ${main ? 'divide-[#f2f2f2]/15 border-t border-[#f2f2f2]/15' : 'divide-[#111111]/12 border-t border-[#111111]/12'}`}
            >
              {LADDER_PLANS.map((planId) => {
                const earn = promoEarnAtZeroDiscount(PARTNER_PRICING.retail[planId]).earnMid * n
                return (
                  <div key={planId} className="flex items-baseline justify-between gap-3 py-2.5">
                    <dt
                      className={`font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-[0.12em] ${main ? 'text-[#f2f2f2]/70' : 'text-[#6b6b6b]'}`}
                    >
                      {T.tariffs.planNames[planId]}
                    </dt>
                    <dd
                      className={`font-sans text-[14px] font-medium leading-snug tabular-nums whitespace-nowrap ${main ? 'text-[#f2f2f2]' : 'text-[#111111]'}`}
                    >
                      {formatTenge(earn)} {T.ladder.perMonthSuffix}
                    </dd>
                  </div>
                )
              })}
            </dl>
          </div>
        )
      })}
    </div>
  )
}

function Hero({ mode }: { mode: PartnerMode }) {
  void mode
  return (
    <section className="section-shell relative">
      <div className="page-columns" aria-hidden />
      <div className="relative z-10 mx-auto w-full max-w-[1200px] px-5 pb-16 pt-32 text-center md:px-8 md:pb-24 md:pt-44">
        <p className="partners-eyebrow mb-6">{T.hero.eyebrow}</p>
        <h1 className="partners-hero-title">
          {T.hero.titleLines.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </h1>
        <p className="partners-body mx-auto mt-4 max-w-[48rem] text-[1.0625rem]">
          {T.hero.subtitleLines.map((line) => (
            <span key={line} className="block">
              {tpl(line)}
            </span>
          ))}
        </p>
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
        <ProofStrip />
      </div>
    </section>
  )
}

function ProofStrip() {
  const names = DIRECTORY_PARTNERS.map((p) => p.name)
  if (names.length === 0) return null
  return (
    <div className="mt-10 border border-[#111111]/15 bg-[#f7f7f6] px-5 py-6 text-center md:px-8">
      <div className="flex flex-col items-center gap-2">
        <p className="font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.14em] text-[#6b6b6b]">
          {T.proof.directoryLead}
        </p>
        <p className="font-sans text-[14px] text-[#111111]">{names.join(' · ')}</p>
        <a
          href={appHref(PARTNERS_LIST_PATH)}
          onClick={(e) => {
            e.preventDefault()
            navigate(PARTNERS_LIST_PATH)
          }}
          className="font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-[0.12em] text-[#111111] underline underline-offset-4"
        >
          {T.proof.directoryCta}
        </a>
      </div>
    </div>
  )
}

function ModeSwitch({
  mode,
  onChange,
  idPrefix = 'partner-tab',
  tabIndex,
}: {
  mode: PartnerMode
  onChange: (m: PartnerMode) => void
  idPrefix?: string
  tabIndex?: number
}) {
  return (
    <div className="partners-switch shrink-0" role="tablist" aria-label={T.models.switchLabel}>
      {(['referral', 'resale'] as const).map((id) => (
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

function planCell(value: PartnerPlanRow[keyof PartnerPlanRow]): string {
  if (value === 'custom') return `${T.tariffs.cells.from} ${formatNumber(PARTNER_PRICING.custom.minCredits)}`
  if (value === 'contract') return T.tariffs.cells.contract
  if (value === null) return T.tariffs.cells.none
  if (typeof value === 'number') return formatNumber(value)
  return String(value)
}

export type Audience = 'people' | 'business'

export function AudienceSwitch({
  audience,
  onChange,
  className = 'mb-8',
}: {
  audience: Audience
  onChange: (a: Audience) => void
  className?: string
}) {
  return (
    <div className={`partners-switch ${className}`.trim()} role="tablist" aria-label={T.tariffs.audienceSwitch.label}>
      {(['people', 'business'] as const).map((id) => (
        <button key={id} type="button" role="tab" aria-selected={audience === id} onClick={() => onChange(id)}>
          {T.tariffs.audienceSwitch[id]}
        </button>
      ))}
    </div>
  )
}

function tariffCells(row: (typeof PARTNER_PRICING.plans)[number], mode: PartnerMode) {
  const unit = `\u00A0${T.tariffs.cells.perMonth}`
  const isFree = row.id === 'free'
  const isCustom = row.id === 'custom'
  if (isFree) {
    return {
      priceLabel: `${formatNumber(0)}${unit}`,
      compareAt: null as number | null,
      a: T.tariffs.cells.dash,
    }
  }
  if (isCustom) {
    return {
      priceLabel: `${T.tariffs.cells.from} ${formatNumber(PARTNER_PRICING.custom.minPrice)}${unit}`,
      compareAt: null as number | null,
      a: T.tariffs.cells.contract,
    }
  }
  const retail = row.retail as number
  const d = planPartnerClientDisplay(retail)
  const priceLabel = `${formatNumber(d.price)}${unit}`
  if (mode === 'referral') {
    return {
      priceLabel,
      compareAt: d.compareAt,
      a: `${formatNumber(promoEarnAtZeroDiscount(retail).earnMid)}${unit}`,
    }
  }
  return {
    priceLabel,
    compareAt: d.compareAt,
    a: `${formatNumber((d.compareAt ?? retail) - d.price)}${unit}`,
  }
}

/** Блок 1: тарифы и сколько ты получаешь с одного клиента на тарифе — по выбранной модели. */
function TariffList({ mode }: { mode: PartnerMode }) {
  const H = T.tariffs.headers
  const priceHeading = mode === 'resale' ? H.resalePrice : H.price
  const earnHeading = mode === 'referral' ? tpl(H.promoEarnZero) : H.share
  const listRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<{ active: boolean; startX: number; scrollLeft: number }>({
    active: false,
    startX: 0,
    scrollLeft: 0,
  })
  const [dragging, setDragging] = useState(false)
  const [canLeft, setCanLeft] = useState(false)
  const [canRight, setCanRight] = useState(true)

  useEffect(() => {
    const el = listRef.current
    if (!el) return
    const update = () => {
      setCanLeft(el.scrollLeft > 4)
      setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4)
    }
    update()
    el.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      el.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [mode])

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!dragRef.current.active || !listRef.current) return
      const dx = e.clientX - dragRef.current.startX
      listRef.current.scrollLeft = dragRef.current.scrollLeft - dx
    }
    const onUp = () => {
      if (!dragRef.current.active) return
      dragRef.current.active = false
      setDragging(false)
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }
  }, [])

  const onMouseDown = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (e.button !== 0 || !listRef.current) return
    dragRef.current = {
      active: true,
      startX: e.clientX,
      scrollLeft: listRef.current.scrollLeft,
    }
    setDragging(true)
  }

  const scrollByCard = (dir: -1 | 1) => {
    const el = listRef.current
    if (!el) return
    el.scrollBy({ left: dir * 352, behavior: 'smooth' })
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-end gap-2">
        <button
          type="button"
          aria-label="Предыдущие тарифы"
          disabled={!canLeft}
          onClick={() => scrollByCard(-1)}
          className="inline-flex h-9 w-9 items-center justify-center border border-[#111111] font-[family-name:var(--font-jetbrains)] text-[14px] text-[#111111] transition-opacity hover:opacity-60 disabled:opacity-25"
        >
          ←
        </button>
        <button
          type="button"
          aria-label="Следующие тарифы"
          disabled={!canRight}
          onClick={() => scrollByCard(1)}
          className="inline-flex h-9 w-9 items-center justify-center border border-[#111111] font-[family-name:var(--font-jetbrains)] text-[14px] text-[#111111] transition-opacity hover:opacity-60 disabled:opacity-25"
        >
          →
        </button>
      </div>
      <div
        ref={listRef}
        onMouseDown={onMouseDown}
        className={`partners-tariff-list${dragging ? ' partners-tariff-list--dragging' : ''}`}
        data-testid="tariff-table"
      >
        {PARTNER_PRICING.plans.filter((row) => row.id !== 'free').map((row) => {
          const { priceLabel, compareAt, a } = tariffCells(row, mode)
          return (
            <article key={row.id} className="partners-tariff-card" data-testid={`tariff-${row.id}`}>
              <h3 className="partners-tariff-card__name">{T.tariffs.planNames[row.id]}</h3>
              <dl className="partners-tariff-card__grid">
                <div>
                  <dt>{H.credits}</dt>
                  <dd>{planCell(row.credits)}</dd>
                </div>
                <div>
                  <dt>{priceHeading}</dt>
                  <dd>
                    {compareAt != null && (
                      <span className="partners-tariff-card__was">{formatTenge(compareAt)}</span>
                    )}
                    <span>{priceLabel}</span>
                  </dd>
                </div>
                <div>
                  <dt>{earnHeading}</dt>
                  <dd>{a}</dd>
                </div>
              </dl>
            </article>
          )
        })}
      </div>
    </div>
  )
}

/** Блок 2: сколько запусков влезает в кредиты каждого тарифа. */
export function LaunchesTable({ audience }: { audience: Audience }) {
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
    <section id="partner-faq" className="section-shell relative">
      <div className="page-columns" aria-hidden />
      <div className="page-grid relative z-10 py-20 md:py-28">
        <h2 className="mb-10 px-5 font-sans text-[clamp(1.6rem,4.2vw,3.15rem)] font-medium uppercase leading-[1.05] tracking-[0.04em] text-[#111111] md:col-span-2 md:mb-0 md:px-8">
          {T.faq.title}
        </h2>
        <div className="px-5 md:col-span-2 md:px-6 md:pr-8">
          {T.faq.items.map((item, i) => {
            const isOpen = open === i
            return (
              <div key={item.q} className="border-b border-[#d6d6d6]">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="flex w-full items-start justify-between gap-5 py-5 text-left md:py-6"
                >
                  <span className="font-sans text-[13px] font-medium uppercase leading-[1.45] tracking-[0.04em] text-[#111111] md:text-[15px]">
                    <Brandify text={item.q} />
                  </span>
                  <span
                    aria-hidden
                    className="mt-0.5 shrink-0 font-[family-name:var(--font-jetbrains)] text-[12px] text-[#6b6b6b] transition-transform duration-300"
                    style={{ transform: isOpen ? 'rotate(45deg)' : 'none' }}
                  >
                    +
                  </span>
                </button>
                {isOpen && <p className="partners-body max-w-[42ch] pb-5 md:pb-6">{tpl(item.a)}</p>}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function PilotSlotsBar() {
  const { taken, total } = PARTNER_PRICING.pilotSlots
  const left = Math.max(0, total - taken)
  const pct = Math.min(100, Math.max(0, Math.round((taken / total) * 100)))
  return (
    <div
      className="mx-auto max-w-[440px] border border-[#111111]/20 bg-[#f7f7f6] px-5 py-4"
      data-testid="pilot-slots"
    >
      <div className="flex items-baseline justify-between gap-3">
        <p className="font-sans text-[13px] font-medium text-[#111111]">
          {T.form.slotsPrefix} {total} {T.form.slotsSuffix}
        </p>
        <span className="shrink-0 font-[family-name:var(--font-jetbrains)] text-[12px] font-medium tabular-nums text-[#111111]">
          {taken} / {total}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={`${T.form.slotsPrefix} ${total} ${T.form.slotsSuffix}`}
        aria-valuenow={taken}
        aria-valuemin={0}
        aria-valuemax={total}
        className="mt-3 h-2 w-full bg-[#111111]/12"
      >
        <div className="h-full bg-[#111111] transition-[width] duration-300" style={{ width: `${pct}%` }} />
      </div>
      <div className="mt-2 flex justify-between font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.12em] text-[#6b6b6b] tabular-nums">
        <span>
          {T.form.slotsTaken}: {taken}
        </span>
        <span>
          {T.form.slotsLeft}: {left}
        </span>
      </div>
    </div>
  )
}

export function PartnersPage() {
  const [mode, setMode] = usePartnerMode()
  const [showFloatingSwitch, setShowFloatingSwitch] = useState(false)
  const text = useMemo(() => tpl(T.meta.description), [])

  useEffect(() => {
    const updateFloating = () => {
      const anchor = document.getElementById('partner-models-switch')
      const end = document.getElementById('partner-calc')
      if (!anchor || !end) return
      const anchorRect = anchor.getBoundingClientRect()
      const endRect = end.getBoundingClientRect()
      setShowFloatingSwitch(anchorRect.bottom < 72 && endRect.bottom > 180)
    }
    updateFloating()
    window.addEventListener('scroll', updateFloating, { passive: true })
    window.addEventListener('resize', updateFloating)
    return () => {
      window.removeEventListener('scroll', updateFloating)
      window.removeEventListener('resize', updateFloating)
    }
  }, [])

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

      <Section id="partner-ladder" title={tpl(T.ladder.title)} tone="alt">
        <Ladder />
        <p className="partners-body mx-auto mt-10 max-w-[78ch] text-center">{tpl(T.ladder.lead)}</p>
        <p className="partners-body mx-auto mt-3 max-w-[78ch] text-center text-[13px] text-[#6b6b6b]">{tpl(T.ladder.promoNote)}</p>
      </Section>

      <Section id="partner-sell" title={T.sell.title} lead={T.sell.lead}>
        <p className="partners-body mx-auto max-w-[760px] text-center">{T.sell.body}</p>
        <div className="mx-auto mt-10 grid max-w-[1040px] gap-3 md:grid-cols-3 md:gap-4">
          {VALIDATION_METRICS.map((m) => (
            <article
              key={m.kicker}
              className="flex flex-col justify-between border border-[#111111]/25 bg-[#f7f7f6] p-5"
            >
              <div>
                <p className="mb-3 flex flex-wrap items-center gap-2 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.16em] text-[#6b6b6b]">
                  <span>{m.kicker}</span>
                  {m.beta ? (
                    <span className="border border-[#111111]/25 px-1.5 py-0.5 text-[9px] tracking-[0.14em] text-[#111111]">
                      бета
                    </span>
                  ) : null}
                </p>
                <p className="font-[family-name:var(--font-brand)] text-[2rem] leading-none tracking-[-0.03em] text-[#111111]">
                  {m.stat}
                </p>
                <p className="mt-2 font-sans text-[13px] font-medium leading-[1.35] text-[#111111]">
                  {m.note}
                </p>
              </div>
              <p className="mt-4 border-t border-[#d6d6d6] pt-3 font-sans text-[13px] leading-[1.55] text-[#111111]/75">
                {m.body}
              </p>
            </article>
          ))}
        </div>
        <p className="mx-auto mt-6 max-w-[1040px] text-center font-sans text-[13px] leading-[1.65] text-[#111111]/75">
          {VALIDATION_DISCLAIMER}
        </p>
        <div className="mt-7 flex justify-center">
          <a
            href={appHref('/')}
            onClick={(e) => {
              e.preventDefault()
              navigate('/')
            }}
            className="inline-flex items-center font-[family-name:var(--font-jetbrains)] text-[12px] uppercase tracking-[0.12em] text-[#111111] underline underline-offset-4 transition-opacity hover:opacity-60"
          >
            Подробнее о&nbsp;<span className="normal-case">mimora</span>&nbsp;→
          </a>
        </div>
      </Section>

      <Section id="partner-models" title={T.models.title} tone="alt">
        <div id="partner-models-switch" className="flex justify-center">
          <ModeSwitch mode={mode} onChange={changeMode} />
        </div>
        <div id="partner-model-panel" role="tabpanel" aria-labelledby={`partner-tab-${mode}`} className="mx-auto mt-10 max-w-[1040px]">
          <div className="mx-auto max-w-[760px]">
            <ReferralMap steps={model.flow} />
          </div>

          <div className="mx-auto mt-8 max-w-[760px] border border-[#111111]/15 bg-[#f7f7f6] px-5 py-4 text-center">
            <p className="mb-1.5 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.16em] text-[#6b6b6b]">
              Кому подходит
            </p>
            {model.points.map((point) => (
              <p key={point} className="partners-body text-[14px] text-[#111111]/85">
                {tpl(point)}
              </p>
            ))}
          </div>
        </div>
      </Section>

      <Section id="partner-tariffs" title={tpl(model.title)}>
        <div className="mx-auto max-w-[1040px]">
          <TariffList mode={mode} />
          <p className="partners-body mx-auto mt-6 max-w-[1040px] whitespace-pre-line text-center text-[13px]">
            {tpl(T.tariffs.siteNote[mode])}
          </p>
        </div>
      </Section>

      <Section id="partner-calc" title={T.calc.title} tone="alt">
        <PartnerCalculator mode={mode} />
        <div className="mt-10 flex flex-col items-center gap-3">
          <button type="button" className="partners-cta partners-cta--solid" onClick={openPartnerApply}>
            {T.calcCta.button}
          </button>
          <p className="partners-body max-w-[48ch] text-center text-[14px]">{T.calcCta.lead}</p>
        </div>
      </Section>

      <Section id="partner-benefits" tone="alt">
        <div
          id="partner-cabinet"
          className="border border-[#111111] bg-[#f7f7f6] p-6 md:p-8"
        >
          <p className="mb-2 text-center font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.18em] text-[#6b6b6b]">
            В разработке
          </p>
          <h3 className="mb-3 text-center font-[family-name:var(--font-brand)] text-[1.25rem] leading-[1.2] tracking-[-0.02em] text-[#111111]">
            {T.benefits.cabinet.title}
          </h3>
          <p className="partners-body mx-auto mb-8 max-w-[52ch] text-center text-[14px]">
            {T.benefits.cabinet.lead}
          </p>
          <div className="grid gap-6 md:grid-cols-2 md:gap-8">
            <div>
              <h4 className="mb-4 font-[family-name:var(--font-brand)] text-[1.0625rem] tracking-[-0.02em] text-[#111111]">
                {T.benefits.cabinet.nowTitle}
              </h4>
              <Bullets items={T.benefits.cabinet.now} />
            </div>
            <div>
              <h4 className="mb-4 font-[family-name:var(--font-brand)] text-[1.0625rem] tracking-[-0.02em] text-[#111111]">
                {T.benefits.cabinet.soonTitle}
              </h4>
              <Bullets items={T.benefits.cabinet.soon} />
            </div>
          </div>
          <p className="partners-body mx-auto mt-8 max-w-[64ch] text-center text-[13px]">
            {T.benefits.cabinet.note}
          </p>
        </div>

        <div className="mt-16 border-t border-[#111111]/15 pt-14">
          <h3 className="mb-8 text-center font-[family-name:var(--font-brand)] text-[1.25rem] leading-[1.2] tracking-[-0.02em] text-[#111111]">
            {T.materials.title}
          </h3>
        <div className="grid gap-4 md:grid-cols-3">
          {T.materials.cards.map((c) => {
            const to =
              c.id === 'material-objections' ? OBJECTIONS_PATH : `${MATERIALS_PATH}#${c.id}`
            return (
            <a
              key={c.id}
              href={appHref(to)}
              onClick={(e) => {
                e.preventDefault()
                navigate(to)
              }}
              className="block border border-[#111111]/20 p-5 transition-colors hover:border-[#111111]"
            >
              <p className="mb-2 font-sans text-[14px] font-medium text-[#111111]">{c.title}</p>
              <p className="partners-body text-[14px]">{c.text}</p>
            </a>
            )
          })}
        </div>
        <div className="mt-8 flex justify-center">
          <a
            href={appHref(MATERIALS_PATH)}
            onClick={(e) => {
              e.preventDefault()
              navigate(MATERIALS_PATH)
            }}
            className="partners-cta partners-cta--ghost"
          >
            {T.materials.button}
          </a>
        </div>
        </div>
        <div className="mt-14 grid gap-4 md:grid-cols-2 md:gap-6">
          <div className="border border-[#111111] bg-[#f7f7f6] p-6 md:p-8">
            <h3 className="mb-4 font-[family-name:var(--font-brand)] text-[1.0625rem] tracking-[-0.02em]">{T.benefits.startTitle}</h3>
            <Numbered items={T.benefits.start} />
          </div>
          <div className="border border-[#111111] bg-[#f7f7f6] p-6 md:p-8">
            <h3 className="mb-4 font-[family-name:var(--font-brand)] text-[1.0625rem] tracking-[-0.02em]">{T.benefits.pilotTitle}</h3>
            <Bullets items={T.benefits.pilot} />
          </div>
        </div>
      </Section>

      <Faq />

      <Section id="partner-apply" title={T.form.title} lead={T.form.ctaLead} tone="alt">
        <PilotSlotsBar />
        <div className="mt-8 flex justify-center">
          <button type="button" className="partners-cta partners-cta--solid" onClick={openPartnerApply}>
            {T.form.ctaButton}
          </button>
        </div>
      </Section>

      <div
        aria-hidden={!showFloatingSwitch}
        data-testid="floating-mode-switch"
        className={`fixed bottom-5 left-1/2 z-40 -translate-x-1/2 transition-all duration-300 ${
          showFloatingSwitch
            ? 'pointer-events-auto translate-y-0 opacity-100'
            : 'pointer-events-none translate-y-3 opacity-0'
        }`}
      >
        <div className="bg-[#f2f2f2]/95 shadow-[0_12px_32px_-12px_rgba(17,17,17,0.4)] backdrop-blur-sm">
          <ModeSwitch
            mode={mode}
            onChange={changeMode}
            idPrefix="partner-floating-tab"
            tabIndex={showFloatingSwitch ? 0 : -1}
          />
        </div>
      </div>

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
