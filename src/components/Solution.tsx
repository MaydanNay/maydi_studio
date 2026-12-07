import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { solutionTabs } from '../i18n/solutionTabs.ru'
import { track } from '../lib/analytics'
import { appHref, navigate } from '../lib/nav'
import { LineReveal, staggerContainer, staggerItem, motionViewport } from './MotionText'

const caseExamples = [
  {
    tag: 'Лендинг · B2B',
    title: 'Форма заявки до цены',
    input: 'Первый экран сервиса с кнопкой «Узнать стоимость» без тарифов.',
    finding: 'AI-покупатели не понимали порядок цен и закрывали форму: «Не хочу созвон ради прайса».',
    fix: 'Вынесли вилку цен и состав базового пакета прямо под оффер.',
  },
  {
    tag: 'Креативы · Таргет',
    title: '6 баннеров до открутки',
    input: '6 рекламных макетов с разными заголовками и визуалами под одну ЦА.',
    finding: '4 баннера воспринимались как «сложно и дорого»; 2 с конкретным сроком и выгодой собрали доверие.',
    fix: 'В рекламный кабинет ушли только 2 лидирующих макета вместо всех 6.',
  },
  {
    tag: 'Прайс · Услуги',
    title: 'Подписка vs пилот',
    input: 'Оффер агентства с минимальным контрактом от 3 месяцев.',
    finding: 'Малый бизнес боялся долгого входа без проверки качества на небольшой задаче.',
    fix: 'Добавили тестовый пилот на 2 недели как первый шаг перед подпиской.',
  },
]

function HowItWorksCards() {
  return (
    <section id="how-it-works" className="section-shell relative">
      <div className="page-columns" aria-hidden />

      <div className="relative z-10 w-full py-20 md:py-28">
        <header className="mx-auto mb-12 max-w-[40rem] px-5 text-center md:mb-16 md:px-8">
          <p className="mb-3 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.2em] text-[#6b6b6b]">
            Демо-сценарии · До запуска трафика
          </p>
          <h2 className="font-sans text-[clamp(1.6rem,4.2vw,3.15rem)] font-medium uppercase leading-[1.05] tracking-[0.04em] text-[#111111]">
            <LineReveal delay={0.05}>Примеры разборов</LineReveal>
          </h2>
        </header>

        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={motionViewport}
          variants={staggerContainer}
          className="mx-auto grid w-full max-w-[1100px] gap-3 px-5 md:grid-cols-3 md:gap-4 md:px-8"
        >
          {caseExamples.map((card, i) => (
            <motion.article
              key={card.title}
              variants={staggerItem}
              className="flex min-h-[280px] flex-col justify-between border border-[#111111] bg-[#f3f3f3] p-5 md:p-6"
            >
              <div>
                <p className="mb-4 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.18em] text-[#6b6b6b]">
                  {String(i + 1).padStart(2, '0')} · {card.tag}
                </p>
                <h3 className="mb-4 font-sans text-[clamp(1rem,1.5vw,1.2rem)] font-medium uppercase leading-[1.15] tracking-[0.04em] text-[#111111]">
                  {card.title}
                </h3>
              </div>
              <dl className="space-y-3 font-sans text-[12px] leading-[1.55] text-[#111111] md:text-[13px]">
                <div className="border-t border-[#d6d6d6] pt-2.5">
                  <dt className="font-[family-name:var(--font-jetbrains)] text-[9px] uppercase tracking-[0.14em] text-[#6b6b6b]">
                    Материал
                  </dt>
                  <dd className="mt-1 text-[#111111]/85">{card.input}</dd>
                </div>
                <div className="border-t border-[#d6d6d6] pt-2.5">
                  <dt className="font-[family-name:var(--font-jetbrains)] text-[9px] uppercase tracking-[0.14em] text-[#6b6b6b]">
                    Что нашли AI-люди
                  </dt>
                  <dd className="mt-1 text-[#111111]/85">{card.finding}</dd>
                </div>
                <div className="border-t border-[#d6d6d6] pt-2.5">
                  <dt className="font-[family-name:var(--font-jetbrains)] text-[9px] uppercase tracking-[0.14em] text-[#6b6b6b]">
                    Правка
                  </dt>
                  <dd className="mt-1 font-medium text-[#111111]">{card.fix}</dd>
                </div>
              </dl>
            </motion.article>
          ))}
        </motion.div>

        <div className="mt-10 flex flex-col items-center justify-center gap-3 px-5 sm:flex-row md:mt-14">
          <a
            href={appHref('/roast#ai-roaster')}
            onClick={(e) => {
              e.preventDefault()
              track('examples_cta_clicked', { action: 'roast' })
              navigate('/roast#ai-roaster')
            }}
            className="inline-flex items-center justify-center border border-[#111111] bg-[#111111] px-6 py-4 font-sans text-[12px] font-medium uppercase tracking-[0.08em] text-[#f2f2f2] transition-opacity hover:opacity-85"
          >
            Проверить свой сайт
          </a>
          <span
            aria-disabled="true"
            className="inline-flex cursor-not-allowed select-none items-center gap-2.5 border border-[#111111]/40 bg-transparent px-6 py-4 font-sans text-[12px] font-medium uppercase tracking-[0.08em] text-[#111111]/60"
          >
            В хаб примеров
            <span className="border border-[#111111]/40 px-1.5 py-0.5 font-[family-name:var(--font-jetbrains)] text-[9px] tracking-[0.14em] text-[#111111]/70">
              soon
            </span>
          </span>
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
          <header className="mx-auto mb-8 max-w-[64rem] px-5 text-center md:mb-10 md:px-8">
            <h2 className="font-sans text-[clamp(1.6rem,4.2vw,3.15rem)] font-medium uppercase leading-[1.05] tracking-[0.04em] text-[#111111]">
              <LineReveal delay={0.05}>
                <span className="block">Любой тест</span>
                <span className="block">до первого клика</span>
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
      <HowItWorksCards />
    </>
  )
}
