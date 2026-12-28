import { useEffect, useState, type ReactNode } from 'react'
import { MotionConfig } from 'framer-motion'
import { PartnerApplyModal, openPartnerApply } from '../components/partners/PartnerApplyModal'
import { usePartnerMode } from '../components/partners/usePartnerMode'
import { DIRECTORY_PARTNERS, type DirectoryPartner } from '../data/partnersDirectory'
import { partnersRu as T } from '../i18n/partners.ru'
import type { ObjectionSection } from '../i18n/partnersObjections.ru'
import { pricingRu } from '../i18n/pricing.ru'
import type { LeadContext } from '../lib/leads'
import { MATERIALS_PATH, OBJECTIONS_PATH, PARTNERS_LIST_PATH, PARTNERS_PATH, partnerIdOf, partnerPath } from '../lib/partnerPaths'
import { PARTNER_PRICING, formatNumber, tpl, type PartnerPlanRow } from '../lib/partnerPricing'
import { A, Footer, Header } from './shared'

const L = pricingRu.partnersList

function Bullets({ items }: { items: readonly string[] }) {
  return (
    <ul className="v2-list">
      {items.map((item) => (
        <li key={item}>{tpl(item)}</li>
      ))}
    </ul>
  )
}

function Numbered({ items }: { items: readonly string[] }) {
  return (
    <ol className="v2-numbered">
      {items.map((item) => (
        <li key={item}>{tpl(item)}</li>
      ))}
    </ol>
  )
}

/** Верх страницы: заголовок из двух цветов, подзаголовок и кнопки. */
function Top({ title, muted, lead, children }: { title: string; muted: string; lead: string; children?: ReactNode }) {
  return (
    <div className="v2-top">
      <h1>
        <span className="v2-h1-strong">{title}</span> <span className="v2-h1-light">{muted}</span>
      </h1>
      <p className="v2-lead">{lead}</p>
      {children}
    </div>
  )
}

function PdfButton() {
  return (
    <button type="button" className="v2-btn v2-btn--red" onClick={() => window.print()}>
      {T.materials.pdf}
    </button>
  )
}

function Apply({ id, button }: { id: string; button: string }) {
  return (
    <section id={id} className="v2-section v2-noprint">
      <div className="v2-wrap">
        <div className="v2-finale">
          <h2>{T.form.title.replace(/\s+/g, ' ')}</h2>
          <p>{T.form.ctaLead}</p>
          <div className="v2-ctas">
            <button type="button" className="v2-btn v2-btn--red" onClick={openPartnerApply}>
              {button}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

function PartnerCard({ partner }: { partner: DirectoryPartner }) {
  const place = [partner.kind ? L.kind[partner.kind] : null, partner.city].filter(Boolean).join(' · ')
  return (
    <article className="v2-cell v2-person" data-testid="directory-partner">
      {partner.avatar ? <img src={partner.avatar} alt="" width={128} height={128} /> : null}
      {place ? <p className="v2-eyebrow is-plain">{place}</p> : null}
      <h2>{partner.name}</h2>
      {partner.about ? <p>{partner.about}</p> : null}
      {partner.tags?.length ? <p>{partner.tags.join(' · ')}</p> : null}
      <div className="v2-ctas">
        <A href={partnerPath(partner.id)} className="v2-btn v2-btn--ink">
          {L.view}
        </A>
        <A href={`${partnerPath(partner.id)}#partner-contact`} className="v2-link">
          {L.contact}
        </A>
      </div>
    </article>
  )
}

function List() {
  return (
    <section id="partners-list" className="v2-first">
      <div className="v2-wrap">
        <Top title="Официальные" muted="партнёры" lead={L.lead} />
        {DIRECTORY_PARTNERS.length > 0 ? (
          <div className="v2-row v2-row--3 v2-row--grid" data-testid="directory-grid">
            {DIRECTORY_PARTNERS.map((p) => (
              <PartnerCard key={p.id} partner={p} />
            ))}
          </div>
        ) : (
          <div className="v2-answer" data-testid="directory-empty">
            <p>{L.emptyTitle}</p>
            <p className="v2-lead">{L.emptyBody}</p>
          </div>
        )}
        <div className="v2-ctas v2-ctas--line">
          <A href={PARTNERS_PATH} className="v2-btn v2-btn--red">
            {L.become}
          </A>
          <A href="/" className="v2-link">
            {L.back}
          </A>
        </div>
      </div>
    </section>
  )
}

/** Страница партнёра. Если своих контактов у партнёра нет, знакомим через нашу почту. */
function Profile({ id }: { id: string }) {
  const partner = DIRECTORY_PARTNERS.find((p) => p.id === id)
  const back = (
    <A href={PARTNERS_LIST_PATH} className="v2-link">
      ← {L.profile.back}
    </A>
  )
  if (!partner) {
    return (
      <section id="partner-not-found" className="v2-first">
        <div className="v2-wrap">
          <div className="v2-top">
            <h1>{L.profile.notFound}</h1>
            <div className="v2-ctas">{back}</div>
          </div>
        </div>
      </section>
    )
  }
  return (
    <section id="partner-profile" className="v2-first">
      <div className="v2-wrap">
        {back}
        <div className="v2-profile">
          {partner.avatar ? <img src={partner.avatar} alt="" width={256} height={256} /> : null}
          <div>
            <h1>{partner.name}</h1>
            <p className="v2-lead">{partner.about ?? L.profile.soon}</p>
          </div>
        </div>
        <div id="partner-contact" className="v2-facts">
          <h2>{L.profile.contactTitle}</h2>
          <div>
            {partner.link || partner.contacts?.length ? (
              <div className="v2-ctas">
                {[
                  ...(partner.link ? [{ label: new URL(partner.link).hostname, href: partner.link }] : []),
                  ...(partner.contacts ?? []),
                ].map((c) => (
                  <a key={c.href} href={c.href} className="v2-link" target="_blank" rel="noopener noreferrer">
                    {c.label}
                    <span aria-hidden> ↗</span>
                  </a>
                ))}
              </div>
            ) : (
              <p>
                Напишите нам, и мы вас познакомим:{' '}
                <a href="mailto:diana@mimora.io" className="v2-inline">
                  diana@mimora.io
                </a>
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

const AUDIENCES = ['people', 'business'] as const

function planCell(value: PartnerPlanRow[keyof PartnerPlanRow]): string {
  if (value === 'custom') return `${T.tariffs.cells.from} ${formatNumber(PARTNER_PRICING.custom.minCredits)}`
  if (value === 'contract') return T.tariffs.cells.contract
  if (value === null) return T.tariffs.cells.none
  return typeof value === 'number' ? formatNumber(value) : String(value)
}

/** Сколько запусков влезает в кредиты каждого тарифа. */
function Launches() {
  const [audience, setAudience] = useState<(typeof AUDIENCES)[number]>('people')
  const H = T.launches.headers
  const columns = ['maxPeople', 'rounds5', 'rounds10', 'ads100'] as const
  return (
    <>
      <div className="v2-switch v2-noprint" role="tablist" aria-label={T.tariffs.audienceSwitch.label}>
        {AUDIENCES.map((id) => (
          <button key={id} type="button" role="tab" aria-selected={audience === id} onClick={() => setAudience(id)}>
            {T.tariffs.audienceSwitch[id]}
          </button>
        ))}
      </div>
      <table className="v2-ptable v2-ptable--num" data-testid="launches-table">
        <thead>
          <tr>
            <th scope="col">{H.plan}</th>
            {columns.map((c) => (
              <th key={c} scope="col">
                {H[c]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {PARTNER_PRICING.plans
            .filter((row) => row.audience === audience)
            .map((row) => (
              <tr key={row.id}>
                <th scope="row">{T.tariffs.planNames[row.id]}</th>
                {columns.map((c) => (
                  <td key={c} data-label={H[c]}>
                    {planCell(row[c])}
                  </td>
                ))}
              </tr>
            ))}
        </tbody>
      </table>
    </>
  )
}

type Objection = { n: string; q: string; tag?: string; a: string; step?: string; plain?: boolean }

function Objections({ items }: { items: readonly Objection[] }) {
  return (
    <div className="v2-qa">
      {items.map((o) => (
        <div key={o.n} id={`o-${o.n}`} className="v2-qa__item">
          <p className="v2-qa__num" aria-hidden>
            {o.n}
          </p>
          <h3>
            {o.q}
            {o.tag ? <small>{o.tag}</small> : null}
          </h3>
          <div>
            {o.plain ? null : <p className="v2-qa__label">{T.objections.answerLabel}</p>}
            <p>{tpl(o.a)}</p>
            {o.step && !o.plain ? (
              <p className="v2-qa__step">
                <b>{T.objections.stepLabel}:</b> {tpl(o.step)}
              </p>
            ) : null}
          </div>
        </div>
      ))}
    </div>
  )
}

function Chapter({ id, title, lead, children }: { id: string; title: string; lead?: string; children: ReactNode }) {
  return (
    <section id={id} className="v2-chapter">
      <h2>{title}</h2>
      {lead ? <p className="v2-lead">{lead}</p> : null}
      {children}
    </section>
  )
}

/** Материалы партнёра. Сохраняются в PDF через печать. */
function Materials() {
  const [mode] = usePartnerMode()
  return (
    <>
      <section id="materials-top" className="v2-first">
        <div className="v2-wrap">
          <Top title="Материалы" muted="партнёра" lead={T.materials.pageLead}>
            <div className="v2-ctas v2-noprint">
              <PdfButton />
              <A href={PARTNERS_PATH} className="v2-link">
                {T.materials.back}
              </A>
            </div>
          </Top>
          <div className="v2-book">
            <nav className="v2-legal__toc v2-noprint" aria-label={T.materials.navLabel}>
              <ol>
                {T.materials.cards.map((c) => (
                  <li key={c.id}>
                    <a href={`#${c.id}`}>{c.title}</a>
                  </li>
                ))}
              </ol>
            </nav>
            <div>
              <Chapter id="material-cases" title={T.useCases.title} lead={T.useCases.lead}>
                {T.useCases.items.map((c) => (
                  <div key={c.title} className="v2-case">
                    <h3>{c.title}</h3>
                    <p>{tpl(c.text)}</p>
                    <p>{tpl(c.fit)}</p>
                  </div>
                ))}
                <p className="v2-note">{T.useCases.note}</p>
              </Chapter>
              <Chapter id="material-launches" title={T.launches.title} lead={tpl(T.launches.lead)}>
                <Launches />
                <p className="v2-note">{tpl(T.launches.rule)}</p>
                <h3>{T.launches.practicalTitle}</h3>
                <Bullets items={T.launches.practical} />
              </Chapter>
              <Chapter id="material-sales" title={T.sales.title}>
                <h3>{T.sales.whomTitle}</h3>
                <p>{T.sales.whom}</p>
                <h3>{T.sales.demoTitle}</h3>
                <Numbered items={T.sales.demo} />
                <h3>{T.sales.sayTitle}</h3>
                <Bullets items={T.sales.say} />
                <p className="v2-note">{mode === 'resale' ? T.sales.noteResale : T.sales.noteReferral}</p>
              </Chapter>
              <Chapter id="material-objections" title={T.objections.title} lead={T.objections.lead}>
                <Objections items={T.objections.items.slice(0, T.objections.previewCount)} />
                <div className="v2-ctas v2-noprint">
                  <A href={OBJECTIONS_PATH} className="v2-btn v2-btn--ink">
                    {T.objections.allButton}
                  </A>
                </div>
              </Chapter>
              <Chapter id="material-demo-credits" title={T.demoCredits.title} lead={tpl(T.demoCredits.lead)}>
                <Numbered items={T.demoCredits.items} />
              </Chapter>
              <Chapter id="material-landings" title={T.landings.title} lead={T.landings.lead}>
                <ul className="v2-links">
                  {T.landings.items.map((item) => (
                    <li key={item.title}>
                      <A href={item.href}>
                        <h3>{item.title}</h3>
                        <p>{item.desc}</p>
                        <span>{T.landings.open} →</span>
                      </A>
                    </li>
                  ))}
                </ul>
              </Chapter>
            </div>
          </div>
        </div>
      </section>
      <Apply id="material-apply" button={T.materials.apply} />
    </>
  )
}

const TABS = ['business', 'partners'] as const
const bySection = (section: ObjectionSection) => T.objections.items.filter((x) => x.section === section)
const TAB_ITEMS = { business: bySection('business'), partners: bySection('partners') }

function tabFromHash(): ObjectionSection {
  const hash = window.location.hash.slice(1)
  return hash === 'partners' || TAB_ITEMS.partners.some((x) => `o-${x.n}` === hash) ? 'partners' : 'business'
}

/** Шпаргалка возражений. На печать выходят оба раздела. */
function Cheatsheet() {
  const [tab, setTab] = useState<ObjectionSection>('business')

  // Раздел из адреса открываем после гидратации: сервер про якорь не знает.
  useEffect(() => {
    const sync = () => setTab(tabFromHash())
    sync()
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])

  const select = (next: ObjectionSection) => {
    setTab(next)
    window.history.replaceState(window.history.state, '', `#${next}`)
  }

  return (
    <>
      <section id="partner-objections" className="v2-first">
        <div className="v2-wrap">
          <Top title="Возражения клиента:" muted="что отвечать" lead={`${T.objections.pageLead} Всего ${T.objections.items.length}.`}>
            <div className="v2-ctas v2-noprint">
              <PdfButton />
              <A href={MATERIALS_PATH} className="v2-link">
                Все материалы
              </A>
              <A href={PARTNERS_PATH} className="v2-link">
                {T.objections.back}
              </A>
            </div>
          </Top>
          <div className="v2-switch v2-noprint" role="tablist" aria-label="Разделы возражений">
            {TABS.map((id) => (
              <button key={id} type="button" role="tab" id={`tab-${id}`} aria-selected={tab === id} aria-controls={id} onClick={() => select(id)}>
                {T.objections.sections[id].tab} ({TAB_ITEMS[id].length})
              </button>
            ))}
          </div>
          {TABS.map((id) => (
            <div key={id} id={id} role="tabpanel" aria-labelledby={`tab-${id}`} className={`v2-panel ${tab === id ? 'is-open' : ''}`}>
              <h2>{T.objections.sections[id].title}</h2>
              <Objections items={TAB_ITEMS[id]} />
            </div>
          ))}
        </div>
      </section>
      <Apply id="partner-objections-apply" button={T.objections.apply} />
    </>
  )
}

/** Каталог, профили, материалы и возражения: страницы вокруг партнёрской программы. */
export function V2PartnerPages({ path, onBookCall }: { path: string; onBookCall: (ctx?: LeadContext) => void }) {
  const [mode] = usePartnerMode()
  const id = partnerIdOf(path)
  const withApply = path === MATERIALS_PATH || path === OBJECTIONS_PATH
  return (
    <MotionConfig reducedMotion="user">
      <div className="v2">
        <Header />
        <main key={path} className="v2-inner">
          {id !== null ? <Profile id={id} /> : path === MATERIALS_PATH ? <Materials /> : path === OBJECTIONS_PATH ? <Cheatsheet /> : <List />}
        </main>
        <Footer onBookCall={() => onBookCall({ source: 'footer' })} />
      </div>
      {withApply ? (
        <div className="v2-modal">
          <PartnerApplyModal mode={mode} />
        </div>
      ) : null}
    </MotionConfig>
  )
}
