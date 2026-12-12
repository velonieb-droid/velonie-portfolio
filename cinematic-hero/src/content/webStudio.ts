import type { Recording } from '../components/devices/devices'

/** Velonie Web Studio, as the portfolio names and describes it. Destination: links.webStudio. */
export const webStudio = {
  name: 'Velonie Web Studio',
  navLabel: 'Web Studio',
  navDesc: 'Website design and development',
  division: 'The website design and development division of Velonie Automation.',
} as const

/* ── Homepage section (#web-studio) ── */

export const studioSection = {
  titleLines: ['More Than a Website.', 'A Better Digital Experience.'],
  intro: 'Our website design and development division builds sites people remember: considered typography, purposeful motion and the same care on every screen.',
  primary: 'Explore Web Studio',
  secondary: 'View Website Showcase',
  disclosure: 'Sample builds for fictional businesses, shown as screen recordings of the working websites.',
}

export interface StudioProject {
  id: string
  name: string
  type: string
  description: string
  /** The working demonstration website (public). */
  demo: string
  /** Shown in the laptop's address bar. */
  address: string
  /** Colour the footage casts on the stage. */
  light: string
  /** Phone status bar: its background and text colour, matched to the website. */
  phoneBar: string
  phoneInk: string
  desktop: Recording
  mobile: Recording
}

const recording = (id: string, device: 'desktop' | 'mobile', width: number, height: number): Recording => ({
  src: `/videos/web-studio/${id}/${device}.h264.mp4`,
  av1: `/videos/web-studio/${id}/${device}.av1.mp4`,
  poster: `/images/web-studio/${id}-${device}.webp`,
  width,
  height,
})

/** The first one is the primary demonstration. */
export const studioProjects: StudioProject[] = [
  {
    id: 'cafe-delight',
    name: 'Café Delight',
    type: 'Café and menu',
    description: 'A drinks carousel you can turn, a menu made for browsing and a hero that sets the mood before the first scroll.',
    demo: 'https://cafe-delight-mockup.netlify.app/',
    address: 'cafe-delight · demo',
    light: '#d98a45',
    phoneBar: '#2b1a12',
    phoneInk: '#fff',
    desktop: recording('cafe-delight', 'desktop', 1280, 582),
    mobile: recording('cafe-delight', 'mobile', 370, 754),
  },
  {
    id: 'velora-coffee',
    name: 'Velora Coffee',
    type: 'Product brand',
    description: 'A product story told through scrolling, from the first pour to the finished blend.',
    demo: 'https://velora-coffee-pilot.netlify.app/',
    address: 'velora-coffee · demo',
    light: '#e0a83a',
    phoneBar: '#14100c',
    phoneInk: '#fff',
    desktop: recording('velora-coffee', 'desktop', 1280, 570),
    mobile: recording('velora-coffee', 'mobile', 372, 754),
  },
  {
    id: 'aveline-dental',
    name: 'Aveline Dental',
    type: 'Dental practice',
    description: 'Calm typography, treatments explained in plain language and a clear path to booking a visit.',
    demo: 'https://aveline-dental-studio.netlify.app/',
    address: 'aveline-dental · demo',
    light: '#8fc7a4',
    phoneBar: '#f5f4ec',
    phoneInk: '#1f3b33',
    desktop: recording('aveline-dental', 'desktop', 1280, 586),
    mobile: recording('aveline-dental', 'mobile', 372, 758),
  },
]
