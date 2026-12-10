import type { LeadContext } from '../lib/leads'
import { PricingSection } from './PricingSection'

/** Отдельная страница тарифов /pricing: на главной тарифы не показываем, ссылка — в шапке. */
export function PricingPage({ onBookCall }: { onBookCall: (ctx?: LeadContext) => void }) {
  return (
    <div className="pt-20 md:pt-24">
      <PricingSection onBookCall={onBookCall} />
    </div>
  )
}
