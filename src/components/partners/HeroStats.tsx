import { useEffect, useRef, useState } from 'react'
import { useInView } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { partnersRu as T } from '../../i18n/partners.ru'
import { tpl } from '../../lib/partnerPricing'
import { DIRECTORY_PARTNERS } from '../../data/partnersDirectory'
import { appHref, navigate } from '../../lib/nav'

/*
 * Блоки сразу под первым экраном.
 * Цифры крупно, без рамок, досчитываются, когда ряд появляется на экране.
 * Партнёры — одна строка аватарок и имён со ссылкой на профиль. При prefers-reduced-motion всё сразу в конечном виде.
 */

const PARTNERS_LIST_PATH = '/partners/list'

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    setReduced(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false)
  }, [])
  return reduced
}

/** Досчитывает первое число в строке (например «2 000» или «−N%») от нуля, остальной текст не трогает. */
function CountUp({ text, run }: { text: string; run: boolean }) {
  const m = text.match(/\d[\d\s  ]*\d|\d/)
  const target = m ? Number(m[0].replace(/\D/g, '')) : 0
  const [value, setValue] = useState(0)
  const reduced = useReducedMotion()
  useEffect(() => {
    if (!run || !m) return
    if (reduced) {
      setValue(target)
      return
    }
    let raf = 0
    const start = performance.now()
    const dur = 1100
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / dur)
      const eased = 1 - Math.pow(1 - t, 3)
      setValue(Math.round(target * eased))
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run, target, reduced])
  if (!m) return <>{text}</>
  const shown = value.toLocaleString('ru-RU').replace(/\s/g, ' ')
  return (
    <>
      {text.slice(0, m.index)}
      {run ? shown : '0'}
      {text.slice((m.index ?? 0) + m[0].length)}
    </>
  )
}

export function HeroStats() {
  const ref = useRef<HTMLUListElement | null>(null)
  const run = useInView(ref, { once: true, margin: '0px 0px -15% 0px' })
  return (
    <ul ref={ref} className="mt-24 grid grid-cols-2 gap-x-6 gap-y-14 md:mt-40 md:grid-cols-4 md:gap-x-10">
      {T.hero.stats.map((stat, i) => {
        const text = tpl(stat.value)
        return (
          <li key={stat.label} className="flex flex-col">
            <p className="p-bignum" aria-label={text}>
              <CountUp text={text} run={run} />
            </p>
            <p className="mt-5 max-w-[22ch] text-[14px] leading-snug text-[var(--text-3)]">{tpl(stat.label)}</p>
            {i === 2 ? (
              <p className="mt-2 text-[13px] tabular-nums text-[var(--text-3)]">
                <span className="line-through decoration-[var(--text-3)]">{tpl('{PRICE_PRO}')}</span>{' '}
                <span className="text-[var(--text-1)]">{tpl('{RESELLER_PRO}')}</span> · {T.proof.priceNote}
              </p>
            ) : null}
          </li>
        )
      })}
    </ul>
  )
}

/** Партнёры: аватарки, имена, переход в профиль. */
export function PartnerFaces() {
  if (DIRECTORY_PARTNERS.length === 0) return null
  const go = (to: string) => (e: React.MouseEvent) => {
    e.preventDefault()
    navigate(to)
  }
  return (
    <div className="mt-28 flex flex-col items-start gap-6 border-t border-[var(--border-subtle)] pt-10 md:mt-40 md:flex-row md:items-center md:gap-12">
      <p className="shrink-0 text-[14px] text-[var(--text-3)]">{T.proof.directoryLead}</p>
      <ul className="flex flex-wrap items-center gap-x-10 gap-y-5">
        {DIRECTORY_PARTNERS.map((p) => {
          const href = `/partners/p/${p.id}`
          return (
            <li key={p.id}>
              <a href={appHref(href)} onClick={go(href)} className="p-face group flex items-center gap-3" aria-label={`${p.name}. ${T.proof.profile}`}>
                {p.avatar ? (
                  <img src={p.avatar} alt="" width={36} height={36} loading="lazy" className="p-face__img h-9 w-9 shrink-0 rounded-full object-cover" />
                ) : (
                  <span aria-hidden className="p-avatar !h-9 !w-9 !text-[14px]">
                    {p.name[0]}
                  </span>
                )}
                <span className="text-[15px] text-[var(--text-2)] transition-colors group-hover:text-[var(--text-1)]">{p.name}</span>
              </a>
            </li>
          )
        })}
      </ul>
      <a
        href={appHref(PARTNERS_LIST_PATH)}
        onClick={go(PARTNERS_LIST_PATH)}
        className="group flex shrink-0 items-center gap-1.5 text-[15px] text-[var(--text-1)] md:ml-auto"
      >
        {T.proof.directoryCta}
        <ArrowUpRight size={16} strokeWidth={1.5} aria-hidden className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </a>
    </div>
  )
}
