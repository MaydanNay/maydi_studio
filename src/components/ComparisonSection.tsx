import { LineReveal } from './MotionText'
import { Brandify } from './Brand'

/**
 * Сравнение подходов (mimora vs фокус-группа vs A/B-тест) перед блоком тарифов.
 * costRow: формулировки новой главной, на /v1 остаются прежние.
 */
export function ComparisonSection({ costRow = false }: { costRow?: boolean }) {
  return (
    <section id="comparison" className="section-shell relative">
      <div className="page-columns" aria-hidden />

      <div className="relative z-10 mx-auto w-full max-w-[1200px] px-5 py-16 md:px-8 md:py-24">
        <header className="mx-auto mb-8 max-w-[44rem] text-center md:mb-10">
          <p className="mb-3 font-[family-name:var(--font-jetbrains)] text-[10px] uppercase tracking-[0.2em] text-[#6b6b6b]">
            Сравнение · до покупки трафика
          </p>
          <h2 className="font-sans text-[clamp(1.5rem,3.6vw,2.6rem)] font-medium uppercase leading-[1.08] tracking-[0.04em] text-[#111111]">
            <LineReveal delay={0.05}>Сначала пре-тест. Потом трафик.</LineReveal>
          </h2>
        </header>

        <div className="overflow-x-auto border border-[#111111] bg-[#f3f3f3]">
          <table className="w-full min-w-[600px] border-collapse text-left font-sans text-[12px] md:text-[13px]">
            <thead>
              <tr className="border-b border-[#111111] bg-[#111111] text-[#f2f2f2]">
                <th className="px-4 py-3 font-medium uppercase tracking-[0.06em]">Критерий</th>
                <th className="border-x border-[#dc2418] bg-[#dc2418] px-4 py-3 font-medium uppercase tracking-[0.06em] text-white">
                  <Brandify text={costRow ? 'mimora' : 'mimora (AI-аудитория)'} />
                </th>
                <th className="px-4 py-3 font-medium uppercase tracking-[0.06em]">Фокус-группа / кастдев</th>
                <th className="px-4 py-3 font-medium uppercase tracking-[0.06em]">{costRow ? 'Обычный запуск рекламы' : 'A/B-тест в рекламе'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#d6d6d6] text-[#111111]">
              <tr>
                <td className="px-4 py-3 font-medium">Скорость проверки</td>
                <td className="border-x border-[#dc2418]/25 bg-[#dc2418]/[0.07] px-4 py-3 font-medium text-[#111111]">
                  Несколько минут
                </td>
                <td className="px-4 py-3 text-[#111111]/75">1–3 недели</td>
                <td className="px-4 py-3 text-[#111111]/75">От 5–14 дней набора трафика</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium">Гипотез за цикл</td>
                <td className="border-x border-[#dc2418]/25 bg-[#dc2418]/[0.07] px-4 py-3 font-medium text-[#111111]">
                  200–300 креативов
                </td>
                <td className="px-4 py-3 text-[#111111]/75">3–5 концепций</td>
                <td className="px-4 py-3 text-[#111111]/75">{costRow ? '20–30 креативов в месяц' : '20–30 крео в месяц'}</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium">{costRow ? 'Во что обходится' : 'Риск слива бюджета'}</td>
                <td className="border-x border-[#dc2418]/25 bg-[#dc2418]/[0.07] px-4 py-3 font-medium text-[#111111]">
                  {costRow ? 'Без рекламного бюджета: тест до трафика' : 'Минимальный (тест до трафика)'}
                </td>
                <td className="px-4 py-3 text-[#111111]/75">Высокие затраты на рекрутинг</td>
                <td className="px-4 py-3 text-[#111111]/75">Платишь за каждый клик в тесте</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium">Когда применять</td>
                <td className="border-x border-[#dc2418]/25 bg-[#dc2418]/[0.07] px-4 py-3 font-medium text-[#111111]">
                  До запуска рекламы, отсев слабых офферов
                </td>
                <td className="px-4 py-3 text-[#111111]/75">Глубокий поиск смыслов и цены</td>
                <td className="px-4 py-3 text-[#111111]/75">Финальная оптимизация конверсии</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}
