export function isSiteNavTarget(el: Element | null): boolean {
  if (!el) return false
  if (el.closest('[data-site-no-link]')) return false
  if (el.closest('.site-link, .site-btn, .nav-link, .nav-btn')) return true

  const anchor = el.closest('a[href]')
  if (!anchor) return false

  const href = anchor.getAttribute('href')
  return Boolean(href && href !== '#')
}
