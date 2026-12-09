import { FadeUp, LineReveal, motionViewport, staggerContainer, staggerItem } from './MotionText'
import { motion } from 'framer-motion'
import { Brandify } from './Brand'

const layers = [
  {
    num: '01',
    title: 'Демография',
    body: 'Возраст, город, семья, профессия — не ярлыки в промпте, а параметры, от которых зависит восприятие оффера.',
  },
  {
    num: '02',
    title: 'Кошелёк и финансы',
    body: 'Доход, траты, долги, привычки экономить. Реакция на цену и скидку опирается на финансовый контекст, а не на «скажи что дорого».',
  },
  {
    num: '03',
    title: 'Психология',
    body: 'Big Five, ценности, страхи и предубеждения. Один и тот же креатив читается по-разному — как у разных людей.',
  },
  {
    num: '04',
    title: 'Память 10–15 лет',
    body: 'Биография с событиями, брендами и опытом покупок. Агент отвечает из своей истории, а не из пустого контекста чата.',
  },
  {
    num: '05',
    title: 'Цепочка памяти',
    body: 'Недавнее помнит чётко, год назад — хуже, дальше — ещё слабее. Как у людей: свежие впечатления сильнее старых.',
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

      <div className="relative z-10 w-full py-20 md:py-28">
        <header className="mx-auto mb-10 max-w-[48rem] px-5 text-center md:mb-12 md:px-8">
          <FadeUp delay={0.04}>
            <p className="mb-3 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.2em] text-[#6b6b6b]">
              AI-человек · не промпт
            </p>
          </FadeUp>
          <h2 className="font-sans text-[clamp(1.55rem,3.8vw,2.85rem)] font-medium uppercase leading-[1.06] tracking-[0.04em] text-[#111111]">
            <LineReveal delay={0.06}>
              <span className="block">Не роль в чате.</span>
              <span className="block">Слои личности.</span>
            </LineReveal>
          </h2>
          <FadeUp delay={0.12}>
            <p className="mx-auto mt-5 max-w-[36rem] font-sans text-[13px] leading-[1.7] text-[#111111]/80 md:text-[15px]">
              <Brandify text="У каждого AI-человека mimora — демография, финансы, психология и память с затуханием. Ниже — из чего он собран." />
            </p>
          </FadeUp>
        </header>

        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={motionViewport}
          variants={staggerContainer}
          className="page-grid w-full gap-y-3 md:gap-y-4"
        >
          {layers.map((layer) => (
            <motion.article
              key={layer.num}
              variants={staggerItem}
              className="mx-5 flex min-h-[200px] flex-col justify-between border border-[#111111] bg-[#f3f3f3] p-5 md:mx-3 md:min-h-[220px] md:p-6"
            >
              <div>
                <p className="mb-3 font-[family-name:var(--font-jetbrains)] text-[10px] tracking-[0.2em] text-[#6b6b6b]">
                  {layer.num}
                </p>
                <h3 className="mb-3 font-sans text-[clamp(0.95rem,1.4vw,1.1rem)] font-medium uppercase leading-[1.2] tracking-[0.04em] text-[#111111]">
                  {layer.title}
                </h3>
              </div>
              <p className="font-sans text-[13px] leading-[1.6] text-[#111111]/80">{layer.body}</p>
            </motion.article>
          ))}
        </motion.div>

        <FadeUp delay={0.08}>
          <p className="mx-auto mt-10 max-w-[40rem] px-5 text-center font-sans text-[13px] leading-[1.65] text-[#111111]/75 md:mt-12">
            Связи между слоями и симуляцией ведёт графовый AI-движок Helixa — не обёртка над ChatGPT.{' '}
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
