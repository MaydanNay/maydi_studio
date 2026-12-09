import { track } from '../../lib/analytics'

const ROASTER_SELECTOR = '#ai-roaster-slot, #ai-roaster'

function scrollToRoasterEl(): boolean {
  const el = document.querySelector(ROASTER_SELECTOR)
  if (!el) return false
  el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  return true
}

/**
 * Скролл к AI-roaster на лендинге.
 * Слот `#ai-roaster-slot` всегда в DOM; сам roaster — lazy, поэтому при раннем клике ждём монтирования.
 */
export function scrollToRoaster(eventName: string, action = 'roast') {
  track(eventName, { action })
  if (scrollToRoasterEl()) return
  let tries = 0
  const timer = window.setInterval(() => {
    if (scrollToRoasterEl() || ++tries > 40) window.clearInterval(timer)
  }, 50)
}

export const landingPrimaryCtaClass =
  'inline-flex items-center justify-center border border-[#111111] bg-[#111111] px-6 py-4 font-sans text-[12px] font-medium uppercase tracking-[0.08em] text-[#f2f2f2] transition-opacity hover:opacity-85'

/** Secondary на лендинге — текстовая ссылка, не равная primary-кнопка. */
export const landingSecondaryCtaClass =
  'inline-flex items-center justify-center border-b border-[#111111] bg-transparent px-1 py-2 font-sans text-[12px] font-medium uppercase tracking-[0.08em] text-[#111111] transition-opacity hover:opacity-65'
