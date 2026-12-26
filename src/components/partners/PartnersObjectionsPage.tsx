import { useEffect, useState } from 'react'
import { partnersRu as T } from '../../i18n/partners.ru'
import type { ObjectionSection } from '../../i18n/partnersObjections.ru'
import { appHref, navigate } from '../../lib/nav'
import { PartnerApplyModal, openPartnerApply } from './PartnerApplyModal'
import { ObjectionList, Section } from './partnersShared'
import { usePartnerMode } from './usePartnerMode'
import './partners.css'

const MATERIALS_PATH = '/partners/materials'
const PARTNERS_PATH = '/partners'

const businessItems = T.objections.items.filter((x) => x.section === 'business')
const partnersItems = T.objections.items.filter((x) => x.section === 'partners')
const partnersIds = new Set(partnersItems.map((x) => `o-${x.n}`))

function sectionFromHash(): ObjectionSection {
  if (typeof window === 'undefined') return 'business'
  const h = window.location.hash.replace(/^#/, '')
  if (h === 'partners' || partnersIds.has(h)) return 'partners'
  return 'business'
}

/** Шпаргалка возражений для партнёра: отдельная страница /partners/objections. */
export function PartnersObjectionsPage() {
  const [mode] = usePartnerMode()
  const [tab, setTab] = useState<ObjectionSection>(sectionFromHash)

  useEffect(() => {
    const prev = document.title
    document.title = `${T.objections.pageTitle} · mimora`
    const h = window.location.hash.replace(/^#/, '')
    if (!h) window.scrollTo(0, 0)
    const onHash = () => setTab(sectionFromHash())
    window.addEventListener('hashchange', onHash)
    return () => {
      document.title = prev
      window.removeEventListener('hashchange', onHash)
    }
  }, [])

  const selectTab = (next: ObjectionSection) => {
    setTab(next)
    if (typeof window !== 'undefined') {
      const nextHash = `#${next}`
      if (window.location.hash !== nextHash) {
        window.history.replaceState(null, '', nextHash)
      }
    }
  }

  const go = (to: string) => (e: React.MouseEvent) => {
    e.preventDefault()
    navigate(to)
  }

  return (
    <div className="partners-page partners-materials">
      <div className="pt-28 md:pt-32">
        <Section
          id="partner-objections"
          title={T.objections.pageTitle}
          lead={`${T.objections.pageLead} Всего ${T.objections.items.length}.`}
        >
          <div className="partners-no-print mb-8 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={() => window.print()} className="partners-cta partners-cta--solid">
              {T.materials.pdf}
            </button>
            <a href={appHref(MATERIALS_PATH)} onClick={go(MATERIALS_PATH)} className="partners-cta partners-cta--ghost">
              Все материалы
            </a>
            <a href={appHref(PARTNERS_PATH)} onClick={go(PARTNERS_PATH)} className="partners-cta partners-cta--ghost">
              {T.objections.back}
            </a>
          </div>

          <div
            className="partners-switch partners-no-print mb-8 flex-wrap justify-center"
            role="tablist"
            aria-label="Разделы возражений"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'business'}
              aria-controls="business"
              onClick={() => selectTab('business')}
            >
              {T.objections.sections.business.tab} ({businessItems.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'partners'}
              aria-controls="partners"
              onClick={() => selectTab('partners')}
            >
              {T.objections.sections.partners.tab} ({partnersItems.length})
            </button>
          </div>

          <div
            id="business"
            role="tabpanel"
            className={`scroll-mt-24 md:scroll-mt-28 ${tab === 'business' ? 'block' : 'hidden print:block'}`}
          >
            <h3 className="mx-auto mb-6 max-w-[900px] border-b border-[#111111] pb-3 font-sans text-[18px] font-medium text-[#111111] md:text-[20px]">
              {T.objections.sections.business.title}
            </h3>
            <ObjectionList items={businessItems} />
          </div>

          <div
            id="partners"
            role="tabpanel"
            className={`scroll-mt-24 md:scroll-mt-28 ${tab === 'partners' ? 'block' : 'hidden print:mt-12 print:block'}`}
          >
            <h3 className="mx-auto mb-6 max-w-[900px] border-b border-[#111111] pb-3 font-sans text-[18px] font-medium text-[#111111] md:text-[20px]">
              {T.objections.sections.partners.title}
            </h3>
            <ObjectionList items={partnersItems} />
          </div>
        </Section>

        <Section id="partner-objections-apply" title={T.form.title} lead={T.form.ctaLead} tone="alt">
          <div className="partners-no-print flex justify-center">
            <button type="button" onClick={openPartnerApply} className="partners-cta partners-cta--solid">
              {T.objections.apply}
            </button>
          </div>
        </Section>
      </div>
      <PartnerApplyModal mode={mode} />
    </div>
  )
}
