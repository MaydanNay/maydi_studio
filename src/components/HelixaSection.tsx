import { FadeUp, LineReveal } from './MotionText'
import { track } from '../lib/analytics'
import { appHref, navigate } from '../lib/nav'

export const tags = [
  '+100к опросов',
  '+50к решений',
  'Открытые данные',
  'Свой движок',
  'Не обёртка ChatGPT',
] as const

/** Как устроено — свой движок, без зауми на первом плане. */
export function HelixaSection() {
  return (
    <section id="helixa" className="section-shell relative">
      <div className="page-columns" aria-hidden />

      <div className="relative z-10 mx-auto flex max-w-[58rem] flex-col items-center px-5 py-14 text-center md:px-8 md:py-20">
        <FadeUp delay={0.04}>
          <p className="mb-4 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.26em] text-[#6b6b6b]">
            [ Как устроено Helixa ]
          </p>
        </FadeUp>

        <h2 className="mb-5 font-sans text-[clamp(1.5rem,3.8vw,2.85rem)] font-medium leading-[1.05] tracking-[0.02em] text-[#111111]">
          <LineReveal delay={0.06}>
            <span className="block">Не промпт в ChatGPT.</span>
            <span className="block">Свой движок.</span>
          </LineReveal>
        </h2>

        <FadeUp delay={0.12}>
          <p className="mx-auto max-w-[42rem] font-sans text-[13px] font-normal leading-[1.7] text-[#111111]/80 md:text-[15px]">
            Собран на базе +150к реальных опросов, решений и открытых данных. У AI-людей разные
            профили и разные реакции — уникальные личности для фокус-групп, а не обычные AI-запросы.
          </p>
        </FadeUp>

        <FadeUp delay={0.18}>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {tags.map((tag) => (
              <span
                key={tag}
                className="border border-[#111111]/20 bg-[#f3f3f3] px-3 py-1.5 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.12em] text-[#111111]/85"
              >
                {tag}
              </span>
            ))}
          </div>
        </FadeUp>

        <FadeUp delay={0.22}>
          <p className="mt-6 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.18em] text-[#6b6b6b]">
            Пре-тест для рекламы · опросов · лендингов — до закупки трафика
          </p>
        </FadeUp>

        <FadeUp delay={0.26}>
          <a
            href={appHref('/whitepaper')}
            onClick={(e) => {
              e.preventDefault()
              track('helixa_whitepaper_clicked')
              navigate('/whitepaper')
            }}
            className="mt-6 inline-block border-b border-[#111111] pb-1 font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-[0.16em] text-[#111111] transition-opacity hover:opacity-65"
          >
            подробнее про движок →
          </a>
        </FadeUp>
      </div>
    </section>
  )
}
