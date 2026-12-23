import { whyItWorksRu as T } from '../i18n/whyItWorks.ru'

/** Страница «Почему это работает» (/why-it-works). Текст строго дословно из источника. */
export function WhyItWorksPage() {
  return (
    <section className="section-shell relative min-h-[70vh]" data-testid="why-it-works-page">
      <div className="page-columns" aria-hidden />

      <div className="relative z-10 mx-auto w-full max-w-[1200px] px-5 pt-28 pb-20 md:px-8 md:pt-40 md:pb-28">
        <header className="mx-auto mb-12 max-w-[56rem] text-center md:mb-16">
          <p className="mb-4 font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-[0.2em] text-[#6b6b6b]">
            {T.eyebrow}
          </p>
          <h1 className="font-sans text-[clamp(1.75rem,4.6vw,3.5rem)] font-medium uppercase leading-[1.06] tracking-[0.04em] text-[#111111]">
            Мы сверили<br />с живым трафиком
          </h1>
          <p className="mx-auto mt-6 max-w-[50rem] font-sans text-[14px] leading-[1.75] text-[#111111]/80 md:text-[16px]">
            {T.lead}
          </p>
        </header>

        <div className="mx-auto grid w-full max-w-[1100px] gap-4 md:grid-cols-3 md:gap-5">
          {T.cards.map((card) => (
            <article
              key={card.kicker}
              className="flex min-h-[260px] flex-col justify-between border border-[#111111] bg-[#f3f3f3] p-6 md:p-7"
            >
              <div>
                <p className="mb-4 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.18em] text-[#6b6b6b]">
                  {card.kicker}
                </p>
                <p className="font-[family-name:var(--font-brand)] text-[clamp(2.25rem,4.2vw,3rem)] leading-none tracking-[-0.03em] text-[#111111]">
                  {card.stat}
                </p>
                <p className="mt-3 font-sans text-[14px] font-medium leading-[1.4] text-[#111111]">
                  {card.note}
                </p>
              </div>
              <p className="mt-6 border-t border-[#d6d6d6] pt-4 font-sans text-[13px] leading-[1.65] text-[#111111]/80 md:text-[14px]">
                {card.body}
              </p>
            </article>
          ))}
        </div>

        <div className="mx-auto mt-10 max-w-[1100px] border border-[#111111]/25 bg-[#f7f7f6] px-6 py-6 text-center md:mt-12 md:px-10 md:py-8">
          <p className="mx-auto max-w-[62rem] font-sans text-[14px] leading-[1.75] text-[#111111] md:text-[15px]">
            {T.honest}
          </p>
        </div>
      </div>
    </section>
  )
}
