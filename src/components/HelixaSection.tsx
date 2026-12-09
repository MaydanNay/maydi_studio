import { FadeUp, LineReveal } from './MotionText'
import { track } from '../lib/analytics'
import { appHref, navigate } from '../lib/nav'

const tags = [
  '13-stage DNA',
  'Графовый движок',
  'GraphRAG-память',
  'Multi-hop связи',
  'Gatekeeper',
  'Brand DNA',
  'Не обёртка ChatGPT',
] as const

/** Секция «Не ChatGPT. Helixa.» — AI-движок над BehaviorSection. */
export function HelixaSection() {
  return (
    <section id="helixa" className="section-shell relative">
      <div className="page-columns" aria-hidden />

      <div className="relative z-10 mx-auto flex max-w-[58rem] flex-col items-center px-5 py-20 text-center md:px-8 md:py-28">
        <FadeUp delay={0.04}>
          <p className="mb-6 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.26em] text-[#6b6b6b]">
            [ AI-движок ]
          </p>
        </FadeUp>

        <h2 className="mb-6 font-sans text-[clamp(1.6rem,4.2vw,3.15rem)] font-medium leading-[1.05] tracking-[0.02em] text-[#111111]">
          <LineReveal delay={0.06}>
            <span className="block">Не ChatGPT.</span>
            <span className="block">Helixa.</span>
          </LineReveal>
        </h2>

        <FadeUp delay={0.12}>
          <p className="mx-auto max-w-[42rem] font-sans text-[13px] font-normal leading-[1.7] text-[#111111]/80 md:text-[15px]">
            Helixa — графовый AI-движок симуляции. Личность собирается 13-ступенчатым DNA-пайплайном
            (биография, финансы, Big Five, архетипы, социальный контекст). Данные ходят по графу
            связей — GraphRAG и multi-hop: агент достаёт нужную память и контекст, а не «угадывает»
            из одного промпта. В симуляции видят реакции других и могут промолчать, если стимул
            неинтересен — Gatekeeper. Не обёртка над ChatGPT.
          </p>
        </FadeUp>

        <FadeUp delay={0.18}>
          <div className="mt-8 flex flex-wrap justify-center gap-2">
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
            Маркетинг · E-commerce · HR · Product · Email &amp; CRM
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
            whitepaper →
          </a>
        </FadeUp>
      </div>
    </section>
  )
}
