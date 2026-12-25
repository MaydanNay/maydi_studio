import { FadeUp, LineReveal } from './MotionText'
import { track } from '../lib/analytics'
import { appHref, navigate } from '../lib/nav'
import type { LeadContext } from '../lib/leads'

export const included = [
  {
    num: '01',
    title: 'Доля с подписок',
    body: 'Рекуррентный процент с каждого приведённого клиента. Для агентств — отдельные условия.',
  },
  {
    num: '02',
    title: 'Аргумент для клиентов',
    body: 'Проверка офферов, креативов и лендингов до запуска рекламы — меньше слитого бюджета.',
  },
  {
    num: '03',
    title: 'Быстрый старт',
    body: 'Созвон на 15 минут, партнёрская ссылка, презентации и помощь с первыми прогонами.',
  },
] as const

/** Блок для партнёров: агентства и маркетологи приводят клиентов и получают долю. */
export function EntryOfferSection({
  onBookCall,
}: {
  onBookCall?: (ctx?: LeadContext) => void
}) {
  return (
    <section id="partner-offer" className="section-shell relative">
      <div className="page-columns" aria-hidden />

      <div className="relative z-10 mx-auto w-full max-w-[1100px] px-5 py-12 md:px-8 md:py-16">
        <div className="border border-[#111111] bg-[#f3f3f3] p-5 md:p-8">
          <header className="mx-auto mb-8 max-w-[40rem] text-center md:mb-10">
            <FadeUp delay={0.04}>
              <p className="mb-3 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.2em] text-[#6b6b6b]">
                Партнёрам · агентствам и маркетологам
              </p>
            </FadeUp>
            <h2 className="font-sans text-[clamp(1.45rem,3.4vw,2.4rem)] font-medium uppercase leading-[1.08] tracking-[0.04em] text-[#111111]">
              <LineReveal delay={0.06}>
                Станьте партнёром <span className="normal-case">mimora</span>
              </LineReveal>
            </h2>
            <FadeUp delay={0.1}>
              <p className="mt-4 font-sans text-[13px] leading-[1.7] text-[#111111]/80 md:text-[14px]">
                Мы развиваемся через партнёров: агентства и специалисты приводят клиентов и получают
                долю с их подписок. Клиенты могут тестировать сами в Labs, а с партнёрами работаем
                напрямую.
              </p>
            </FadeUp>
          </header>

          <div className="grid gap-3 md:grid-cols-3 md:gap-4">
            {included.map((item) => {
              const accent = item.num === '01'
              return (
                <article
                  key={item.num}
                  className={
                    accent
                      ? 'flex flex-col border border-[#d9411f] bg-[#d9411f]/[0.08] p-4 md:p-5'
                      : 'flex flex-col border border-[#111111] bg-[#f2f2f2] p-4 md:p-5'
                  }
                >
                  <p
                    className={
                      accent
                        ? 'mb-3 font-[family-name:var(--font-jetbrains)] text-[10px] tracking-[0.2em] text-[#d9411f]'
                        : 'mb-3 font-[family-name:var(--font-jetbrains)] text-[10px] tracking-[0.2em] text-[#6b6b6b]'
                    }
                  >
                    {item.num}
                  </p>
                  <h3 className="mb-2 font-sans text-[13px] font-medium uppercase tracking-[0.04em] text-[#111111]">
                    {item.title}
                  </h3>
                  <p className="font-sans text-[13px] leading-[1.55] text-[#111111]/85">{item.body}</p>
                </article>
              )
            })}
          </div>

          <FadeUp delay={0.08}>
            <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
              <a
                href={appHref('/partners')}
                onClick={(e) => {
                  e.preventDefault()
                  track('entry_offer_cta_clicked', { action: 'partner_terms' })
                  navigate('/partners')
                }}
                className="inline-flex items-center justify-center border border-[#111111] bg-transparent px-6 py-4 font-sans text-[12px] font-medium uppercase tracking-[0.08em] text-[#111111] transition-colors hover:bg-[#111111] hover:text-[#f2f2f2]"
              >
                Условия партнёрства
              </a>
              <button
                type="button"
                onClick={() => {
                  track('entry_offer_cta_clicked', { action: 'partner_booking' })
                  onBookCall?.({ source: 'partner' })
                }}
                className="inline-flex items-center justify-center border border-[#111111] bg-[#111111] px-6 py-4 font-sans text-[12px] font-medium uppercase tracking-[0.08em] text-[#f2f2f2] transition-opacity hover:opacity-85"
              >
                Обсудить партнёрство
              </button>
            </div>
            <p className="mt-6 text-center font-sans text-[12px] leading-[1.6] text-[#111111]/70">
              Вы клиент и нужен разбор своего оффера?{' '}
              <button
                type="button"
                onClick={() => {
                  track('entry_offer_cta_clicked', { action: 'client_review' })
                  onBookCall?.({ source: 'booking' })
                }}
                className="border-b border-[#111111]/40 pb-0.5 text-[#111111] transition-opacity hover:opacity-65"
              >
                Запишитесь на 15 минут
              </button>
            </p>
          </FadeUp>
        </div>
      </div>
    </section>
  )
}
