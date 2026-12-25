import type { ReactNode } from 'react'
import { MotionConfig } from 'framer-motion'
import maestro from '../assets/payments/maestro.svg'
import mastercard from '../assets/payments/mastercard.svg'
import visa from '../assets/payments/visa.svg'
import { LEGAL_PAGES, isLegalPath, type LegalPath } from '../legal/pages'
import paymentText from '../legal/payment.md?raw'
import privacyText from '../legal/privacy.md?raw'
import { requisites } from '../legal/requisites'
import termsText from '../legal/terms.md?raw'
import type { LeadContext } from '../lib/leads'
import { A, Footer, Header } from './shared'

const TEXTS: Record<LegalPath, string> = { '/terms': termsText, '/payment': paymentText, '/privacy': privacyText }

/** Ссылки [текст](адрес) и **жирный** внутри строки. */
function inline(text: string): ReactNode[] {
  return text.split(/(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*)/).map((part, i) => {
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
    if (link) {
      const [, label, href] = link
      if (href.startsWith('/')) return <A key={i} href={href}>{label}</A>
      const external = href.startsWith('http')
      return (
        <a key={i} href={href} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}>
          {label}
        </a>
      )
    }
    if (part.startsWith('**')) return <b key={i}>{part.slice(2, -2)}</b>
    return part
  })
}

function Cards() {
  return (
    <ul className="v2-paycards">
      {[
        ['Visa', visa],
        ['Mastercard', mastercard],
        ['Maestro', maestro],
      ].map(([name, src]) => (
        <li key={name}>
          <img src={src} alt={name} width="56" height="56" />
        </li>
      ))}
      <li>
        <a href="https://epayment.kz" target="_blank" rel="noreferrer">
          Epay, Halyk Bank <span aria-hidden>↗</span>
        </a>
      </li>
    </ul>
  )
}

function Requisites() {
  return (
    <dl className="v2-req">
      {requisites
        .filter((r) => r.value)
        .map((r) => (
          <div key={r.label}>
            <dt>{r.label}</dt>
            <dd>{r.href ? <a href={r.href}>{r.value}</a> : r.value}</dd>
          </div>
        ))}
    </dl>
  )
}

type Heading = { id: string; text: string }

/** Небольшой разбор .md: заголовки, списки, таблица, шаблон письма и вставки {{…}}. */
function parse(source: string) {
  const lines = source.trim().split('\n')
  const blocks: ReactNode[] = []
  const toc: Heading[] = []
  let i = 0
  const take = (test: RegExp) => {
    const rows: string[] = []
    while (i < lines.length && test.test(lines[i])) rows.push(lines[i++].replace(test, ''))
    return rows
  }
  while (i < lines.length) {
    const line = lines[i]
    const key = i
    const heading = line.match(/^(#{2,3}) (.+?)(?: \{(\w+)\})?$/)
    if (heading) {
      const [, level, text, id] = heading
      if (level === '##') {
        const anchor = id ?? `section-${toc.length + 1}`
        toc.push({ id: anchor, text })
        blocks.push(<h2 key={key} id={anchor}>{text}</h2>)
      } else blocks.push(<h3 key={key} id={id}>{text}</h3>)
      i += 1
    } else if (line.startsWith('- ')) {
      blocks.push(<ul key={key}>{take(/^- /).map((t) => <li key={t}>{inline(t)}</li>)}</ul>)
    } else if (line.startsWith('1. ')) {
      blocks.push(<ol key={key}>{take(/^1\. /).map((t) => <li key={t}>{inline(t)}</li>)}</ol>)
    } else if (line.startsWith('| ')) {
      const [head, ...rows] = take(/^\| /).map((t) => t.split(' | '))
      blocks.push(
        <table key={key}>
          <thead>
            <tr>{head.map((c) => <th key={c}>{c}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row[0]}>{row.map((c) => <td key={c}>{c}</td>)}</tr>
            ))}
          </tbody>
        </table>,
      )
    } else if (line.startsWith('```')) {
      const end = lines.indexOf('```', i + 1)
      blocks.push(<pre key={key}>{lines.slice(i + 1, end).join('\n')}</pre>)
      i = end + 1
    } else {
      if (line === '{{cards}}') blocks.push(<Cards key={key} />)
      else if (line === '{{requisites}}') blocks.push(<Requisites key={key} />)
      else if (line.startsWith('{{status}} ')) blocks.push(<p key={key} className="v2-legal__status">{line.slice(11)}</p>)
      else if (line) blocks.push(<p key={key}>{inline(line)}</p>)
      i += 1
    }
  }
  return { blocks, toc }
}

/** Оферта, оплата и политика на mimora.io. Требования банка: один домен, цены в тенге, реквизиты. */
export function LegalPage({ path, onBookCall }: { path: string; onBookCall: (ctx?: LeadContext) => void }) {
  const current: LegalPath = isLegalPath(path) ? path : '/terms'
  const page = LEGAL_PAGES[current]
  const [updated, ...rest] = TEXTS[current].split('\n')
  const { blocks, toc } = parse(rest.join('\n'))
  return (
    <MotionConfig reducedMotion="user">
      <div className="v2">
        <Header />
        <main className="v2-legal">
          <div className="v2-wrap">
            <h1>
              {page.title} <span className="v2-h1-light">{page.muted}</span>
            </h1>
            <nav className="v2-legal__docs" aria-label="Документы">
              {(Object.keys(LEGAL_PAGES) as LegalPath[]).map((p) =>
                p === current ? (
                  <span key={p} aria-current="page">
                    {LEGAL_PAGES[p].label}
                  </span>
                ) : (
                  <A key={p} href={p}>
                    {LEGAL_PAGES[p].label}
                  </A>
                ),
              )}
            </nav>
            <div className="v2-legal__grid">
              <nav className="v2-legal__toc" aria-label="Содержание">
                <ol>
                  {toc.map((h) => (
                    <li key={h.id}>
                      <a href={`#${h.id}`}>{h.text}</a>
                    </li>
                  ))}
                </ol>
              </nav>
              <article className="v2-legal__text">
                <p className="v2-eyebrow">{updated}</p>
                {blocks}
              </article>
            </div>
          </div>
        </main>
        <Footer onBookCall={() => onBookCall({ source: 'footer' })} />
      </div>
    </MotionConfig>
  )
}
