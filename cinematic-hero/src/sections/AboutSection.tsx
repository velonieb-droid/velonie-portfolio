import { heroAssets } from '../assets/heroAssets'
import { sectionIds } from '../config/links'
import { about } from '../content/profile'
import { TrimmedImage } from '../components/TrimmedImage'
import { GlassCard, SectionContainer, SectionHeading } from '../components/ui/primitives'
import { RevealOnScroll } from '../components/ui/RevealOnScroll'
import './styles/about.css'

/** About: the approved crossed-arms portrait (already cached from the hero) with the published profile. */
export function AboutSection() {
  const { founder } = heroAssets
  return (
    <SectionContainer id={sectionIds.about} labelledBy="about-title" tone="glow" className="about">
      <div className="about__layout">
        <RevealOnScroll variant="focus" className="about__portrait">
          <figure className="portrait">
            <div className="portrait__glow" aria-hidden="true" />
            <img
              className="portrait__img"
              sizes="min(90vw, 27rem)"
              srcSet={founder.srcSet}
              src={founder.src}
              width={founder.width}
              height={founder.height}
              alt="Velonie Baluarte, arms crossed, wearing glasses and a dark shirt"
              loading="lazy"
              decoding="async"
            />
            <figcaption className="portrait__card">
              <TrimmedImage image={heroAssets.brand.vabLogo} alt="" height="1.7rem" />
              <span className="portrait__name">Velonie Baluarte</span>
              <span className="portrait__role">GHL CRM Specialist · Automation · Web &amp; AI Systems</span>
            </figcaption>
          </figure>
        </RevealOnScroll>

        <div className="about__copy">
          <RevealOnScroll variant="clip">
            <SectionHeading id="about-title" eyebrow={about.eyebrow} title={about.title} intro={about.intro} />
          </RevealOnScroll>
          <div className="about__cards">
            {about.cards.map((c, i) => (
              <RevealOnScroll key={c.title} variant="rise" delay={i * 0.08}>
                <GlassCard as="article" className="about__card">
                  <h3>{c.title}</h3>
                  <p>{c.body}</p>
                </GlassCard>
              </RevealOnScroll>
            ))}
          </div>
          <p className="about__location">{about.location}</p>
        </div>
      </div>
    </SectionContainer>
  )
}
