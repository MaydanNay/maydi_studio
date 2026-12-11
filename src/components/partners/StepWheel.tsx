import { useRef, useState } from 'react'
import { useMotionValueEvent, useScroll } from 'framer-motion'
import { SceneCrossfade, type PartnerScene } from './PartnerBackground'

/*
 * Залипающий блок «как барабан будильника в iPhone»: секция замирает на экране, а шаги прокручиваются по кругу.
 * Активный шаг по центру и ярче, соседние уходят вверх/вниз и гаснут. Слева живой фон с платформы — у каждого
 * шага свой, со сменой через проявление — с крупным номером и описанием активного шага. Прокрутка страницы двигает барабан, анимаций по таймеру нет.
 */

type Step = { t: string; d: string }

const ITEM_H = 64

/** Свой фон с платформы на каждый шаг: Сирень, Лагуна, Персик, Северное сияние, Рассвет. */
const STEP_SCENES: PartnerScene[] = ['sunset', 'ember', 'aurora', 'glowNorth', 'glowDawn']

export function StepWheel({ steps, render }: { steps: readonly Step[]; render: (s: string) => string }) {
  const ref = useRef<HTMLDivElement | null>(null)
  const [pos, setPos] = useState(0)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    setPos(Math.min(steps.length - 1, Math.max(0, v * (steps.length - 1))))
  })
  const active = Math.round(pos)
  const step = steps[active]

  return (
    <div ref={ref} className="relative" style={{ height: `${steps.length * 70 + 40}vh` }}>
      <div className="sticky top-0 flex h-[100svh] items-center">
        <div className="mx-auto grid w-full max-w-[1280px] items-center gap-6 md:grid-cols-[1.1fr_1fr] md:gap-12">
          <div className="p-panel p-panel--scene relative flex h-[38svh] flex-col justify-end overflow-hidden p-6 md:h-[62svh] md:p-10">
            <SceneCrossfade scene={STEP_SCENES[active % STEP_SCENES.length]} />
            <span className="p-num absolute right-6 top-4 text-[5rem] leading-none text-white/90 md:right-10 md:top-6 md:text-[9rem]" aria-hidden>
              {String(active + 1).padStart(2, '0')}
            </span>
            <p key={active} className="p-fade-in max-w-[34ch] text-[15px] leading-relaxed text-white/85 md:text-[17px]" aria-live="polite">
              {render(step.d)}
            </p>
          </div>

          <div className="p-wheel relative h-[30svh] md:h-[62svh]" aria-hidden>
            <div className="p-wheel__track">
              {steps.map((s, i) => {
                const d = i - pos
                const ad = Math.abs(d)
                return (
                  <div
                    key={s.t}
                    className="p-wheel__item"
                    style={{
                      // Цилиндр барабана: дальше от центра — ниже ростом и мельче, без 3D-поворота (он искажает буквы).
                      transform: `translateY(${d * ITEM_H}px) scale(${1 - Math.min(ad, 3) * 0.07}) scaleY(${1 - Math.min(ad, 3) * 0.14})`,
                      opacity: Math.max(0, 1 - ad * 0.38),
                    }}
                  >
                    <span className="p-wheel__num">{String(i + 1).padStart(2, '0')}</span>
                    <span className={ad < 0.5 ? 'text-[var(--text-1)]' : 'text-[var(--text-3)]'}>{s.t}</span>
                  </div>
                )
              })}
            </div>
          </div>
          {/* Для скринридеров — обычный список шагов. */}
          <ol className="sr-only">
            {steps.map((s, i) => (
              <li key={s.t}>
                {i + 1}. {s.t}: {render(s.d)}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  )
}
