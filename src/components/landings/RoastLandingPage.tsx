import { lazy, Suspense, useState } from 'react'
import { roastLandingRu as T } from '../../i18n/roast.ru'
import { track } from '../../lib/analytics'
import type { LeadContext } from '../../lib/leads'
import { FadeUp, LineReveal } from '../MotionText'
import { CasesSection } from '../CasesSection'
import { PricingSection } from '../PricingSection'
import { landingPrimaryCtaClass, landingSecondaryCtaClass, scrollToRoaster } from './landingCta'

const AiRoaster = lazy(() =>
  import('../AiRoaster').then((m) => ({ default: m.AiRoaster })),
)

type RoastLandingPageProps = {
  onBookCall: (ctx?: LeadContext) => void
}

/** Целевой лендинг /roast: проверка сайта и оффера до запуска рекламы. */
export function RoastLandingPage({ onBookCall }: RoastLandingPageProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  return (
    <div className="pt-20 md:pt-24">
      <section className="section-shell relative">
        <div className="page-columns" aria-hidden />
        <div className="relative z-10 mx-auto max-w-[64rem] px-5 py-14 text-center md:px-8 md:py-20">
          <FadeUp delay={0.04}>
            <p className="mb-4 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.22em] text-[#6b6b6b]">
              {T.hero.eyebrow}
            </p>
          </FadeUp>

          <h1 className="mx-auto max-w-[20ch] font-sans text-[clamp(1.8rem,4.6vw,3.4rem)] font-medium uppercase leading-[1.04] tracking-[0.03em] text-[#111111]">
            <LineReveal delay={0.08}>{T.hero.title}</LineReveal>
          </h1>

          <FadeUp delay={0.14}>
            <p className="mx-auto mt-5 max-w-[40rem] font-sans text-[14px] font-medium leading-[1.65] text-[#111111]/80 md:text-[16px]">
              {T.hero.subtitle}
            </p>
          </FadeUp>

          <FadeUp delay={0.2}>
            <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-6">
              <a
                href="#ai-roaster-slot"
                onClick={(e) => {
                  e.preventDefault()
                  scrollToRoaster('roast_landing_cta_clicked')
                }}
                className={landingPrimaryCtaClass}
              >
                {T.hero.ctaPrimary}
              </a>
              <button
                type="button"
                onClick={() => {
                  track('roast_landing_cta_clicked', { action: 'booking' })
                  onBookCall({ source: 'booking', niche: 'Аудит сайта и оффера' })
                }}
                className={landingSecondaryCtaClass}
              >
                {T.hero.ctaSecondary}
              </button>
            </div>
          </FadeUp>
        </div>
      </section>

      <section className="section-shell relative">
        <div className="page-columns" aria-hidden />
        <div className="relative z-10 mx-auto max-w-[1100px] px-5 py-14 md:px-8 md:py-20">
          <header className="mx-auto mb-10 max-w-[44rem] text-center md:mb-12">
            <p className="mb-3 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.2em] text-[#6b6b6b]">
              {T.findings.eyebrow}
            </p>
            <h2 className="font-sans text-[clamp(1.5rem,3.6vw,2.6rem)] font-medium uppercase leading-[1.08] tracking-[0.04em] text-[#111111]">
              {T.findings.title}
            </h2>
          </header>

          <div className="grid gap-3 md:grid-cols-3 md:gap-4">
            {T.findings.cards.map((c) => (
              <article key={c.num} className="flex min-h-[200px] flex-col justify-between border border-[#111111] bg-[#f3f3f3] p-5 md:p-6">
                <p className="font-[family-name:var(--font-jetbrains)] text-[10px] tracking-[0.2em] text-[#6b6b6b]">
                  {c.num}
                </p>
                <div>
                  <h3 className="mb-3 font-sans text-[15px] font-medium uppercase tracking-[0.04em] text-[#111111] md:text-[17px]">
                    {c.title}
                  </h3>
                  <p className="font-sans text-[13px] leading-[1.6] text-[#111111]/80">{c.body}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section-shell relative">
        <div className="page-columns" aria-hidden />
        <div className="relative z-10 mx-auto max-w-[1100px] px-5 py-14 md:px-8 md:py-20">
          <header className="mx-auto mb-8 max-w-[44rem] text-center md:mb-10">
            <p className="mb-3 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.2em] text-[#6b6b6b]">
              {T.example.eyebrow}
            </p>
            <h2 className="font-sans text-[clamp(1.5rem,3.6vw,2.6rem)] font-medium uppercase leading-[1.08] tracking-[0.04em] text-[#111111]">
              {T.example.title}
            </h2>
            <p className="mt-4 font-[family-name:var(--font-jetbrains)] text-[11px] leading-[1.6] text-[#6b6b6b]">
              {T.example.source}
            </p>
          </header>

          <div className="grid gap-3 md:grid-cols-3 md:gap-4">
            {T.example.items.map((item) => (
              <article key={item.id} className="flex flex-col border border-[#111111] bg-[#f3f3f3] p-5 md:p-6">
                <div className="mb-3 flex flex-wrap items-center gap-3">
                  <span className="font-[family-name:var(--font-jetbrains)] text-[11px] text-[#6b6b6b]">{item.id}</span>
                  <span className="border border-[#111111]/40 px-1.5 py-0.5 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.12em] text-[#111111]">
                    {item.severity}
                  </span>
                  <h3 className="font-sans text-[14px] font-medium uppercase tracking-[0.04em] text-[#111111] md:text-[15px]">
                    {item.title}
                  </h3>
                </div>
                <p className="mb-4 font-sans text-[13px] leading-[1.65] text-[#111111]/80">{item.detail}</p>
                <p className="mt-auto border-t border-[#d6d6d6] pt-3 font-sans text-[13px] font-medium leading-[1.6] text-[#111111]">
                  <span className="font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.14em] text-[#6b6b6b]">
                    Правка:{' '}
                  </span>
                  {item.fix}
                </p>
              </article>
            ))}
          </div>
          <p className="mt-5 text-center font-sans text-[12px] text-[#6b6b6b]">{T.example.note}</p>

          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-5">
            <p className="font-sans text-[14px] font-medium text-[#111111]">
              Поправили страницу? Прогоните ещё раз и сравните.
            </p>
            <a
              href="#ai-roaster-slot"
              onClick={(e) => {
                e.preventDefault()
                scrollToRoaster('roast_landing_cta_clicked', 'mid')
              }}
              className={landingPrimaryCtaClass}
            >
              {T.hero.midCta}
            </a>
          </div>
        </div>
      </section>

      <CasesSection />

      <PricingSection onBookCall={onBookCall} />

      <div id="ai-roaster-slot" className="scroll-mt-24">
        <Suspense
          fallback={
            <div className="section-shell px-5 py-16 text-center font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-[0.16em] text-[#6b6b6b] md:py-24">
              Загрузка прожарки…
            </div>
          }
        >
          <AiRoaster onBookCall={onBookCall} />
        </Suspense>
      </div>

      <section className="section-shell relative">
        <div className="page-columns" aria-hidden />
        <div className="page-grid relative z-10 py-14 md:py-20">
          <h2 className="mb-8 px-5 font-sans text-[clamp(1.5rem,3.6vw,2.5rem)] font-medium uppercase leading-[1.05] tracking-[0.04em] text-[#111111] md:col-span-2 md:mb-0 md:px-8">
            {T.faq.title}
          </h2>
          <div className="px-5 md:col-span-2 md:px-6 md:pr-8">
            {T.faq.items.map((item, i) => {
              const isOpen = openFaq === i
              return (
                <div key={item.q} className="border-b border-[#d6d6d6]">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : i)}
                    className="flex w-full items-start justify-between gap-5 py-5 text-left"
                  >
                    <span className="font-sans text-[13px] font-medium uppercase leading-[1.45] tracking-[0.04em] text-[#111111] md:text-[15px]">
                      {item.q}
                    </span>
                    <span
                      aria-hidden
                      className="mt-0.5 shrink-0 font-[family-name:var(--font-jetbrains)] text-[12px] text-[#6b6b6b] transition-transform duration-300"
                      style={{ transform: isOpen ? 'rotate(45deg)' : 'none' }}
                    >
                      +
                    </span>
                  </button>
                  {isOpen && (
                    <p className="max-w-[44ch] pb-5 font-sans text-[13px] font-medium leading-[1.8] text-[#111111]/75 md:text-[14px]">
                      {item.a}
                    </p>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </section>
    </div>
  )
}
