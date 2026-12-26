import { lazy, Suspense, useEffect, useState } from 'react'
import type { LeadContext } from '../../lib/leads'

const AiRoaster = lazy(() => import('../AiRoaster').then((m) => ({ default: m.AiRoaster })))

const placeholder = (
  <div className="section-shell px-5 py-16 text-center font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-[0.16em] text-[#6b6b6b] md:py-24">
    Загрузка прожарки…
  </div>
)

/** Прожарка лежит отдельным файлом. При пререндере ждать его нельзя (React #419), поэтому подключаем после гидратации. */
export function LazyRoaster({ onBookCall }: { onBookCall: (ctx?: LeadContext) => void }) {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  if (!mounted) return placeholder
  return (
    <Suspense fallback={placeholder}>
      <AiRoaster onBookCall={onBookCall} />
    </Suspense>
  )
}
