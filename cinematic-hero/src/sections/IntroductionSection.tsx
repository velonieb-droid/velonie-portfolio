import { sectionIds } from '../config/links'
import { credibilityStats, introduction } from '../content/evidence'
import { media } from '../content/media'
import { CountUp } from '../components/motion/CountUp'
import { MediaPlayer } from '../components/ui/MediaPlayer'
import { SectionContainer, SectionHeading } from '../components/ui/primitives'
import { RevealOnScroll } from '../components/ui/RevealOnScroll'
import './styles/intro.css'

/**
 * Introduction: the existing intro video in a cinematic frame, the 30-second
 * reel from the old hero card, and the stats bar. Counters animate only the
 * two published numbers (6+, 4+).
 */
export function IntroductionSection() {
  return (
    <SectionContainer id={sectionIds.introVideo} labelledBy="intro-title" tone="glow" className="intro">
      <div className="intro__layout">
        <RevealOnScroll variant="rise" className="intro__copy">
          <SectionHeading id="intro-title" eyebrow={introduction.eyebrow} title={introduction.title} intro={introduction.intro} />
          <aside className="intro__reel" aria-label="30-second overview">
            <div className="intro__reel-frame">
              <MediaPlayer video={media.heroReel} label={introduction.reel.label} aspect="9/16" muted downloadName="30-second overview" analytics={{ title: 'hero_reel', context: 'hero_interaction' }} />
            </div>
            <div className="intro__reel-text">
              <p className="intro__reel-title">
                {introduction.reel.title} <span>{introduction.reel.meta}</span>
              </p>
              <p>{introduction.reel.description}</p>
            </div>
          </aside>
        </RevealOnScroll>

        <RevealOnScroll variant="scale" delay={0.1} className="intro__stage">
          <div className="intro__screen">
            <MediaPlayer
              video={media.intro}
              label={introduction.videoLabel}
              title="Meet Velonie"
              meta="Introduction video"
              downloadName="intro"
              analytics={{ title: 'portfolio_introduction', context: 'introduction' }}
            />
          </div>
        </RevealOnScroll>
      </div>

      <ul className="stats" aria-label="At a glance">
        {credibilityStats.map((s, i) => (
          <RevealOnScroll as="li" key={s.label} variant="rise" delay={i * 0.08} className="stats__item">
            <span className="stats__value">{'count' in s ? <CountUp value={s.value} count={s.count} suffix={s.suffix} /> : s.value}</span>
            <span className="stats__label">{s.label}</span>
          </RevealOnScroll>
        ))}
      </ul>
    </SectionContainer>
  )
}
