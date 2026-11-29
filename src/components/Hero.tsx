import { useRef, type RefObject } from 'react'
import { SmartScanner } from './SmartScanner'
import { HeroVideoReveal } from './HeroVideoReveal'
import { FadeUp, LetterReveal, WordReveal, DotReveal } from './MotionText'

type HeroProps = {
  onBookCall: () => void
  revealed?: boolean
}

export function Hero({ onBookCall: _onBookCall, revealed = true }: HeroProps) {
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
              <p className="mb-10 font-[family-name:var(--font-jetbrains)] text-[10px] tracking-[0.28em] text-[#6b6b6b] md:mb-14">
                mimora
              </p>
            </FadeUp>
            <div className="flex max-w-[30rem] flex-col gap-6 font-sans text-[10px] font-medium uppercase leading-[1.5] tracking-[0.06em] text-[#111111] md:max-w-[32rem] md:gap-7 md:text-[12px] md:leading-[1.55]">
              <p>
                <WordReveal
                  text="mimora — платформа synthetic audience intelligence. Тестируйте оффер и креатив на AI-аудитории до первого ₸ на рекламу."
                  delay={0.1}
                  stagger={0.025}
                />
              </p>
              <p>
                <WordReveal
                  text="Симулируем реакцию ЛПР: что поняли, чему не поверили, что остановит покупку — до Meta и живого трафика."
                  delay={0.28}
                  stagger={0.025}
                />
              </p>
              <p className="max-w-[22rem] self-center md:max-w-[24rem]">
                <WordReveal
                  text="Для маркетологов, фаундеров и команд, которые запускают догадки дороже, чем проверку."
                  delay={0.5}
                  stagger={0.025}
                />
              </p>
            </div>
            <FadeUp delay={0.45} y={10}>
              <DotReveal delay={0.1} className="mt-8 inline-block h-2 w-2 rounded-full bg-black md:mt-10" />
            </FadeUp>
          </div>
        </div>
      </div>
    </section>
  )
}
