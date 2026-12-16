import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import { Brandify } from './Brand'

/** Компактный бренд-стейтмент между «Вопросы?» и подвалом с плавным увеличением при скролле. */
export function MissionStatement() {
  const ref = useRef<HTMLElement | null>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'center center'],
  })
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: 0.4 })
  const scale = useTransform(smooth, [0, 1], [0.92, 1.08])
  const opacity = useTransform(smooth, [0, 0.7, 1], [0.55, 0.95, 1])
  const y = useTransform(smooth, [0, 1], [14, 0])

  return (
    <section ref={ref} className="section-shell relative overflow-x-clip">
      <div className="page-columns" aria-hidden />

      <div className="relative z-10 mx-auto flex max-w-[44rem] flex-col items-center px-5 py-12 text-center md:px-8 md:py-16">
        <motion.div
          style={reduce ? undefined : { scale, opacity, y }}
          className="origin-center will-change-transform"
        >
          <p className="mb-2.5 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.26em] text-[#6b6b6b]">
            <Brandify text="mimora · mission" />
          </p>
          <p className="font-[family-name:var(--font-brand)] text-[16px] font-medium leading-[1.35] tracking-[-0.01em] text-[#111111]/90 md:text-[20px]">
            Мы делаем будущее прогнозируемым
          </p>
        </motion.div>
      </div>
    </section>
  )
}
