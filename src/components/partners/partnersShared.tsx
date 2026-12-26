import type { ReactNode } from 'react'
import { partnersRu as T } from '../../i18n/partners.ru'
import { PARTNER_PRICING, formatNumber, tpl, type PartnerPlanRow } from '../../lib/partnerPricing'
import { Brandify } from '../Brand'
import './partners.css'

/** Общие части материалов, возражений, каталога и профилей партнёров. Сама /partners лежит в src/v2/V2Partners.tsx. */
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

/** Сколько запусков влезает в кредиты каждого тарифа. */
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
