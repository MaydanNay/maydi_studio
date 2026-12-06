import { useEffect } from 'react'
import { partnersRu as T } from '../../i18n/partners.ru'
import { appHref, navigate } from '../../lib/nav'
import { PartnerApplyModal, openPartnerApply } from './PartnerApplyModal'
import { ObjectionList, Section } from './PartnersPage'
import { usePartnerMode } from './usePartnerMode'
import './partners.css'

export function PartnersObjectionsPage() {
  const [mode] = usePartnerMode()
  useEffect(() => {
    const prev = document.title
    document.title = T.meta.title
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
    <div className="partners-page">
      <div className="pt-28 md:pt-32">
        <Section id="partner-objections-all" title={T.objections.pageTitle} lead={T.objections.pageLead}>
          <ObjectionList items={T.objections.items} />
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <a href={appHref('/partners')} onClick={go('/partners')} className="partners-cta partners-cta--ghost">
              {T.objections.back}
            </a>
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
