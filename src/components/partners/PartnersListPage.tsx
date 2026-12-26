import { useEffect } from 'react'
import { pricingRu as T } from '../../i18n/pricing.ru'
import { DIRECTORY_PARTNERS, type DirectoryPartner } from '../../data/partnersDirectory'
import { appHref, navigate } from '../../lib/nav'
import { Section } from './partnersShared'
import './partners.css'

export const partnerPath = (id: string) => `/partners/p/${id}`

function PartnerCard({ partner }: { partner: DirectoryPartner }) {
  return (
    <article className="flex min-h-[200px] flex-col border border-[#111111] bg-[#f3f3f3] p-5 md:p-6" data-testid="directory-partner">
      {partner.avatar && (
        <img
          src={partner.avatar}
          alt=""
          width={80}
          height={80}
          loading="lazy"
          className="mb-5 h-20 w-20 shrink-0 rounded-full border border-[#111111]/15 object-cover"
        />
      )}
      {(partner.kind || partner.city) && (
        <p className="partners-eyebrow mb-3">
          {[partner.kind ? T.partnersList.kind[partner.kind] : null, partner.city].filter(Boolean).join(' · ')}
        </p>
      )}
      <h3 className="font-[family-name:var(--font-brand)] text-[1.25rem] leading-[1.15] tracking-[-0.02em] text-[#111111]">{partner.name}</h3>
      {partner.about && <p className="partners-body mt-3 text-[14px]">{partner.about}</p>}
      <div className="mt-auto pt-6">
        {partner.tags && partner.tags.length > 0 && (
          <p className="mb-3 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.12em] text-[#6b6b6b]">{partner.tags.join(' · ')}</p>
        )}
        <div className="flex gap-2">
          <a
            href={appHref(partnerPath(partner.id))}
            onClick={(e) => {
              e.preventDefault()
              navigate(partnerPath(partner.id))
            }}
            className="partners-cta partners-cta--solid flex-1 !px-3 text-center"
          >
            {T.partnersList.view}
          </a>
          <a
            href={appHref(`${partnerPath(partner.id)}#contact`)}
            onClick={(e) => {
              e.preventDefault()
              navigate(`${partnerPath(partner.id)}#contact`)
            }}
            className="partners-cta partners-cta--ghost flex-1 !px-3 text-center"
          >
            {T.partnersList.contact}
          </a>
        </div>
      </div>
    </article>
  )
}

export function PartnersGrid({ partners }: { partners: ReadonlyArray<DirectoryPartner> }) {
  return (
    <div className="grid gap-3 md:grid-cols-3 md:gap-4" data-testid="directory-grid">
      {partners.map((p) => (
        <PartnerCard key={p.id} partner={p} />
      ))}
    </div>
  )
}

export function PartnersListPage() {
  useEffect(() => {
    const prev = document.title
    document.title = 'mimora'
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
        <Section id="partners-list" title={T.partnersList.title} lead={T.partnersList.lead} wideLead>
          {DIRECTORY_PARTNERS.length > 0 ? (
            <PartnersGrid partners={DIRECTORY_PARTNERS} />
          ) : (
            <div className="mx-auto max-w-[640px] border border-[#111111]/20 p-6 text-center md:p-8" data-testid="directory-empty">
              <p className="mb-2 font-[family-name:var(--font-brand)] text-[1.25rem] tracking-[-0.02em] text-[#111111]">{T.partnersList.emptyTitle}</p>
              <p className="partners-body text-[14px]">{T.partnersList.emptyBody}</p>
            </div>
          )}
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <a href={appHref('/')} onClick={go('/')} className="partners-cta partners-cta--ghost">
              {T.partnersList.back}
            </a>
            <a href={appHref('/partners')} onClick={go('/partners')} className="partners-cta partners-cta--solid">
              {T.partnersList.become}
            </a>
          </div>
        </Section>
      </div>
    </div>
  )
}
