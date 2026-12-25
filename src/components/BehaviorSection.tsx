import { ArrowUpRight } from 'lucide-react'
import { Brandify } from './Brand'
import { FadeUp, LineReveal, motionViewport, staggerContainer, staggerItem } from './MotionText'
import { motion } from 'framer-motion'
import { track } from '../lib/analytics'

export const cards = [
  {
    num: '01',
    title: 'Агенты видят друг друга',
    body: 'В реальной ленте один лайк меняет мнение десяти. Наши агенты тоже видят, кто что написал — и реагируют как толпа.',
  },
  {
    num: '02',
    title: 'Решения с учётом кошелька',
    body: 'Если на покупку не хватает денег, есть кредит или рассрочка — AI-человек это учтёт: отложит покупку или поищет вариант дешевле.',
  },
  {
    num: '03',
    title: 'Решения с учётом семьи и друзей',
    body: 'Перед покупкой AI-человек может посоветоваться с женой, семьёй или друзьями — как в жизни, когда решение принимают не в одиночку.',
  },
] as const

/** Секция «Один AI даёт мнение. mimora — поведение.» на главной. */
export function BehaviorSection() {
  return (
    <section id="behavior" className="section-shell relative">

      <div className="relative z-10 w-full py-14 md:py-20">
        <header className="mx-auto mb-8 max-w-[54rem] px-5 text-center md:mb-10 md:px-8">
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
          <FadeUp delay={0.12}>
            <p className="mx-auto mt-5 max-w-[40rem] font-sans text-[13px] leading-[1.7] text-[#111111]/80 md:text-[15px]">
              У каждого агента — своя биография. Благодаря этому реакции, мнения и решения на то,
              что вы им показываете, разные.
            </p>
          </FadeUp>
        </header>

        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={motionViewport}
          variants={staggerContainer}
          className="grid w-full grid-cols-1 gap-y-2 md:grid-cols-3 md:gap-y-3"
        >
          {cards.map((card) => (
            <motion.article
              key={card.num}
              variants={staggerItem}
              className="mx-5 flex min-h-[210px] flex-col justify-between border border-[#111111] bg-[#f3f3f3] p-4 md:mx-1.5 md:p-5"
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
