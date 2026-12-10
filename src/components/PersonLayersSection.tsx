import { FadeUp, LineReveal, motionViewport, staggerContainer, staggerItem } from './MotionText'
import { motion } from 'framer-motion'
import { Brandify } from './Brand'

const layers = [
  {
    num: '01',
    title: 'Демография',
    body: 'Возраст, город, семья, профессия — параметры, от которых зависит восприятие оффера.',
  },
  {
    num: '02',
    title: 'Кошелёк и финансы',
    body: 'Доход, траты, долги, привычки экономить. Реакция на цену и скидку опирается на финансовый контекст человека.',
  },
  {
    num: '03',
    title: 'Психология',
    body: 'Big Five, ценности, страхи и предубеждения. Один и тот же креатив читается по-разному — как у разных людей.',
  },
  {
    num: '04',
    title: 'Память с затуханием',
    body: 'Биография за 10–15 лет: события, бренды, опыт покупок. Недавнее помнится чётко, давнее слабеет — как у людей.',
  },
  {
    num: '05',
    title: 'Окружение',
    body: 'Семья и домохозяйство, роль в сообществе, близкий круг. Что советуют люди рядом, часто важнее рекламы.',
  },
  {
    num: '06',
    title: 'Архетипы',
    body: 'Каркас личности строится на архетипах и сегментах аудитории — затем наполняется демографией, деньгами и памятью.',
  },
] as const

/** Короткий блок: из чего состоит AI-человек (не только промпт). */
export function PersonLayersSection() {
  return (
    <section id="person-layers" className="section-shell relative">
      <div className="page-columns" aria-hidden />

      <div className="relative z-10 w-full py-14 md:py-20">
        <header className="mx-auto mb-8 max-w-[48rem] px-5 text-center md:mb-10 md:px-8">
          <FadeUp delay={0.04}>
            <p className="mb-3 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.2em] text-[#6b6b6b]">
              AI-человек · слои личности
            </p>
          </FadeUp>
          <h2 className="font-sans text-[clamp(1.55rem,3.8vw,2.85rem)] font-medium uppercase leading-[1.06] tracking-[0.04em] text-[#111111]">
            <LineReveal delay={0.06}>
              <span className="block">Слои личности.</span>
              <span className="block">Демография, деньги, психология, память.</span>
            </LineReveal>
          </h2>
          <FadeUp delay={0.12}>
            <p className="mx-auto mt-5 max-w-[36rem] font-sans text-[13px] leading-[1.7] text-[#111111]/80 md:text-[15px]">
              <Brandify text="У каждого AI-человека mimora — демография, финансы, психология, память с затуханием и окружение. Ниже — из чего он собран." />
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
          {layers.map((layer) => (
            <motion.article
              key={layer.num}
              variants={staggerItem}
              className="flex flex-col border border-[#111111] bg-[#f3f3f3] p-4 md:p-5"
            >
              <div>
                <p className="mb-2 font-[family-name:var(--font-jetbrains)] text-[10px] tracking-[0.2em] text-[#6b6b6b]">
                  {layer.num}
                </p>
                <h3 className="mb-2 font-sans text-[clamp(0.9rem,1.3vw,1.05rem)] font-medium uppercase leading-[1.2] tracking-[0.04em] text-[#111111]">
                  {layer.title}
                </h3>
              </div>
              <p className="mt-3 font-sans text-[12px] leading-[1.55] text-[#111111]/80 md:text-[13px]">{layer.body}</p>
            </motion.article>
          ))}
        </motion.div>

        <FadeUp delay={0.08}>
          <p className="mx-auto mt-8 max-w-[40rem] px-5 text-center font-sans text-[13px] leading-[1.65] text-[#111111]/75 md:mt-9">
            Связи между слоями и симуляцией ведёт графовый AI-движок Helixa.{' '}
            <a
              href="#helixa"
              className="border-b border-[#111111]/40 pb-0.5 text-[#111111] transition-opacity hover:opacity-65"
            >
              Как устроен движок →
            </a>
          </p>
        </FadeUp>
      </div>
    </section>
  )
}
