import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  MouseEvent,
  ReactNode,
} from 'react'

export function SiteLinkText({
  label,
  alwaysWide = false,
}: {
  label: string
  alwaysWide?: boolean
}) {
  if (alwaysWide) {
    return (
      <span className="site-link__text site-link__text--wide">
        <span className="site-link__text-inner">
          <span className="site-link__text-line site-link__text-line--wide">{label}</span>
          <span className="site-link__text-line site-link__text-line--wide" aria-hidden>
            {label}
          </span>
        </span>
      </span>
    )
  }

  return (
    <span className="site-link__text">
      <span className="site-link__text-inner">
        <span className="site-link__text-line">{label}</span>
        <span className="site-link__text-line site-link__text-line--alt" aria-hidden>
          {label}
        </span>
      </span>
    </span>
  )
}

type SiteLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children'> & {
  label?: string
  children?: ReactNode
  hit?: 'nav' | 'default' | 'none'
}

export function SiteLink({
  label,
  children,
  className = '',
  hit = 'default',
  ...props
}: SiteLinkProps) {
  const hitClass =
    hit === 'nav' ? 'site-link--nav' : hit === 'default' ? 'site-link--hit' : ''

  return (
    <a className={`site-link ${hitClass} ${className}`.trim()} {...props}>
      {label ? <SiteLinkText label={label} alwaysWide={hit === 'nav'} /> : children}
    </a>
  )
}

type SiteButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode
  hit?: 'nav' | 'default' | 'none'
}

export function SiteButton({
  children,
  className = '',
  hit = 'nav',
  type = 'button',
  ...props
}: SiteButtonProps) {
  const hitClass =
    hit === 'nav' ? 'site-btn--nav' : hit === 'default' ? 'site-btn--hit' : ''

  return (
    <button type={type} className={`site-btn ${hitClass} ${className}`.trim()} {...props}>
      <span className="site-btn__fill" aria-hidden />
      <span className="site-btn__label">{children}</span>
    </button>
  )
}

export function siteNavClick(
  event: MouseEvent<HTMLAnchorElement>,
  href: string,
  onNavigate?: () => void,
) {
  if (href.startsWith('http')) return
  event.preventDefault()
  onNavigate?.()
}
