import { useState } from 'react'
import { Brandify } from '../components/Brand'
import { VALIDATION_DISCLAIMER, VALIDATION_METRICS } from '../data/validationMetrics'
import { A, Head, R } from './shared'

// Объём проверки на главной короче, чем в общих данных: одна строка под процентом.
const checked: Record<string, { stat: string; note: string }> = {
  'Реклама и креативы': { stat: '+1 000', note: 'реальных бизнес-креативов' },
  'Опросы и решения': { stat: '+150к', note: 'реальных опросов и решений' },
  'Лендинги и сайты': { stat: '+50', note: 'реальных сайтов' },
}

/** «Совпадение по кликам 75–83%.» → крупная цифра и подпись; тексты общие с другими страницами. */
function matchOf(body: string) {
  const value = body.match(/~?\d+(?:–\d+)?%/)?.[0] ?? ''
  return { value, label: body.replace(value, '').replace(/\s*\.$/, '').trim() }
}

/** Три процента совпадения с объёмом проверки. */
export function ValidationRow() {
  return (
    <div className="v2-row v2-row--3">
      {VALIDATION_METRICS.map((m, i) => (
        <R key={m.kicker} className="v2-cell" delay={i * 0.09}>
          <p className="v2-eyebrow is-plain">
            {m.kicker}
            {m.beta ? <em> бета</em> : null}
          </p>
          <p className="v2-stat">{matchOf(m.body).value}</p>
          <p className="v2-cell__note">{matchOf(m.body).label}</p>
          <p className="v2-cell__foot">
            <b>{checked[m.kicker].stat}</b> {checked[m.kicker].note}
          </p>
        </R>
      ))}
    </div>
  )
}

export function Validation() {
  return (
    <section id="validation" className="v2-section">
      <div className="v2-wrap">
        <Head
          eyebrow="Не теория и не «магическая» цифра."
          title="Мы сверили"
          muted={'с\u00a0живым трафиком'}
          lead="Прогнали реальные креативы, опросы и сайты — и сравнили с тем, что было в рекламе и веб-аналитике."
        />
        <ValidationRow />
        <R className="v2-after">
          <p>
            <Brandify text={VALIDATION_DISCLAIMER} />
          </p>
          <A href="/why-it-works" className="v2-link">
            Подробнее о проверке →
          </A>
        </R>
      </div>
    </section>
  )
}

export function FaqSection({ id = 'faq', title, items, first, open = 0 }: { id?: string; title: string; items: readonly { q: string; a: string }[]; first?: number; open?: number }) {
  const [all, setAll] = useState(false)
  const [openIndex, setOpenIndex] = useState<number | null>(open)
  return (
    <section id={id} className="v2-section">
      <div className="v2-wrap">
        <Head title={title} />
        <div className="v2-faq">
          {items.map((item, i) => {
            const isOpen = openIndex === i
            return (
              <div key={item.q} className={`v2-faq__item ${isOpen ? 'is-open' : ''}`} hidden={!all && first !== undefined && i >= first}>
                <button type="button" aria-expanded={isOpen} onClick={() => setOpenIndex(isOpen ? null : i)}>
                  <span>
                    <Brandify text={item.q} />
                  </span>
                  <i aria-hidden>+</i>
                </button>
                <div className="v2-faq__body">
                  <div>
                    <p>{item.a}</p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
        {first !== undefined && !all && items.length > first ? (
          <button type="button" className="v2-link v2-faq__all" onClick={() => setAll(true)}>
            Показать все вопросы
          </button>
        ) : null}
      </div>
    </section>
  )
}
