import { FadeUp, LineReveal, motionViewport, staggerContainer, staggerItem } from './MotionText'
import { motion } from 'framer-motion'
import { VALIDATION_DISCLAIMER, VALIDATION_METRICS } from '../data/validationMetrics'
import { appHref, navigate } from '../lib/nav'

/** Три раздельные метрики валидации — без смешивания в одну цифру. */
export function CasesSection() {
  return (
    <section id="validation" className="section-shell relative">
      <div className="page-columns" aria-hidden />

      <div className="relative z-10 w-full py-14 md:py-20">
        <header className="mx-auto mb-8 max-w-[56rem] px-5 text-center md:mb-10 md:px-8">
          <FadeUp delay={0.04}>
            <p className="mb-3 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.2em] text-[#6b6b6b]">
              Почему это работает
            </p>
          </FadeUp>
          <h2 className="font-sans text-[clamp(1.55rem,3.8vw,2.85rem)] font-medium uppercase leading-[1.06] tracking-[0.04em] text-[#111111]">
            <LineReveal delay={0.06}>Сверили с живым трафиком</LineReveal>
          </h2>
          <FadeUp delay={0.12}>
            <p className="mx-auto mt-5 max-w-[50rem] font-sans text-[13px] leading-[1.7] text-[#111111]/80 md:text-[15px]">
              Не теория и не «магическая» цифра. Прогнали реальные креативы, опросы и сайты — и
              сравнили с тем, что было в рекламе и метрике. Три формата — три отдельные проверки.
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
          {VALIDATION_METRICS.map((m) => (
            <motion.article
              key={m.kicker}
              variants={staggerItem}
              className="flex min-h-[260px] flex-col justify-between border border-[#111111] bg-[#f3f3f3] p-5 md:p-6"
            >
              <div>
                <p className="mb-4 flex flex-wrap items-center gap-2 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.18em] text-[#6b6b6b]">
                  <span>{m.kicker}</span>
                  {m.beta ? (
                    <span className="border border-[#111111]/25 px-2 py-0.5 text-[9px] tracking-[0.14em] text-[#111111]">
                      бета
                    </span>
                  ) : null}
                </p>
                <p className="font-[family-name:var(--font-brand)] text-[clamp(2rem,4vw,2.75rem)] leading-none tracking-[-0.03em] text-[#111111]">
                  {m.stat}
                </p>
                <p className="mt-2 font-sans text-[13px] font-medium leading-[1.35] text-[#111111]">
                  {m.note}
                </p>
              </div>
              <p className="mt-6 border-t border-[#d6d6d6] pt-4 font-sans text-[13px] leading-[1.6] text-[#111111]/80">
                {m.body}
              </p>
            </motion.article>
          ))}
        </motion.div>

        <FadeUp delay={0.2}>
          <p className="mx-auto mt-8 max-w-[40rem] px-5 text-center font-sans text-[13px] leading-[1.7] text-[#111111] md:mt-10 md:px-8 md:text-[14px]">
            {VALIDATION_DISCLAIMER}
          </p>
          <div className="mt-5 flex justify-center">
            <a
              href={appHref('/why-it-works')}
              onClick={(e) => {
                e.preventDefault()
                navigate('/why-it-works')
              }}
              className="inline-flex items-center font-[family-name:var(--font-jetbrains)] text-[12px] uppercase tracking-[0.12em] text-[#111111] underline underline-offset-4 transition-opacity hover:opacity-60"
            >
              Подробнее о проверке →
            </a>
          </div>
        </FadeUp>
      </div>
    </section>
  )
}
