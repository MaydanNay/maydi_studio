import { useEffect, useRef, useState } from 'react'
import { motion, useScroll, useTransform, useInView } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { HeroAgentVision } from './HeroAgentVision'
import { SiteLinkText } from './SiteLink'
import { LineReveal, WordReveal, staggerContainer, staggerItem, motionEase, motionViewport } from './MotionText'

const steps = [
  {
    title: 'Материал',
    body: ['Ссылка, оффер или креатив —', 'то, что собираетесь запускать.'],
  },
  {
    title: 'AI-аудитория',
    body: ['100+ AI-респондентов под вашу ЦА —', 'score ≥ 0.75 до трафика.'],
  },
  {
    title: 'Возражения',
    body: ['Что смутило, чему не поверили —', 'карта дыр до рекламы.'],
  },
  {
    title: 'Версия для трафика',
    body: [
      'Правки по сигналам аудитории.',
      'В рекламу — уже проверенный вариант.',
    ],
  },
]

function PreviewPin() {
  const trackRef = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLDivElement>(null)
  const [fromScale, setFromScale] = useState(0.44)
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  })
  // Анимация окна- не трогаем
  const scale = useTransform(scrollYProgress, [0, 0.68, 0.86], [fromScale, 1, 1])
  // Текст «Как это работает»: плавно проваливается вниз и исчезает
  const textOpacity = useTransform(scrollYProgress, [0, 0.14], [1, 0])
  const textY = useTransform(scrollYProgress, [0, 0.14], [0, 80])

  // Caption: поднимается и исчезает за окном
  const captionFontSize = useTransform(
    scrollYProgress,
    [0, 0.24],
    ['clamp(0.75rem,1.15vw,0.875rem)', 'clamp(0.625rem,0.85vw,0.75rem)'],
  )
  // Поднимается вверх пока уменьшается, потом стоит на месте
  const captionY = useTransform(scrollYProgress, [0, 0.24, 0.42], [0, -60, -60])
  // Исчезает позже- когда окно уже почти на весь экран
  const captionOpacity = useTransform(scrollYProgress, [0.28, 0.42], [1, 0])

  // Entrance-анимация: срабатывает когда блок входит во viewport
  const isInView = useInView(trackRef, { once: true, margin: '-10% 0px' })

  useEffect(() => {
    const sync = () => setFromScale(window.innerWidth < 768 ? 0.7 : 0.42)
    sync()
    window.addEventListener('resize', sync)
    return () => window.removeEventListener('resize', sync)
  }, [])

  return (
    <div ref={trackRef} id="how-it-works" className="relative h-[280vh]">
      <div className="sticky top-0 z-10 flex h-dvh w-full flex-col px-3 pb-3 pt-16 md:px-6 md:pb-5">
        <div className="page-columns" aria-hidden />

        {/* «Как это работает»- исчезает быстро при скролле */}
        <motion.div
          ref={labelRef}
          style={{ opacity: textOpacity, y: textY }}
          className="absolute left-0 right-0 top-[4rem] z-[5] flex w-full justify-center px-5"
        >
          <motion.a
            href="https://mimora.io"
            target="_blank"
            rel="noreferrer"
            initial={{ opacity: 0, y: -22, skewX: 3, filter: 'blur(8px)' }}
            animate={isInView ? { opacity: 1, y: 0, skewX: 0, filter: 'blur(0px)' } : { opacity: 0, y: -22, skewX: 3, filter: 'blur(8px)' }}
            transition={{ duration: 0.78, ease: motionEase, delay: 0.1 }}
            className="site-link site-link--hit group flex items-center gap-3 font-sans text-[clamp(1.6rem,4.2vw,3.15rem)] font-medium uppercase leading-[1.05] tracking-[0.16em] text-[#111111]"
          >
            <SiteLinkText alwaysWide label="Как это работает" />
            <ArrowUpRight
              className="h-6 w-6 md:h-10 md:w-10 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
              strokeWidth={1.5}
            />
          </motion.a>
        </motion.div>

        <motion.div
          style={{ opacity: captionOpacity, y: captionY }}
          className="absolute inset-x-0 top-[8.5rem] z-[6] w-full px-5 md:px-8"
        >
          <motion.p
            initial={{ opacity: 0, y: -10, skewY: 1.5, filter: 'blur(6px)' }}
            animate={isInView ? { opacity: 1, y: 0, skewY: 0, filter: 'blur(0px)' } : { opacity: 0, y: -10, skewY: 1.5, filter: 'blur(6px)' }}
            transition={{ duration: 0.72, ease: motionEase, delay: 0.22 }}
            style={{ fontSize: captionFontSize }}
            className="mx-auto w-full text-center font-[family-name:var(--font-jetbrains)] font-normal uppercase leading-[1.5] tracking-[0.14em] text-[#6b6b6b] md:w-1/2"
          >
            <span className="block">Это реальный разбор нашего сайта mimora.io.</span>
            <span className="block">Так AI видит любой лендинг,</span>
            <span className="block">включая наш.</span>
          </motion.p>
        </motion.div>

        <motion.div
          style={{ scale }}
          className="relative z-10 min-h-0 w-full flex-1 origin-center will-change-transform"
        >
          <HeroAgentVision />
        </motion.div>
      </div>
    </div>
  )
}

export function Solution() {
  return (
    <>
      <section id="solution" className="section-shell relative">
        <div className="page-columns" aria-hidden />

        <div className="relative z-10 w-full py-20 md:py-28">
          <header className="mx-auto mb-12 max-w-[36rem] px-5 text-center md:mb-16 md:px-8">
            <h2 className="font-sans text-[clamp(1.6rem,4.2vw,3.15rem)] font-medium uppercase leading-[1.05] tracking-[0.04em] text-[#111111]">
              <LineReveal delay={0.05}>Тест до первого клика</LineReveal>
            </h2>
            <p className="mx-auto mt-5 max-w-[28rem] font-sans text-[13px] font-medium uppercase leading-[1.85] tracking-[0.06em] text-[#111111] md:text-[15px]">
              <WordReveal
                text="mimora читает материал как ЛПР — зона за зоной. В трафик уходит версия, которую аудитория уже «увидела»."
                delay={0.15}
                stagger={0.035}
              />
            </p>
          </header>

          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={motionViewport}
            variants={staggerContainer}
            className="page-grid w-full gap-y-3 md:gap-y-0"
          >
            {steps.map((step) => (
              <motion.article
                key={step.title}
                variants={staggerItem}
                className="mx-5 flex min-h-[220px] flex-col justify-between border border-[#111111] bg-[#f3f3f3] p-5 md:mx-3 md:aspect-square md:min-h-0 md:p-6"
              >
                <h3 className="font-sans text-[clamp(1rem,1.6vw,1.25rem)] font-medium uppercase leading-[1.15] tracking-[0.04em] text-[#111111]">
                  {step.title}
                </h3>
                <p className="font-sans text-[12px] font-medium uppercase leading-[1.7] tracking-[0.06em] text-[#111111] md:text-[13px]">
                  {step.body.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </p>
              </motion.article>
            ))}
          </motion.div>
        </div>
      </section>
      <PreviewPin />
    </>
  )
}

