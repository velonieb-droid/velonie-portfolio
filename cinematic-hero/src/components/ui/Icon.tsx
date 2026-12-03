/**
 * One consistent stroke icon family (24 × 24, 1.6 px, round caps) for the
 * whole homepage. Decorative by default (aria-hidden); pass `label` to expose.
 */
const PATHS = {
  arrowRight: 'M4 12h15m-5.5-5.5L19 12l-5.5 5.5',
  external: 'M14 5h5v5m0-5-8.5 8.5M11 6H6a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-5',
  play: 'M8 5.5v13l10.5-6.5z',
  pause: 'M8.5 5.5v13M15.5 5.5v13',
  close: 'M6 6l12 12M18 6 6 18',
  chevronDown: 'm6 9 6 6 6-6',
  plus: 'M12 5v14M5 12h14',
  check: 'm5 12.5 4.5 4.5L19 7.5',
  invoice: 'M7 3h10v18l-2.5-1.5L12 21l-2.5-1.5L7 21zM9.5 8h5M9.5 11.5h5M9.5 15h3',
  roi: 'M4 19h16M6.5 15.5l4-4.5 3 3 5-6.5M15 7.5h3.5V11',
  sms: 'M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-7l-4.5 3.5V16H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM8 10.5h.01M12 10.5h.01M16 10.5h.01',
  seo: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM20 20l-4.8-4.8M8 10.5h5M10.5 8v5',
  faq: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.3a2.6 2.6 0 0 1 5 .9c0 1.7-2.5 2.3-2.5 3.8M12 17h.01',
  prompt: 'M4.5 6.5 9 11l-4.5 4.5M11.5 16.5h8M15.5 4l.9 2 2 .9-2 .9-.9 2-.9-2-2-.9 2-.9z',
  audit: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM20 20l-4.8-4.8M7.8 10.6l1.8 1.8 3.4-3.6',
  crm: 'M12 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM5 20a7 7 0 0 1 14 0M18.5 8.5a2.5 2.5 0 0 1 0 4.5M5.5 8.5a2.5 2.5 0 0 0 0 4.5',
  automation: 'M5 7.5a2.5 2.5 0 1 0 0-.01zM19 16.5a2.5 2.5 0 1 0 0-.01zM7.5 7.5h4a3 3 0 0 1 3 3v3a3 3 0 0 0 3 3h-.5M13 4.5l1.5 3-1.5 3',
  website: 'M3.5 5.5h17v13h-17zM3.5 9h17M6.5 7.25h.01M9 7.25h.01M7 12.5h6M7 15h4M15.5 12.5h2v2.5h-2z',
  booking: 'M4.5 6h15v14h-15zM4.5 10h15M8.5 3.5v4M15.5 3.5v4M9 14.5l2 2 4-4',
  briefcase: 'M4 8h16v11H4zM9 8V5.5h6V8M4 13h16',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20.5a7.5 7.5 0 0 1 15 0',
  mail: 'M4 6h16v12H4zm0 .5 8 6.5 8-6.5',
  chat: 'M12 20a8 8 0 1 0-7-4.1L4 20l4.2-1A8 8 0 0 0 12 20z',
  document: 'M7 3h7l4 4v14H7zM14 3v4h4M9.5 12h6M9.5 15.5h6',
  layers: 'm12 4 8.5 4.5L12 13 3.5 8.5zM3.5 12.5 12 17l8.5-4.5M3.5 16.5 12 21l8.5-4.5',
  link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
  shield: 'M12 3.5 19 6v5.5c0 4.5-3 7.6-7 9-4-1.4-7-4.5-7-9V6zM9 12l2 2 4-4',
  expand: 'M4.5 9.5v-5h5M19.5 14.5v5h-5M4.5 4.5l6 6M19.5 19.5l-6-6',
  motion: 'M3 12c2-4 4-4 6 0s4 4 6 0 4-4 6 0',
  video: 'M4 6.5h11v11H4zM15 10l5-3v10l-5-3',
  spark: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z',
  menu: 'M4 7h16M4 12h16M4 17h16',
  devices: 'M3 6h12.5v9H3zM1.5 18h15M18.5 9h4v10.5h-4zM20.5 17.5h.01',
  target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zM12 12.25a.25.25 0 1 0 0-.5.25.25 0 0 0 0 .5z',
  plug: 'M9 3.5v4M15 3.5v4M6.5 7.5h11v3a5.5 5.5 0 0 1-11 0zM12 16v4.5',
  landing: 'M5 3.5h14v17H5zM8 7h8M8 10h5M8 15h8v2.5H8z',
  chart: 'M4 19.5h16M7 16v-4M11 16V8M15 16v-6M19 16V5',
  code: 'M8.5 8 4.5 12l4 4M15.5 8l4 4-4 4M13.5 5.5l-3 13',
  tag: 'M3.5 12.5 11 5h8v8l-7.5 7.5zM15.5 8.5h.01',
  restart: 'M4.5 12a7.5 7.5 0 1 0 2.2-5.3M4.5 4.5v4h4',
} as const

export type IconName = keyof typeof PATHS

interface IconProps {
  name: IconName
  size?: number
  label?: string
  className?: string
}

export function Icon({ name, size = 20, label, className }: IconProps) {
  const filled = name === 'play'
  return (
    <svg
      className={`icon${className ? ` ${className}` : ''}`}
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={filled ? 0 : 1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      <path d={PATHS[name]} />
    </svg>
  )
}
