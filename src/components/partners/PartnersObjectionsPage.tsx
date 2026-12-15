import { useEffect } from 'react'
import { partnersRu as T } from '../../i18n/partners.ru'
import { appHref, navigate } from '../../lib/nav'
import { PartnerApplyModal, openPartnerApply } from './PartnerApplyModal'
import { ObjectionList, Section } from './PartnersPage'
import { usePartnerMode } from './usePartnerMode'
import './partners.css'

const MATERIALS_PATH = '/partners/materials'
const PARTNERS_PATH = '/partners'

/** Шпаргалка возражений для партнёра: отдельная страница /partners/objections. */
export function PartnersObjectionsPage() {
  const [mode] = usePartnerMode()

  useEffect(() => {
    const prev = document.title
    document.title = `${T.objections.pageTitle} · mimora`
    window.scrollTo(0, 0)
    return () => {
      document.title = prev
    }
  }, [])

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
          <div className="partners-no-print mb-10 flex flex-wrap justify-center gap-3">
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
          <ObjectionList items={T.objections.items} />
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
