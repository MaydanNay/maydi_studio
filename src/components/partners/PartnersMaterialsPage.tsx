import { useEffect, useState } from 'react'
import { partnersRu as T } from '../../i18n/partners.ru'
import { tpl } from '../../lib/partnerPricing'
import { appHref, navigate } from '../../lib/nav'
import { PartnerApplyModal, openPartnerApply } from './PartnerApplyModal'
import { AudienceSwitch, Bullets, LaunchesTable, Numbered, ObjectionList, Section, type Audience } from './partnersShared'
import { usePartnerMode } from './usePartnerMode'
import './partners.css'

const h3 = 'mb-4 font-[family-name:var(--font-brand)] text-[1.0625rem] tracking-[-0.02em]'

/** Материалы партнёра: запуски в кредитах, продажи, возражения, варианты использования. Сохраняется в PDF через печать. */
export function PartnersMaterialsPage() {
  const [mode] = usePartnerMode()
  const [audience, setAudience] = useState<Audience>('people')

  useEffect(() => {
    const prev = document.title
    document.title = `${T.materials.pageTitle} · mimora`
    const hash = window.location.hash.replace(/^#/, '')
    if (hash) {
      requestAnimationFrame(() => {
        document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      })
    } else {
      window.scrollTo(0, 0)
    }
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
        <Section id="materials-top" title={T.materials.pageTitle} lead={T.materials.pageLead}>
          <div className="partners-no-print flex flex-wrap justify-center gap-3">
            <button type="button" onClick={() => window.print()} className="partners-cta partners-cta--solid">
              {T.materials.pdf}
            </button>
            <a href={appHref('/partners')} onClick={go('/partners')} className="partners-cta partners-cta--ghost">
              {T.materials.back}
            </a>
          </div>
          <nav aria-label={T.materials.navLabel} className="partners-no-print mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2">
            {T.materials.cards.map((c) => (
              <button
                key={c.id}
                type="button"
                className="font-sans text-[13px] text-[#6b6b6b] underline-offset-4 transition-colors hover:text-[#111111] hover:underline"
                onClick={() => document.getElementById(c.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
              >
                {c.title}
              </button>
            ))}
          </nav>
        </Section>

        <Section id="material-cases" title={T.useCases.title} lead={T.useCases.lead} tone="alt">
          <div className="mx-auto max-w-[900px] space-y-6">
            {T.useCases.items.map((c) => (
              <div key={c.title} className="border border-[#111111]/20 p-5 md:p-6">
                <p className="mb-3 font-sans text-[15px] font-medium text-[#111111]">{c.title}</p>
                <p className="partners-body mb-3 text-[14px]">{tpl(c.text)}</p>
                <p className="partners-body text-[13px]">{tpl(c.fit)}</p>
              </div>
            ))}
          </div>
          <p className="partners-body mx-auto mt-6 max-w-[64ch] text-center text-[13px]">{T.useCases.note}</p>
        </Section>

        <Section id="material-launches" title={T.launches.title} lead={tpl(T.launches.lead)}>
          <AudienceSwitch audience={audience} onChange={setAudience} />
          <LaunchesTable audience={audience} />
          <p className="partners-body mx-auto mt-6 max-w-[72ch] text-center text-[13px]">{tpl(T.launches.rule)}</p>
          <div className="mx-auto max-w-[760px]">
            <h3 className={`${h3} mt-10`}>{T.launches.practicalTitle}</h3>
            <Bullets items={T.launches.practical} />
          </div>
        </Section>

        <Section id="material-sales" title={T.sales.title} tone="alt">
          <div className="grid gap-12 md:grid-cols-2">
            <div>
              <h3 className={`${h3} mb-3`}>{T.sales.whomTitle}</h3>
              <p className="partners-body mb-10">{T.sales.whom}</p>
              <h3 className={h3}>{T.sales.demoTitle}</h3>
              <Numbered items={T.sales.demo} />
            </div>
            <div>
              <h3 className={h3}>{T.sales.sayTitle}</h3>
              <Bullets items={T.sales.say} />
            </div>
          </div>
          <p className="partners-body mx-auto mt-8 max-w-[64ch] text-center text-[13px]">
            {mode === 'resale' ? T.sales.noteResale : T.sales.noteReferral}
          </p>
        </Section>

        <Section id="material-demo-credits" title={T.demoCredits.title} lead={tpl(T.demoCredits.lead)}>
          <Numbered items={T.demoCredits.items} />
        </Section>

        <Section id="material-objections" title={T.objections.title} lead={T.objections.lead}>
          <ObjectionList items={T.objections.items.slice(0, T.objections.previewCount)} />
          <div className="partners-no-print mt-8 flex justify-center">
            <a
              href={appHref('/partners/objections')}
              onClick={go('/partners/objections')}
              className="partners-cta partners-cta--ghost"
            >
              {T.objections.allButton}
            </a>
          </div>
        </Section>

        <Section id="material-landings" title={T.landings.title} lead={T.landings.lead} tone="alt">
          <div className="mx-auto max-w-[900px] space-y-3">
            {T.landings.items.map((item) => (
              <div
                key={item.title}
                className="flex flex-col justify-between gap-4 border border-[#111111]/20 bg-[#f3f3f3] p-5 sm:flex-row sm:items-center md:p-6"
              >
                <div>
                  <p className="font-sans text-[15px] font-medium text-[#111111]">{item.title}</p>
                  <p className="partners-body mt-1 text-[13px]">{item.desc}</p>
                </div>
                {item.ready ? (
                  <a
                    href={appHref(item.href)}
                    onClick={go(item.href)}
                    className="partners-cta partners-cta--solid shrink-0 text-center"
                  >
                    {T.landings.open} ↗
                  </a>
                ) : (
                  <span
                    aria-disabled="true"
                    className="inline-flex shrink-0 cursor-not-allowed select-none items-center justify-center border border-[#111111]/35 px-4 py-2.5 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.14em] text-[#111111]/55"
                  >
                    {T.landings.soon}
                  </span>
                )}
              </div>
            ))}
          </div>
        </Section>

        <Section id="material-apply" title={T.form.title} lead={T.form.ctaLead}>
          <div className="partners-no-print flex justify-center">
            <button type="button" onClick={openPartnerApply} className="partners-cta partners-cta--solid">
              {T.materials.apply}
            </button>
          </div>
        </Section>
      </div>
      <PartnerApplyModal mode={mode} />
    </div>
  )
}
