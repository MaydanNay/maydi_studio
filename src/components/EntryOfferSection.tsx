import { FadeUp, LineReveal } from './MotionText'
import { track } from '../lib/analytics'
import type { LeadContext } from '../lib/leads'

const included = [
  {
    num: '01',
    title: 'Разбор материала',
    body: 'Оффер, креатив, лендинг или цена — где ломается понимание и доверие.',
  },
  {
    num: '02',
    title: 'Формат теста в mimora',
    body: 'Какую аудиторию и метод взять: реакция, A/B, кастдев или панель.',
  },
  {
    num: '03',
    title: 'Следующий шаг',
    body: 'Первый прогон в Labs или тариф под объём — без лишнего созвона «просто познакомиться».',
  },
] as const

/** Именованный entry offer: стратегический разбор — перед тарифами. */
export function EntryOfferSection({
  onBookCall,
}: {
  onBookCall?: (ctx?: LeadContext) => void
}) {
  return (
    <section id="strategic-review" className="section-shell relative">
      <div className="page-columns" aria-hidden />

      <div className="relative z-10 mx-auto w-full max-w-[1100px] px-5 py-16 md:px-8 md:py-20">
        <div className="border border-[#111111] bg-[#f3f3f3] p-5 md:p-8">
          <header className="mx-auto mb-8 max-w-[40rem] text-center md:mb-10">
            <FadeUp delay={0.04}>
              <p className="mb-3 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.2em] text-[#6b6b6b]">
                Entry offer · 15 минут
              </p>
            </FadeUp>
            <h2 className="font-sans text-[clamp(1.45rem,3.4vw,2.4rem)] font-medium uppercase leading-[1.08] tracking-[0.04em] text-[#111111]">
              <LineReveal delay={0.06}>Стратегический разбор</LineReveal>
            </h2>
            <FadeUp delay={0.1}>
              <p className="mt-4 font-sans text-[13px] leading-[1.7] text-[#111111]/80 md:text-[14px]">
                Короткий созвон до рекламы: что проверить первым и как запустить тест в mimora.
                Без обещания конверсии — с конкретным планом прогона.
              </p>
            </FadeUp>
          </header>

          <div className="grid gap-3 md:grid-cols-3 md:gap-4">
            {included.map((item) => (
              <article
                key={item.num}
                className="flex flex-col border border-[#111111] bg-[#f2f2f2] p-4 md:p-5"
              >
                <p className="mb-3 font-[family-name:var(--font-jetbrains)] text-[10px] tracking-[0.2em] text-[#6b6b6b]">
                  {item.num}
                </p>
                <h3 className="mb-2 font-sans text-[13px] font-medium uppercase tracking-[0.04em] text-[#111111]">
                  {item.title}
                </h3>
                <p className="font-sans text-[13px] leading-[1.55] text-[#111111]/80">{item.body}</p>
              </article>
            ))}
          </div>

          <FadeUp delay={0.08}>
            <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
              <button
                type="button"
                onClick={() => {
                  track('entry_offer_cta_clicked', { action: 'booking' })
                  onBookCall?.({ source: 'booking' })
                }}
                className="inline-flex items-center justify-center border border-[#111111] bg-[#111111] px-6 py-4 font-sans text-[12px] font-medium uppercase tracking-[0.08em] text-[#f2f2f2] transition-opacity hover:opacity-85"
              >
                Забронировать разбор
              </button>
              <a
                href="https://labs.mimora.io"
                target="_blank"
                rel="noreferrer"
                onClick={() => track('entry_offer_cta_clicked', { action: 'labs' })}
                className="inline-flex items-center justify-center border border-[#111111] bg-transparent px-6 py-4 font-sans text-[12px] font-medium uppercase tracking-[0.08em] text-[#111111] transition-colors hover:bg-[#111111] hover:text-[#f2f2f2]"
              >
                Сначала открыть Labs
              </a>
            </div>
          </FadeUp>
        </div>
      </div>
    </section>
  )
}
