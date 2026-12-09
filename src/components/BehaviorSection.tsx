import { ArrowUpRight } from 'lucide-react'
import { Brandify } from './Brand'
import { LineReveal, motionViewport, staggerContainer, staggerItem } from './MotionText'
import { motion } from 'framer-motion'
import { track } from '../lib/analytics'

const cards = [
  {
    num: '01',
    title: 'У каждого агента — своя биография',
    body: 'Не одинаковые AI-клоны. Демография, кошелёк, психология и память с затуханием — у каждого свои. Поэтому реакции на креатив разные: как у разных людей, а не у одного промпта.',
  },
  {
    num: '02',
    title: 'Агенты видят друг друга',
    body: 'В реальной ленте один лайк меняет мнение десяти. Наши агенты тоже видят, кто что написал — и реагируют как толпа, а не как изолированные респонденты.',
  },
  {
    num: '03',
    title: 'К тесту допускаются только релевантные',
    body: 'Алгоритм отсеивает тех, кому твой оффер изначально неинтересен. Так же, как соцсети не показывают рекламу всем подряд. Ты получаешь оценку от тех, кто действительно мог бы купить.',
  },
  {
    num: '04',
    title: 'Каждый тест знает твой бренд',
    body: 'Brand DNA хранит ЦА, тон и контекст оффера — не психологию агентов. Настроил один раз — каждая симуляция и подбор аудитории стартуют с профиля бренда, а не с пустого промпта.',
  },
] as const

/** Секция «Один AI даёт мнение. mimora — поведение.» на главной. */
export function BehaviorSection() {
  return (
    <section id="behavior" className="section-shell relative">
      <div className="page-columns" aria-hidden />

      <div className="relative z-10 w-full py-20 md:py-28">
        <header className="mx-auto mb-10 max-w-[54rem] px-5 text-center md:mb-14 md:px-8">
          <p className="mb-3 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.2em] text-[#6b6b6b]">
            Механика симуляции
          </p>
          <h2 className="font-sans text-[clamp(1.6rem,4vw,3rem)] font-medium uppercase leading-[1.06] tracking-[0.04em] text-[#111111]">
            <LineReveal delay={0.05}>
              <span className="block">Один AI даёт мнение.</span>
              <span className="block">
                <Brandify text="mimora — поведение." />
              </span>
            </LineReveal>
          </h2>
        </header>

        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={motionViewport}
          variants={staggerContainer}
          className="page-grid w-full gap-y-3 md:gap-y-4"
        >
          {cards.map((card) => (
            <motion.article
              key={card.num}
              variants={staggerItem}
              className="mx-5 flex min-h-[250px] flex-col justify-between border border-[#111111] bg-[#f3f3f3] p-5 md:mx-3 md:p-6"
            >
              <div>
                <p className="mb-4 font-[family-name:var(--font-jetbrains)] text-[10px] tracking-[0.2em] text-[#6b6b6b]">
                  {card.num}
                </p>
                <h3 className="mb-4 font-sans text-[clamp(0.95rem,1.4vw,1.15rem)] font-medium uppercase leading-[1.2] tracking-[0.04em] text-[#111111]">
                  {card.title}
                </h3>
              </div>
              <p className="font-sans text-[13px] leading-[1.6] text-[#111111]/80">{card.body}</p>
            </motion.article>
          ))}
        </motion.div>

        <div className="mt-10 flex justify-center px-5 md:mt-14">
          <a
            href="https://b2c.mimora.io/brands/"
            target="_blank"
            rel="noreferrer"
            onClick={() => track('behavior_cta_clicked', { target: 'brand_dna' })}
            className="group inline-flex items-center gap-2 border border-[#111111] bg-[#111111] px-6 py-4 font-sans text-[12px] font-medium uppercase tracking-[0.08em] text-[#f2f2f2] transition-opacity hover:opacity-85"
          >
            Workspace и Brand DNA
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
