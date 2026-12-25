/** Пути и заголовки юридических страниц. Тексты лежат рядом в .md. */
export const LEGAL_PAGES = {
  '/terms': {
    title: 'Публичная',
    muted: 'оферта',
    label: 'Публичная оферта',
    description: 'Публичная оферта ТОО «Mimora»: предмет договора, цены в тенге, порядок оплаты, возврат и реквизиты.',
  },
  '/payment': {
    title: 'Оплата',
    muted: 'и возврат',
    label: 'Оплата и возврат',
    description: 'Как оплатить mimora: карты и безнал в тенге, порядок заказа, сроки, отмена, замена и возврат, реквизиты.',
  },
  '/privacy': {
    title: 'Политика',
    muted: 'конфиденциальности',
    label: 'Конфиденциальность',
    description: 'Какие данные собирает mimora, как использует и защищает, кому передаёт и какие у вас права.',
  },
} as const

export type LegalPath = keyof typeof LEGAL_PAGES

export function isLegalPath(path: string): path is LegalPath {
  return path in LEGAL_PAGES
}
