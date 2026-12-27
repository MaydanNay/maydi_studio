import { MotionConfig } from 'framer-motion'
import artNetwork from '../assets/art-network.webp'
import { whyItWorksRu as T } from '../i18n/whyItWorks.ru'
import type { LeadContext } from '../lib/leads'
import { DotArt } from './DotArt'
import { Footer, Header, R } from './shared'

const MUTED = 'с живым трафиком'

/** «Почему это работает» (/why-it-works). Текст строго дословно из источника. */
export function V2WhyItWorks({ onBookCall }: { onBookCall: (ctx?: LeadContext) => void }) {
  return (
    <MotionConfig reducedMotion="user">
      <div className="v2">
        <Header />
        <main data-testid="why-it-works-page">
          <section className="v2-lhero v2-lhero--art">
            <div className="v2-wrap v2-lhero__row">
              <R className="v2-hero__text">
                <p className="v2-eyebrow">{T.eyebrow}</p>
                <h1>
                  <span className="v2-h1-strong">{T.title.replace(MUTED, '').trim()}</span>{' '}
                  <span className="v2-h1-light">{MUTED}</span>
                </h1>
                <div className="v2-hero__copy">
                  <p>{T.lead}</p>
                </div>
              </R>
              <DotArt src={artNetwork} />
            </div>
          </section>
          <section className="v2-section">
            <div className="v2-wrap">
              <div className="v2-row v2-row--3">
                {T.cards.map((card, i) => (
                  <R key={card.kicker} className="v2-cell" delay={i * 0.09}>
                    <p className="v2-eyebrow is-plain">{card.kicker}</p>
                    <p className="v2-stat">{card.stat}</p>
                    <p className="v2-cell__note">{card.note}</p>
                    <p className="v2-cell__foot v2-cell__foot--end">{card.body}</p>
                  </R>
                ))}
              </div>
              <R className="v2-answer v2-answer--wide">
                <p>{T.honest}</p>
              </R>
            </div>
          </section>
        </main>
        <Footer onBookCall={() => onBookCall({ source: 'footer' })} />
      </div>
    </MotionConfig>
  )
}
