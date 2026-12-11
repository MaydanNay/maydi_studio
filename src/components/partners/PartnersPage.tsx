import { useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  ArrowUpRight,
  BadgePercent,
  ChevronDown,
  Coins,
  Headphones,
  LayoutGrid,
  ReceiptText,
} from 'lucide-react'
import { partnersRu as T } from '../../i18n/partners.ru'
import {
  PARTNER_PRICING,
  formatNumber,
  tpl,
  type PartnerPlanRow,
} from '../../lib/partnerPricing'
import { appHref, navigate } from '../../lib/nav'
import { track } from '../../lib/analytics'
import { Brandify } from '../Brand'
import { PartnerApplyModal, openPartnerApply } from './PartnerApplyModal'
import { EarnCalculator } from './EarnCalculator'
import { PartnerBackground } from './PartnerBackground'
import { StepWheel } from './StepWheel'
import { HeroStats, PartnerFaces } from './HeroStats'
import { usePartnerMode, type PartnerMode } from './usePartnerMode'
import './partners.css'

export const MATERIALS_PATH = '/partners/materials'
export const PARTNERS_LIST_PATH = '/partners/list'

export function ObjectionList({ items }: { items: ReadonlyArray<{ q: string; a: string }> }) {
  return (
    <div className="p-card mx-auto max-w-[900px] px-5 py-1 md:px-6">
      {items.map((o) => (
        <div key={o.q} className="grid gap-2 border-b border-[var(--border-subtle)] py-4 last:border-b-0 md:grid-cols-[16rem_1fr] md:gap-8">
          <p className="p-strong text-[14px]">{o.q}</p>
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
  sub,
  lead,
  children,
  tone,
}: {
  id: string
  title: string
  /** Вторая, серая строка заголовка (заголовок в два тона, как у aaru.com). */
  sub?: string
  lead?: string
  children: ReactNode
  tone?: 'alt'
  /** Оставлено для совместимости: подзаголовок теперь всегда справа от заголовка. */
  wideLead?: boolean
}) {
  return (
    <section id={id} className="section-shell relative scroll-mt-20 px-5 py-20 md:px-10 md:py-32" data-tone={tone}>
      <div className="mx-auto w-full max-w-[1280px]">
        <SectionHead title={title} sub={sub} lead={lead} />
        {children}
      </div>
    </section>
  )
}

/** Заголовок секции: белая строка + серая слева, короткий текст справа. */
function SectionHead({ title, sub, lead, as = 'h2' }: { title: string; sub?: string; lead?: string; as?: 'h2' | 'div' }) {
  const Tag = as
  return (
    <div className="mb-10 grid gap-5 md:mb-16 md:grid-cols-2 md:gap-12">
      <Tag className="partners-title">
        <span className="block">
          <Brandify text={title} />
        </span>
        {sub ? <span className="block text-[var(--text-3)]">{sub}</span> : null}
      </Tag>
      {lead ? <p className="partners-body max-w-[44ch] md:justify-self-end md:pt-2">{lead}</p> : null}
    </div>
  )
}

export function Bullets({ items }: { items: readonly string[] }) {
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item} className="partners-body flex gap-3">
          <span aria-hidden className="mt-[0.62em] h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--text-3)]" />
          <span>{tpl(item)}</span>
        </li>
      ))}
    </ul>
  )
}

export function Numbered({ items }: { items: readonly string[] }) {
  return (
    <ol className="space-y-4">
      {items.map((item, i) => (
        <li key={item} className="partners-body flex gap-4">
          <span className="mt-[0.2em] shrink-0 text-[12px] font-medium tabular-nums text-[var(--text-3)]">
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
    <section className="section-shell relative px-3 pt-[4.5rem] md:pt-20">
      <div className="p-panel p-panel--scene flex min-h-[min(82vh,800px)] flex-col items-center justify-center px-5 py-16 text-center md:px-10">
        <PartnerBackground />
        <p className="p-chip mb-6">{T.hero.eyebrow}</p>
        <h1 className="partners-hero-title">
          {T.hero.titleLines.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </h1>
        <p className="partners-body mx-auto mt-5 max-w-[48rem] text-[1.0625rem]">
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
      </div>
      <div className="mx-auto w-full max-w-[1280px] px-2 md:px-7">
        <HeroStats />
        <PartnerFaces />
      </div>
    </section>
  )
}

/** «Что вы продаёте»: одно окно отчёта из трёх частей — материал, реакции AI-людей, сравнение версий. */
function SellDemo() {
  const D = T.sell.demo
  return (
    <div className="mx-auto max-w-[1080px]">
      {/* 1. Материал — крупной цитатой по центру. */}
      <div className="text-center">
        <p className="text-[13px] text-[var(--text-3)]">{D.materialLabel}</p>
        <p className="mx-auto mt-6 max-w-[22ch] text-[clamp(1.75rem,4vw,3.25rem)] font-medium leading-[1.1] tracking-[-0.035em] text-[var(--text-1)]">
          {D.material}
        </p>
        <p className="mt-6 text-[14px] text-[var(--text-3)]">{D.audience}</p>
      </div>

      {/* 2. Реакции — три колонки цитат. */}
      <div className="mt-24 border-t border-[var(--border-subtle)] pt-10 md:mt-32">
        <p className="text-[13px] text-[var(--text-3)]">{D.reactionsLabel}</p>
        <ul className="mt-8 grid gap-10 md:grid-cols-3 md:gap-12">
          {D.reactions.map((r) => (
            <li key={r.tag}>
              <span className="flex items-center gap-2 text-[13px] text-[var(--text-2)]">
                <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#c86aa6]" />
                {r.tag}
              </span>
              <p className="mt-4 text-[1.25rem] leading-snug tracking-[-0.015em] text-[var(--text-1)]">«{r.text}»</p>
            </li>
          ))}
        </ul>
      </div>

      {/* 3. Версии — крупный процент и тонкая полоса. */}
      <div className="mt-20 border-t border-[var(--border-subtle)] pt-10 md:mt-24">
        <p className="text-[13px] text-[var(--text-3)]">{D.versionsLabel}</p>
        <ul className="mt-8 grid grid-cols-3 gap-6 md:gap-12">
          {D.versions.map((v) => (
            <li key={v.name}>
              <p className={`p-bignum !text-[clamp(2rem,5vw,4rem)]${v.best ? '' : ' p-bignum--dim'}`}>{v.value}%</p>
              <div className="p-line mt-5">
                <span className={v.best ? 'p-line__fill p-line__fill--best' : 'p-line__fill'} style={{ width: `${v.value}%` }} />
              </div>
              <p className={`mt-3 text-[14px] ${v.best ? 'text-[var(--text-1)]' : 'text-[var(--text-3)]'}`}>{v.name}</p>
            </li>
          ))}
        </ul>
      </div>

      <p className="mt-14 text-center text-[12px] text-[var(--text-3)]">{D.caption}</p>
    </div>
  )
}

const BENEFIT_ICONS = [Coins, Headphones, LayoutGrid, ReceiptText]

function Benefits() {
  return (
    <div className="p-hairgrid grid sm:grid-cols-2 lg:grid-cols-4">
      {T.benefits.items.map((b, i) => {
        const Icon = BENEFIT_ICONS[i]
        return (
          <div key={b.t} className="p-hairgrid__cell py-8 sm:pr-6 lg:px-8">
            <Icon size={22} strokeWidth={1.5} aria-hidden className="text-[var(--text-2)]" />
            <p className="p-strong mt-6">{b.t}</p>
            <p className="mt-2 text-[14px] leading-relaxed text-[var(--text-3)]">{tpl(b.d)}</p>
          </div>
        )
      })}
    </div>
  )
}

/** Материалы — нумерованный список на линиях, как «Questions» у aaru. */
function MaterialsLinks() {
  const go = (e: React.MouseEvent) => {
    e.preventDefault()
    navigate(MATERIALS_PATH)
  }
  return (
    <div className="mt-20 grid gap-8 md:mt-28 md:grid-cols-[1fr_1.4fr] md:gap-12">
      <div>
        <p className="p-heading text-[1.25rem]">{T.materials.title}</p>
        <p className="mt-2 max-w-[36ch] text-[15px] leading-relaxed text-[var(--text-3)]">{T.materials.lead}</p>
        <a href={appHref(MATERIALS_PATH)} onClick={go} className="partners-cta partners-cta--solid mt-8">
          {T.materials.button}
        </a>
      </div>
      <ol>
        {T.materials.cards.map((c, i) => (
          <li key={c.id}>
            <a href={appHref(`${MATERIALS_PATH}#${c.id}`)} onClick={go} className="p-list-link group">
              <span className="w-8 shrink-0 tabular-nums text-[var(--text-3)]">{String(i + 1).padStart(2, '0')}</span>
              <span className="flex-1">{c.title}</span>
              <ArrowUpRight size={18} strokeWidth={1.5} aria-hidden className="shrink-0 text-[var(--text-3)] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          </li>
        ))}
      </ol>
    </div>
  )
}

/** «Как это работает»: залипающий барабан шагов, под ним свёрнутые условия пилота. */
function HowItWorks() {
  return (
    <section id="partner-start" className="section-shell relative scroll-mt-20 px-5 pt-20 md:px-10 md:pt-32">
      <div className="mx-auto w-full max-w-[1280px]">
        <SectionHead title={T.benefits.startTitle} sub={T.benefits.startSub} />
      </div>
      <StepWheel steps={T.benefits.start} render={tpl} />
      <div className="mx-auto w-full max-w-[1280px] pb-4">
        <details className="p-details border-y border-[var(--border-subtle)]">
          <summary className="p-details__summary !px-0">
            <span className="flex items-center gap-3">
              <BadgePercent size={18} strokeWidth={1.5} aria-hidden className="text-[var(--text-3)]" />
              <span className="p-strong">{T.benefits.pilotTitle}</span>
            </span>
            <ChevronDown size={18} strokeWidth={1.5} aria-hidden className="p-details__chevron text-[var(--text-3)]" />
          </summary>
          <div className="pb-6">
            <Bullets items={T.benefits.pilot} />
          </div>
        </details>
      </div>
    </section>
  )
}

/** Финальный блок: большая панель с живым фоном, заголовок внизу слева (как фото-блок у aaru). */
function FinalCta() {
  return (
    <section id="partner-apply" className="section-shell relative scroll-mt-20 px-3 pt-10 md:pt-16">
      <div className="p-panel p-panel--scene flex min-h-[min(72vh,680px)] flex-col justify-end px-6 py-10 md:px-14 md:py-14">
        <PartnerBackground />
        <h2 className="partners-hero-title !mx-0 max-w-none text-left">
          <span className="block">{T.form.ctaTitle}</span>
          <span className="block text-white/55">{T.form.ctaSub}</span>
        </h2>
        <p className="mt-5 max-w-[44ch] text-[16px] leading-relaxed text-white/75">{T.form.ctaLead}</p>
        <div className="mt-8">
          <button type="button" className="partners-cta partners-cta--solid" onClick={openPartnerApply}>
            {T.form.ctaButton}
          </button>
        </div>
      </div>
    </section>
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
  const [expanded, setExpanded] = useState(false)
  const visible = expanded ? T.faq.items : T.faq.items.slice(0, T.faq.previewCount)
  return (
    <section id="partner-faq" className="section-shell relative scroll-mt-20 px-5 py-20 md:px-10 md:py-32">
      <div className="page-grid relative z-10 mx-auto w-full max-w-[1280px]">
        <h2 className="partners-title mb-10 md:col-span-2 md:mb-0">
          <span className="block">{T.faq.title}</span>
          <span className="block text-[var(--text-3)]">{T.faq.sub}</span>
        </h2>
        <div className="md:col-span-2">
          {visible.map((item, i) => {
            const isOpen = open === i
            return (
              <div key={item.q} className="border-b border-[var(--border-subtle)]">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="flex w-full items-start justify-between gap-5 py-5 text-left md:py-6"
                >
                  <span className="p-strong leading-[1.45]">
                    <Brandify text={item.q} />
                  </span>
                  <span
                    aria-hidden
                    className="mt-0.5 shrink-0 text-[16px] leading-none text-[var(--text-3)] transition-transform duration-200 ease-[var(--ease-out)]"
                    style={{ transform: isOpen ? 'rotate(45deg)' : 'none' }}
                  >
                    +
                  </span>
                </button>
                {isOpen && <p className="partners-body max-w-[52ch] pb-5 md:pb-6">{tpl(item.a)}</p>}
              </div>
            )
          })}
          {T.faq.items.length > T.faq.previewCount && (
            <div className="mt-8 flex justify-start">
              <button
                type="button"
                aria-expanded={expanded}
                onClick={() => setExpanded((v) => !v)}
                className="partners-cta partners-cta--ghost"
              >
                {expanded ? T.faq.collapse : T.faq.expand}
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export function PartnersPage() {
  const [mode, setMode] = usePartnerMode()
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


  return (
    <div className="partners-page" data-mode={mode}>
      <Hero mode={mode} />

      <Section id="partner-sell" title={T.sell.title} sub={T.sell.sub} lead={T.sell.lead}>
        <SellDemo />
      </Section>

      <HowItWorks />

      <Section id="partner-calc" title={T.earn.title} sub={T.earn.sub} lead={T.earn.lead}>
        <EarnCalculator mode={mode} onModeChange={changeMode} />
        <div className="mx-auto mt-24 flex max-w-[1080px] flex-col items-center gap-6 border-t border-[var(--border-subtle)] pt-16 text-center">
          <button type="button" className="partners-cta partners-cta--solid" onClick={openPartnerApply}>
            {T.calcCta.button}
          </button>
          <p className="max-w-[60ch] text-[12px] leading-relaxed text-[var(--text-3)]">
            {T.calc.fine} {T.tariffs.siteNote}
          </p>
        </div>
      </Section>

      <Section id="partner-benefits" title={T.benefits.title} sub={T.benefits.sub} lead={T.benefits.lead}>
        <Benefits />
        <MaterialsLinks />
      </Section>

      <Faq />

      <FinalCta />

      <PartnerApplyModal mode={mode} />

      <div className="section-shell relative">
        <div className="mx-auto w-full max-w-[1200px] px-5 py-10 md:px-8">
          <p className="mx-auto max-w-[900px] text-center text-[12px] leading-relaxed text-[var(--text-3)]" data-testid="partners-fine">
            {T.fine}
          </p>
        </div>
      </div>
    </div>
  )
}
