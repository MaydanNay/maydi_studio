import { useRef, type RefObject } from 'react'
import { SmartScanner } from './SmartScanner'
import { HeroVideoReveal } from './HeroVideoReveal'
import { FadeUp, LetterReveal, WordReveal, DotReveal } from './MotionText'
import { track } from '../lib/analytics'
import { appHref, navigate } from '../lib/nav'

type HeroProps = {
  onBookCall: () => void
  revealed?: boolean
}

export function Hero({ onBookCall, revealed = true }: HeroProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)

  return (
    <section id="hero" className="relative w-full bg-[#F3F3F3] text-white">
      <div
        ref={stageRef}
        className="relative h-svh min-h-svh w-full overflow-hidden bg-[#F3F3F3]"
      >
        <HeroVideoReveal
          revealed={revealed}
          videoRef={videoRef}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
        />

        <span
          className="pointer-events-none absolute left-5 top-6 z-20 h-2 w-2 rounded-full bg-[#F3F3F3] md:left-8 md:top-8"
          aria-hidden
        />
        <span
          className="pointer-events-none absolute right-5 top-6 z-20 h-2 w-2 rounded-full bg-[#F3F3F3] md:right-8 md:top-8"
          aria-hidden
        />

        <h1 className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex w-full items-end justify-between font-[family-name:var(--font-brand)] text-[16.5vw] font-extrabold leading-[0.72] text-[#F3F3F3]">
          <LetterReveal text="mimora" className="flex w-full items-end justify-between" delay={0.35} />
        </h1>

        <SmartScanner
          videoRef={videoRef as RefObject<HTMLVideoElement | null>}
          containerRef={stageRef as RefObject<HTMLElement | null>}
        />
      </div>

      <div className="blueprint relative -mt-px text-[#111111]">
        <div className="page-columns" aria-hidden />
        <div className="relative z-10 grid min-h-[58vh] grid-cols-1 px-6 pt-28 pb-12 md:grid-cols-4 md:px-0 md:pt-44 md:pb-14">
          <div className="flex flex-col items-center text-center md:col-span-2 md:col-start-2 md:px-10">
            <FadeUp delay={0.05}>
              <p className="mb-5 font-[family-name:var(--font-jetbrains)] text-[10px] tracking-[0.28em] text-[#6b6b6b] md:mb-6">
                Synthetic Audience Intelligence
              </p>
            </FadeUp>
            <div className="flex max-w-[34rem] flex-col gap-5 font-sans text-[#111111]">
              <p className="text-[18px] font-medium leading-[1.3] tracking-[-0.01em] sm:text-[20px] md:text-[22px]">
                <WordReveal
                  text="Тестируйте продукты, офферы, цены и идеи на AI-аудитории до запуска"
                  delay={0.1}
                  stagger={0.025}
                />
              </p>
              <p className="text-[13px] font-medium leading-[1.6] text-[#111111]/75 md:text-[14px]">
                <WordReveal
                  text="Симулируем живое поведение целевой аудитории: что поняли, что зацепило, чему не поверили и что остановит решение."
                  delay={0.28}
                  stagger={0.025}
                />
              </p>
              <p className="max-w-[28rem] self-center text-[13px] font-medium leading-[1.6] text-[#111111]/75 md:text-[14px]">
                <WordReveal
                  text="Находите слабые места в маркетинге, продукте и коммуникации до того, как за них заплатит бизнес."
                  delay={0.5}
                  stagger={0.025}
                />
              </p>
            </div>
            <FadeUp delay={0.42} y={10}>
              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row md:mt-10">
                <a
                  href={appHref('/roast#ai-roaster')}
                  onClick={(e) => {
                    e.preventDefault()
                    track('hero_cta_clicked', { placement: 'hero_sub', action: 'roast' })
                    navigate('/roast#ai-roaster')
                  }}
                  className="inline-flex items-center justify-center border border-[#111111] bg-[#111111] px-6 py-3.5 font-sans text-[12px] font-medium uppercase tracking-[0.08em] text-[#f2f2f2] transition-opacity hover:opacity-85"
                >
                  Прожарить сайт бесплатно
                </a>
                <button
                  type="button"
                  onClick={() => {
                    track('hero_cta_clicked', { placement: 'hero_sub', action: 'booking' })
                    onBookCall()
                  }}
                  className="inline-flex items-center justify-center border border-[#111111] bg-transparent px-6 py-3.5 font-sans text-[12px] font-medium uppercase tracking-[0.08em] text-[#111111] transition-colors hover:bg-[#111111] hover:text-[#f2f2f2]"
                >
                  Забронировать разбор
                </button>
              </div>
            </FadeUp>
            <FadeUp delay={0.48} y={10}>
              <DotReveal delay={0.1} className="mt-8 inline-block h-2 w-2 rounded-full bg-black md:mt-10" />
            </FadeUp>
          </div>
        </div>
      </div>
    </section>
  )
}
