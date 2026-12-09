import { Brandify } from './Brand'
import { useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { partnersRu } from '../i18n/partners.ru'
import { tpl } from '../lib/partnerPricing'
import { LineReveal, motionViewport, staggerContainer, staggerItem } from './MotionText'

const faqs = [
  {
    q: 'Что такое mimora?',
    a: 'Платформа synthetic audience intelligence от ТОО «Mimora». Прогоняете оффер, креатив или лендинг через AI-аудиторию и видите реакцию до рекламы.',
  },
  {
    q: 'Для кого это?',
    a: 'Для маркетологов, фаундеров, product- и growth-команд — всем, кто платит за трафик и хочет проверить сообщение до запуска.',
  },
  {
    q: 'Почему доверять AI-респондентам?',
    a: 'Каждый профиль настроен под вашу нишу, чек и роль покупателя. Вы получаете конкретную карту возражений и слабых мест в оффере, а не абстрактную оценку.',
  },
  {
    q: 'Как устроена оплата?',
    a: 'В продукте — кредиты и пакеты под объём тестов. Стратегический разбор — отдельно, по договорённости. Реквизиты и оферта — в документах на mimora.io.',
  },
  {
    q: partnersRu.home.faqQ,
    a: tpl(partnersRu.home.faqA),
  },
  {
    q: 'Это замена реальным респондентам?',
    a: 'Нет. Это быстрый ориентир до дорогих интервью и A/B. Сильные сигналы проверяйте на живых людях — особенно цены и «купили бы».',
  },
  {
    q: 'Что если после теста реклама всё равно не сработает?',
    a: 'AI-тест убирает очевидные дыры в оффере до запуска трафика. Дальше кампания оптимизируется по живым метрикам, а при смене гипотезы делается новый прогон в mimora.',
  },
  {
    q: 'Как понять, что результатам можно верить?',
    a: 'Mimora не обещает, что угадает клики. Она показывает, что людям непонятно, чему они не верят и что их останавливает, с ответами каждого AI-человека дословно. Читайте ответы сами и решайте, согласны ли вы. Самые важные решения, особенно про цену, проверяйте на живых людях.',
  },
  {
    q: 'Откуда берутся AI-люди и почему они похожи на мою аудиторию?',
    a: 'У каждого AI-человека есть город, возраст, профессия, доход, привычки и личная история за 10–15 лет жизни. Группы собраны по Казахстану: от таргетологов Алматы до владельцев магазинов на Kaspi. Вы выбираете готовую группу или описываете свою аудиторию словами, и Mimora подбирает людей под неё.',
  },
  {
    q: 'Что можно проверить: картинку, текст, видео?',
    a: 'Картинки (баннеры и макеты), тексты объявлений и офферов, ссылки на сайты и лендинги. Видео-креативы пока в разработке.',
  },
  {
    q: 'Бесплатная прожарка тратит кредиты?',
    a: 'Нет. Прожарка на сайте бесплатная и без регистрации.',
  },
]

const PREVIEW_COUNT = 3

export function Faq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0)
  const [expanded, setExpanded] = useState(false)
  const visible = expanded ? faqs : faqs.slice(0, PREVIEW_COUNT)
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
          {visible.map((item, i) => {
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
          {faqs.length > PREVIEW_COUNT && (
            <div className="mt-6 flex justify-start">
              <button
                type="button"
                aria-expanded={expanded}
                onClick={() => setExpanded((v) => !v)}
                className="border border-[#111111] bg-transparent px-5 py-2.5 font-sans text-[12px] font-medium uppercase tracking-[0.08em] text-[#111111] transition-colors hover:bg-[#111111] hover:text-[#f2f2f2]"
              >
                {expanded ? 'Свернуть' : 'Развернуть'}
              </button>
            </div>
          )}
        </motion.div>

      </motion.div>
    </section>
  )
}
