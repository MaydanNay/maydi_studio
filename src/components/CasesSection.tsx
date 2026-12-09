import { FadeUp, LineReveal, motionViewport, staggerContainer, staggerItem } from './MotionText'
import { motion } from 'framer-motion'
import { track } from '../lib/analytics'
import { appHref, navigate } from '../lib/nav'

const cases = [
  {
    num: '01',
    vertical: 'E-commerce · таргет',
    metric: '9 из 12',
    metricLabel: 'макетов отсеяли до открутки',
    detail:
      'Панель из 100 AI-покупателей: слабые креативы читались как «дорого и непонятно». В кабинет ушли 3 лидера — без бюджета на остальные 9.',
  },
  {
    num: '02',
    vertical: 'Edtech · лендинг',
    metric: '68%',
    metricLabel: 'остановились на цене без вилки',
    detail:
      'Форма «узнать стоимость» без порядка цен. После теста вилку и состав пакета вынесли на первый экран — возражение «созвон ради прайса» ушло из топа.',
  },
  {
    num: '03',
    vertical: 'B2B-услуги · оффер',
    metric: '14 дней',
    metricLabel: 'пилот вместо контракта от 3 мес.',
    detail:
      'Малый бизнес не брал длинный вход. AI-панель била в страх «заплатить и не проверить». Добавили пилот на 2 недели как первый шаг.',
  },
] as const

/** Типовые разборы с цифрами — proof перед тарифами. */
export function CasesSection() {
  return (
    <section id="cases" className="section-shell relative">
      <div className="page-columns" aria-hidden />

      <div className="relative z-10 w-full py-20 md:py-28">
        <header className="mx-auto mb-10 max-w-[44rem] px-5 text-center md:mb-12 md:px-8">
          <FadeUp delay={0.04}>
            <p className="mb-3 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.2em] text-[#6b6b6b]">
              Типовые разборы · до трафика
            </p>
          </FadeUp>
          <h2 className="font-sans text-[clamp(1.55rem,3.8vw,2.85rem)] font-medium uppercase leading-[1.06] tracking-[0.04em] text-[#111111]">
            <LineReveal delay={0.06}>Что находят до запуска</LineReveal>
          </h2>
          <FadeUp delay={0.12}>
            <p className="mx-auto mt-5 max-w-[34rem] font-sans text-[13px] leading-[1.7] text-[#111111]/80 md:text-[15px]">
              Ориентиры по сценариям, которые чаще всего гоняют на AI-панели. Не прогноз продаж —
              срез возражений до бюджета.
            </p>
          </FadeUp>
        </header>

        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={motionViewport}
          variants={staggerContainer}
          className="mx-auto grid w-full max-w-[1100px] gap-3 px-5 md:grid-cols-3 md:gap-4 md:px-8"
        >
          {cases.map((c) => (
            <motion.article
              key={c.num}
              variants={staggerItem}
              className="flex min-h-[260px] flex-col justify-between border border-[#111111] bg-[#f3f3f3] p-5 md:p-6"
            >
              <div>
                <p className="mb-4 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.18em] text-[#6b6b6b]">
                  {c.num} · {c.vertical}
                </p>
                <p className="font-[family-name:var(--font-brand)] text-[clamp(2rem,4vw,2.75rem)] leading-none tracking-[-0.03em] text-[#111111]">
                  {c.metric}
                </p>
                <p className="mt-2 font-sans text-[13px] font-medium uppercase leading-[1.35] tracking-[0.04em] text-[#111111]">
                  {c.metricLabel}
                </p>
              </div>
              <p className="mt-6 border-t border-[#d6d6d6] pt-4 font-sans text-[13px] leading-[1.6] text-[#111111]/80">
                {c.detail}
              </p>
            </motion.article>
          ))}
        </motion.div>

        <FadeUp delay={0.08}>
          <div className="mt-10 flex justify-center px-5 md:mt-12">
            <a
              href={appHref('/#pricing')}
              onClick={(e) => {
                e.preventDefault()
                track('cases_cta_clicked', { action: 'pricing' })
                navigate('/#pricing')
              }}
              className="inline-flex items-center justify-center border border-[#111111] bg-[#111111] px-6 py-4 font-sans text-[12px] font-medium uppercase tracking-[0.08em] text-[#f2f2f2] transition-opacity hover:opacity-85"
            >
              Смотреть тарифы
            </a>
          </div>
        </FadeUp>
      </div>
    </section>
  )
}
