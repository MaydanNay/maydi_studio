import { FadeUp, LineReveal, DotReveal } from './MotionText'

const headline =
  'font-sans text-[clamp(1.7rem,6.2vw,5rem)] font-medium uppercase leading-[0.98] tracking-[0.04em] text-[#111111]'

const subhead =
  'font-sans text-[10px] font-medium uppercase leading-[1.32] tracking-[0.05em] text-[#111111] sm:text-[11px] md:text-[12px] md:leading-[1.34]'

export function Problem() {
  return (
    <section id="problem" className="section-shell relative">
      <div className="page-columns" aria-hidden />

      <div className="relative z-10 flex min-h-[70vh] flex-col items-center justify-center py-24 md:py-32">
        <FadeUp delay={0} y={12}>
          <span className="relative mb-10 inline-block h-3 w-3 md:mb-14" aria-hidden>
            <span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-[#c8c8c8]" />
            <span className="absolute left-0 top-1/2 h-px w-full -translate-y-1/2 bg-[#c8c8c8]" />
          </span>
        </FadeUp>

        <h2 className="w-full overflow-visible px-5 md:px-8">
          <div className="flex flex-col gap-1 md:hidden">
            <LineReveal delay={0.05} className="font-sans text-[clamp(1.75rem,8.4vw,2.75rem)] font-medium uppercase leading-[1.02] tracking-[0.03em] text-[#111111]">
              Классический запуск
            </LineReveal>
            <LineReveal delay={0.14} className="font-sans text-[clamp(1.75rem,8.4vw,2.75rem)] font-medium uppercase leading-[1.02] tracking-[0.03em] text-[#111111]">
              сжигает бюджет
            </LineReveal>
            <LineReveal delay={0.22} className="font-sans text-[clamp(1.75rem,8.4vw,2.75rem)] font-medium uppercase leading-[1.02] tracking-[0.03em] text-[#111111]">
              до первой заявки
            </LineReveal>
            <FadeUp
              delay={0.3}
              y={10}
              className="mt-6 flex flex-col gap-2 text-left font-sans text-[14px] font-medium leading-[1.5] tracking-[0.01em] text-[#111111]/85"
            >
              <span>Решения принимаются вслепую.</span>
              <span>Проверка на рынке — недели.</span>
              <span>Реакция людей — постфактум.</span>
            </FadeUp>
          </div>

          <div className="problem-copy-grid hidden overflow-visible md:grid md:grid-cols-[minmax(0,1fr)_minmax(11.5rem,17rem)_minmax(0,1fr)] md:grid-rows-[auto_auto_auto] md:gap-x-8 md:gap-y-0">
            <LineReveal delay={0.05} className={`${headline} col-start-1 row-start-1`}>
              Классический
            </LineReveal>
            <LineReveal delay={0.12} from="right" className={`${headline} col-start-3 row-start-1 text-right`}>
              запуск
            </LineReveal>

            <LineReveal
              delay={0.18}
              className={`${headline} col-start-1 row-start-2 self-start -mt-1 md:-mt-1.5`}
            >
              сжигает
            </LineReveal>
            <LineReveal
              delay={0.24}
              from="right"
              className={`${headline} col-start-3 row-start-2 self-start -mt-1 text-right md:-mt-1.5`}
            >
              бюджет
            </LineReveal>

            <LineReveal delay={0.3} className={`${headline} col-start-1 row-start-3 self-end -mt-1 md:-mt-1.5`}>
              <span className="whitespace-nowrap">до первой</span>
            </LineReveal>
            <LineReveal
              delay={0.34}
              from="right"
              className={`${headline} col-start-3 row-start-3 self-end -mt-1 text-right md:-mt-1.5`}
            >
              заявки
            </LineReveal>

            <FadeUp
              delay={0.38}
              y={10}
              className={`problem-subhead ${subhead} col-start-2 row-start-2 row-span-2 flex w-full max-w-none flex-col gap-1 self-end -translate-y-2 translate-x-8 pl-3 text-left md:-translate-y-2.5 md:translate-x-10 md:gap-1.5 md:pl-4`}
            >
              <span className="-ml-5 block md:-ml-8">
                <span className="block">Решения принимаются вслепую.</span>
              </span>
              <span className="block translate-x-4 md:translate-x-6">
                Проверка на рынке — недели.
              </span>
              <span className="block translate-x-4 md:translate-x-6">
                Реакция людей — постфактум.
              </span>
            </FadeUp>
          </div>
        </h2>

        <DotReveal
          delay={0.45}
          className="mt-16 inline-block h-2 w-2 rounded-full bg-black md:mt-20"
        />
      </div>
    </section>
  )
}
