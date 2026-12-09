import { track } from '../../lib/analytics'

/** Скролл к встроенному AI-roaster на лендинге. */
export function scrollToRoaster(eventName: string, action = 'roast') {
  track(eventName, { action })
  document.querySelector('#ai-roaster')?.scrollIntoView({ behavior: 'smooth' })
}

export const landingPrimaryCtaClass =
  'inline-flex items-center justify-center border border-[#111111] bg-[#111111] px-6 py-4 font-sans text-[12px] font-medium uppercase tracking-[0.08em] text-[#f2f2f2] transition-opacity hover:opacity-85'

/** Secondary на лендинге — текстовая ссылка, не равная primary-кнопка. */
export const landingSecondaryCtaClass =
  'inline-flex items-center justify-center border-b border-[#111111] bg-transparent px-1 py-2 font-sans text-[12px] font-medium uppercase tracking-[0.08em] text-[#111111] transition-opacity hover:opacity-65'
