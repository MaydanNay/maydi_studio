import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { solutionTabs } from '../i18n/solutionTabs.ru'
import { track } from '../lib/analytics'
import { LineReveal, staggerContainer, staggerItem, motionViewport } from './MotionText'

const hubCards = [
  {
    title: 'Загрузите материал',
    body: ['Ссылка на лендинг, оффер или креатив —', 'то, что собираетесь запускать.'],
  },
  {
    title: 'Получите разбор',
    body: ['AI-аудитория читает материал зона за зоной', 'и показывает, где теряется доверие.'],
  },
  {
    title: 'Запускайте проверенное',
    body: ['Правьте по сигналам аудитории —', 'в трафик уходит уже проверенная версия.'],
  },
]

function HowItWorksCards() {
  return (
    <section id="how-it-works" className="section-shell relative">
      <div className="page-columns" aria-hidden />

      <div className="relative z-10 w-full py-20 md:py-28">
        <header className="mx-auto mb-12 max-w-[36rem] px-5 text-center md:mb-16 md:px-8">
          <h2 className="font-sans text-[clamp(1.6rem,4.2vw,3.15rem)] font-medium uppercase leading-[1.05] tracking-[0.04em] text-[#111111]">
            <LineReveal delay={0.05}>Как это работает</LineReveal>
          </h2>
        </header>

        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={motionViewport}
          variants={staggerContainer}
          className="mx-auto grid w-full max-w-[1100px] gap-3 px-5 md:grid-cols-3 md:gap-4 md:px-8"
        >
          {hubCards.map((card, i) => (
            <motion.article
              key={card.title}
              variants={staggerItem}
              className="flex min-h-[220px] flex-col justify-between border border-[#111111] bg-[#f3f3f3] p-5 md:min-h-[260px] md:p-6"
            >
              <p className="font-[family-name:var(--font-jetbrains)] text-[10px] tracking-[0.2em] text-[#6b6b6b]">
                {String(i + 1).padStart(2, '0')}
              </p>
              <div>
                <h3 className="mb-4 font-sans text-[clamp(1rem,1.6vw,1.25rem)] font-medium uppercase leading-[1.15] tracking-[0.04em] text-[#111111]">
                  {card.title}
                </h3>
                <p className="font-sans text-[12px] font-medium uppercase leading-[1.7] tracking-[0.06em] text-[#111111] md:text-[13px]">
                  {card.body.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </p>
              </div>
            </motion.article>
          ))}
        </motion.div>

        <div className="mt-10 flex justify-center px-5 md:mt-14">
          <a
            href="https://hub.mimora.io"
            target="_blank"
            rel="noreferrer"
            className="group inline-flex items-center gap-2 border border-[#111111] bg-[#111111] px-6 py-4 font-sans text-[12px] font-medium uppercase tracking-[0.08em] text-[#f2f2f2] transition-opacity hover:opacity-80"
          >
            Перейти в хаб
            <ArrowUpRight
              className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              strokeWidth={1.5}
            />
          </a>
        </div>
      </div>
    </section>
  )
}

export function Solution() {
  const [active, setActive] = useState(solutionTabs[0].id)
  const tab = solutionTabs.find((t) => t.id === active) ?? solutionTabs[0]
  return (
    <>
      <section id="solution" className="section-shell relative">
        <div className="page-columns" aria-hidden />

        <div className="relative z-10 w-full py-20 md:py-28">
          <header className="mx-auto mb-4 max-w-[64rem] px-5 text-center md:mb-5 md:px-8">
            <h2 className="font-sans text-[clamp(1.6rem,4.2vw,3.15rem)] font-medium uppercase leading-[1.05] tracking-[0.04em] text-[#111111]">
              <LineReveal delay={0.05}>Тест до первого клика</LineReveal>
            </h2>
          </header>

          <div
            className="mx-auto mb-8 flex w-max max-w-full flex-nowrap gap-2 overflow-x-auto px-5 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden md:mb-10 md:px-8"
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
              className="page-grid w-full gap-y-3 md:gap-y-0"
            >
              {tab.steps.map((step) => (
                <article
                  key={step.title}
                  className="mx-5 flex min-h-[220px] flex-col justify-between border border-[#111111] bg-[#f3f3f3] p-5 md:mx-3 md:aspect-square md:min-h-0 md:p-6"
                >
                  <h3 className="font-sans text-[clamp(1rem,1.6vw,1.25rem)] font-medium uppercase leading-[1.15] tracking-[0.04em] text-[#111111]">
                    {step.title}
                  </h3>
                  <p className="font-sans text-[12px] font-medium uppercase leading-[1.7] tracking-[0.06em] text-[#111111] md:text-[13px]">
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
      </section>
      <HowItWorksCards />
    </>
  )
}

