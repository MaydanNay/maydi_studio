import type { ReactNode } from 'react'
import { MotionConfig } from 'framer-motion'
import artMemory from '../assets/art-memory.webp'
import { whitepaperRu as T } from '../i18n/whitepaper.ru'
import type { LeadContext } from '../lib/leads'
import { DotArt } from './DotArt'
import { A, Footer, Head, Header, LABS_URL, R } from './shared'

/** Обратные кавычки в словаре отмечают имена из кода: `ci_score`. */
function code(text: string) {
  return text.split('`').map((part, i) => (i % 2 ? <code key={i}>{part}</code> : part))
}

function Section({ head, children }: { head: { eyebrow: string; title: string; muted: string; lead?: string }; children: ReactNode }) {
  return (
    <section className="v2-section">
      <div className="v2-wrap">
        <Head eyebrow={head.eyebrow} title={head.title} muted={head.muted}>
          {head.lead ? <p className="v2-lead">{code(head.lead)}</p> : null}
        </Head>
        {children}
      </div>
    </section>
  )
}

function Table({ headers, rows, mono }: { headers: readonly string[]; rows: readonly (readonly string[])[]; mono: number }) {
  return (
    <table className="v2-ptable v2-ptable--text">
      <thead>
        <tr>
          {headers.map((h) => (
            <th key={h} scope="col">
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(([name, ...cells]) => (
          <tr key={name}>
            <th scope="row">{name}</th>
            {cells.map((cell, i) => (
              <td key={cell} data-label={headers[i + 1]}>
                {i + 1 === mono ? <code>{cell}</code> : cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function Cells({ items, four }: { items: readonly { num?: string; title: string; body: string }[]; four?: boolean }) {
  return (
    <div className={`v2-row ${four ? `v2-row--4 ${items[0].num ? 'v2-row--num' : ''}` : 'v2-row--2'}`}>
      {items.map((item, i) => (
        <R key={item.title} className="v2-cell" delay={i * 0.09}>
          {item.num ? <p className="v2-index">{item.num}</p> : null}
          <h3>{item.title}</h3>
          <p>{code(item.body)}</p>
        </R>
      ))}
    </div>
  )
}

/** /whitepaper: техническая архитектура ядра Helixa. Тексты в i18n/whitepaper.ru.ts. */
export function V2Whitepaper({ onBookCall }: { onBookCall: (ctx?: LeadContext) => void }) {
  return (
    <MotionConfig reducedMotion="user">
      <div className="v2">
        <Header />
        <main className="v2-inner" data-testid="whitepaper-page">
          <section className="v2-lhero v2-lhero--art">
            <div className="v2-wrap v2-lhero__row">
              <R className="v2-hero__text">
                <p className="v2-eyebrow">{T.hero.eyebrow}</p>
                <h1>
                  <span className="v2-h1-strong">{T.hero.title}</span> <span className="v2-h1-light">{T.hero.muted}</span>
                </h1>
                <div className="v2-hero__copy">
                  {T.hero.copy.map((text) => (
                    <p key={text}>{text}</p>
                  ))}
                </div>
              </R>
              <DotArt src={artMemory} />
            </div>
          </section>
          <Section head={T.memory}>
            <Table headers={T.memory.headers} rows={T.memory.rows} mono={1} />
          </Section>
          <Section head={T.dna}>
            <Cells items={T.dna.items} four />
          </Section>
          <Section head={T.cycle}>
            <ol className="v2-steps">
              {T.cycle.items.map((step, i) => (
                <li key={step.title}>
                  <span className="v2-steps__num" aria-hidden>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                </li>
              ))}
            </ol>
          </Section>
          <Section head={T.dynamics}>
            <Cells items={T.dynamics.items} />
          </Section>
          <Section head={T.ci}>
            <Table headers={T.ci.headers} rows={T.ci.rows} mono={2} />
          </Section>
          <Section head={T.models}>
            <Cells items={T.models.items} four />
            <div className="v2-facts">
              <h3>{code(T.models.upkeep.title)}</h3>
              <div>
                <p>{T.models.upkeep.body}</p>
              </div>
            </div>
          </Section>
          <Section head={T.api}>
            <ul className="v2-api">
              {T.api.items.map((e) => (
                <li key={e.path}>
                  <code>
                    <b>{e.method}</b> {e.path}
                  </code>
                  <p>{e.body}</p>
                </li>
              ))}
            </ul>
          </Section>
          <Section head={T.domains}>
            <Cells items={T.domains.items} four />
            <p className="v2-note v2-note--wide">{T.domains.stack}</p>
          </Section>
          <section className="v2-section">
            <div className="v2-wrap">
              <R className="v2-finale">
                <h2>{T.finale.title}</h2>
                <div className="v2-ctas">
                  <a className="v2-btn v2-btn--red" href={LABS_URL} target="_blank" rel="noreferrer">
                    {T.finale.labs}
                  </a>
                  <A className="v2-btn v2-btn--line" href="/manifesto">
                    {T.finale.manifesto}
                  </A>
                </div>
              </R>
            </div>
          </section>
        </main>
        <Footer onBookCall={() => onBookCall({ source: 'footer' })} />
      </div>
    </MotionConfig>
  )
}
