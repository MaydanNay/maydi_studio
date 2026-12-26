import { Brandify } from './Brand'
import { useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { partnersRu } from '../i18n/partners.ru'
import { tpl } from '../lib/partnerPricing'
import { LineReveal, motionViewport, staggerContainer, staggerItem } from './MotionText'

export const faqs = [
  {
    q: 'Что такое mimora?',
    a: 'Пре-тест до трафика: креативы, опросы и лендинги на AI-людях. Получаешь слабые места и возражения — не прогноз продаж.',
  },
  {
    q: 'Чем отличается от ChatGPT?',
    a: 'Не один промпт. Свой движок на +150к реальных опросов и решений, плюс открытые данные: разные профили, реакция как у толпы — ближе к фокус-группе, чем к одному чату.',
  },
  {
    q: 'Для кого это?',
    a: 'Для маркетологов, фаундеров и агентств, кто платит за трафик и хочет отсеять слабое до запуска.',
  },
  {
    q: 'Насколько точны реакции AI-людей?',
    a: 'Цифры не смешиваем. Креативы: 75–83% совпадение по кликам с живым трафиком. Опросы и решения: 73–81% (по выбору действия — 74%). Лендинги: ~60% совпадение с данными веб-аналитики. Это не прогноз продаж.',
  },
  {
    q: 'Как устроена оплата?',
    a: 'В продукте — кредиты и пакеты под объём тестов. Стратегический разбор — отдельно. Реквизиты и оферта — в документах на mimora.io.',
  },
  {
    q: partnersRu.home.faqQ,
    a: tpl(partnersRu.home.faqA),
  },
  {
    q: 'Это замена живым A/B и респондентам?',
    a: 'Нет. Отсекает откровенно слабое до закупки трафика. Победителей всё равно стоит проверить вживую — особенно цены и «купили бы».',
  },
  {
    q: 'Что если после теста реклама всё равно не сработает?',
    a: 'Пре-тест убирает очевидные дыры до запуска. Дальше — живые метрики; при смене гипотезы — новый прогон.',
  },
  {
    q: 'Откуда берутся AI-люди?',
    a: 'У каждого — город, возраст, профессия, доход и история. Группы по Казахстану и не только. Выбираешь готовую или описываешь аудиторию словами.',
  },
  {
    q: 'Что можно проверить?',
    a: 'Креативы, тексты объявлений и офферов, опросы, ссылки на лендинги. Видео пока в разработке.',
  },
  {
    q: 'Бесплатная прожарка тратит кредиты?',
    a: 'Нет. Прожарка на сайте бесплатная и без регистрации.',
  },
]

export function Faq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0)
  const sectionRef = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['end 55%', 'end 15%'],
  })
  const fadeOut = useTransform(scrollYProgress, [0, 1], [1, 0])

  return (
    <section ref={sectionRef} id="faq" className="section-shell relative">
      <div className="page-columns" aria-hidden />

      <motion.div style={{ opacity: fadeOut }} className="page-grid relative z-10 py-20 md:py-28">
        <h2 className="mb-10 px-5 font-sans text-[clamp(1.6rem,4.2vw,3.15rem)] font-medium uppercase leading-[1.05] tracking-[0.04em] text-[#111111] md:col-span-2 md:mb-0 md:px-8">
          <LineReveal delay={0.05}>Вопросы?</LineReveal>
        </h2>

        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={motionViewport}
          variants={staggerContainer}
          className="px-5 md:col-span-2 md:px-6 md:pr-8"
        >
          {faqs.map((item, i) => {
            const isOpen = openIndex === i
            return (
              <motion.div key={item.q} variants={staggerItem}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : i)}
                  className="flex w-full items-start justify-between gap-5 py-5 text-left md:py-6"
                >
                  <span className="font-sans text-[13px] font-medium uppercase leading-[1.45] tracking-[0.04em] text-[#111111] md:text-[15px]">
                    <Brandify text={item.q} />
                  </span>
                  <span
                    className="mt-0.5 shrink-0 font-[family-name:var(--font-jetbrains)] text-[12px] text-[#6b6b6b] transition-transform duration-300"
                    style={{ transform: isOpen ? 'rotate(45deg)' : 'none' }}
                    aria-hidden
                  >
                    +
                  </span>
                </button>

                <div
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                    isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="max-w-[42ch] pb-5 font-sans text-[13px] font-medium leading-[1.85] tracking-[0.02em] text-[#111111]/70 md:pb-6 md:text-[14px]">
                      {item.a}
                    </p>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </motion.div>

      </motion.div>
    </section>
  )
}
