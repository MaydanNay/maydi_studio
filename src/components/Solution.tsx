import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { solutionTabs } from '../i18n/solutionTabs.ru'
import { track } from '../lib/analytics'
import { LineReveal } from './MotionText'
import { CasesSection } from './CasesSection'

export function Solution() {
  const [active, setActive] = useState(solutionTabs[0].id)
  const tab = solutionTabs.find((t) => t.id === active) ?? solutionTabs[0]
  return (
    <>
      <section id="solution" className="section-shell relative">
        <div className="page-columns" aria-hidden />

        <div className="relative z-10 w-full py-20 md:py-28">
          <header className="mx-auto mb-8 max-w-[64rem] px-5 text-center md:mb-10 md:px-8">
            <h2 className="font-sans text-[clamp(1.6rem,4.2vw,3.15rem)] font-medium uppercase leading-[1.05] tracking-[0.04em] text-[#111111]">
              <LineReveal delay={0.05}>
                <span className="block">Что можно</span>
                <span className="block">тестировать</span>
              </LineReveal>
            </h2>
          </header>

          <div className="mx-auto w-full max-w-[1100px] px-5 md:px-8">
            <div
              className="mb-8 flex w-full flex-nowrap gap-2 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden md:mb-10"
              role="tablist"
              aria-label="Что проверяем"
            >
              {solutionTabs.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={tab.id === t.id}
                  onClick={() => {
                    setActive(t.id)
                    track('solution_tab_selected', { tab_id: t.id })
                  }}
                  className={`shrink-0 whitespace-nowrap border border-[#111111] px-4 py-2.5 font-sans text-[11px] font-medium uppercase tracking-[0.08em] transition-colors md:text-[12px] ${
                    tab.id === t.id ? 'bg-[#111111] text-[#f2f2f2]' : 'bg-transparent text-[#111111] hover:bg-[#111111]/8'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={tab.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22 }}
                role="tabpanel"
                className="grid w-full gap-2 sm:grid-cols-2 md:grid-cols-4 md:gap-2.5"
              >
                {tab.steps.map((step, i) => (
                  <article
                    key={step.title}
                    className="flex min-h-[170px] flex-col justify-between border border-[#111111] bg-[#f3f3f3] p-5 md:min-h-[210px] md:p-5"
                  >
                    <h3 className="font-sans text-[clamp(1rem,1.4vw,1.15rem)] font-medium uppercase leading-[1.15] tracking-[0.04em] text-[#111111]">
                      {i === 0 ? tab.label : step.title}
                    </h3>
                    <p className="mt-6 font-sans text-[12px] font-medium uppercase leading-[1.65] tracking-[0.06em] text-[#111111] md:text-[13px]">
                      {step.body.map((line) => (
                        <span key={line} className="block">
                          {line}
                        </span>
                      ))}
                    </p>
                  </article>
                ))}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>
      <CasesSection />
    </>
  )
}
