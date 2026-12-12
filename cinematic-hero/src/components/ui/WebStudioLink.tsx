import type { ReactNode } from 'react'
import { WEB_STUDIO_ATTR, type WebStudioLocation } from '../../analytics'
import { links } from '../../config/links'
import { Icon } from './Icon'

interface WebStudioLinkProps {
  /** Where the link sits: the `location` parameter of web_studio_click. */
  location: WebStudioLocation
  /** The studio's homepage, or its work section. */
  to?: 'home' | 'work'
  children: ReactNode
  className?: string
  icon?: 'external' | 'arrowRight'
  iconSize?: number
  iconClassName?: string
  onClick?: () => void
}

/**
 * Every link from this site to Velonie Web Studio. Opens in a new tab. The site-wide click listener sends web_studio_click (once per
 * click), so nothing is tracked here.
 *
 * `noopener` without `noreferrer`: the studio is the owner's own site and should
 * see velonieautomation.com as the referrer instead of counting a direct visit.
 */
export function WebStudioLink({ location, to = 'home', children, className, icon = 'external', iconSize = 16, iconClassName = 'btn__icon', onClick }: WebStudioLinkProps) {
  return (
    <a className={className} href={to === 'work' ? links.webStudioWork : links.webStudio} target="_blank" rel="noopener" {...{ [WEB_STUDIO_ATTR]: location }} onClick={onClick}>
      {children}
      <Icon name={icon} size={iconSize} className={iconClassName} />
      <span className="visually-hidden"> (opens in a new tab)</span>
    </a>
  )
}
