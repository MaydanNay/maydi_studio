import { useEffect } from 'react'
import { pricingRu as T } from '../../i18n/pricing.ru'
import { DIRECTORY_PARTNERS } from '../../data/partnersDirectory'
import { appHref, navigate } from '../../lib/nav'
import { Section } from './PartnersPage'
import './partners.css'

const LIST_PATH = '/partners/list'

/** Страница партнёра. Описание и контакты добавим позже, пока только имя и аватарка. */
export function PartnerProfilePage({ id }: { id: string }) {
  const partner = DIRECTORY_PARTNERS.find((p) => p.id === id)

  useEffect(() => {
    const prev = document.title
    document.title = partner ? `${partner.name} · mimora` : 'mimora'
    if (window.location.hash === '#contact') {
      const t = window.setTimeout(() => document.getElementById('partner-contact')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60)
      return () => {
        window.clearTimeout(t)
        document.title = prev
      }
    }
    window.scrollTo(0, 0)
    return () => {
      document.title = prev
    }
  }, [partner, id])

  const back = (
    <a
      href={appHref(LIST_PATH)}
      onClick={(e) => {
        e.preventDefault()
        navigate(LIST_PATH)
      }}
      className="partners-cta partners-cta--ghost"
    >
      {T.partnersList.profile.back}
    </a>
  )

  if (!partner) {
    return (
      <div className="partners-page">
        <div className="pt-28 md:pt-32">
          <Section id="partner-not-found" title={T.partnersList.profile.notFound}>
            <div className="flex justify-center">{back}</div>
          </Section>
        </div>
      </div>
    )
  }

  return (
    <div className="partners-page">
      <div className="pt-28 md:pt-32">
        <Section id="partner-profile" title={partner.name}>
          <div className="flex flex-col items-center gap-6 text-center">
            {partner.avatar && (
              <img
                src={partner.avatar}
                alt=""
                width={128}
                height={128}
                className="h-32 w-32 rounded-full object-cover ring-1 ring-[var(--border-strong)]"
              />
            )}
            <p className="partners-body">{partner.about ?? T.partnersList.profile.soon}</p>
          </div>
        </Section>
        <Section id="partner-contact" title={T.partnersList.profile.contactTitle} tone="alt">
          <p className="partners-body mb-8 text-center">{T.partnersList.profile.contactSoon}</p>
          <div className="flex justify-center">{back}</div>
        </Section>
      </div>
    </div>
  )
}
