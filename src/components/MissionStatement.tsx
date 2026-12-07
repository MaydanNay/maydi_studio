import { FadeUp } from './MotionText'
import { Brandify } from './Brand'

/** Компактный бренд-стейтмент между «Вопросы?» и подвалом. */
export function MissionStatement() {
  return (
    <section className="section-shell relative">
      <div className="page-columns" aria-hidden />

      <div className="relative z-10 mx-auto flex max-w-[44rem] flex-col items-center px-5 py-10 text-center md:px-8 md:py-14">
        <FadeUp delay={0.05} y={8}>
          <p className="mb-2.5 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.26em] text-[#6b6b6b]">
            <Brandify text="mimora · mission" />
          </p>
          <p className="font-[family-name:var(--font-brand)] text-[16px] font-medium leading-[1.35] tracking-[-0.01em] text-[#111111]/85 md:text-[20px]">
            Мы делаем будущее прогнозируемым
          </p>
        </FadeUp>
      </div>
    </section>
  )
}
