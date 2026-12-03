import { MediaPlayer } from '../../../components/ui/MediaPlayer'
import { RevealOnScroll } from '../../../components/ui/RevealOnScroll'
import { ids, promoVideo, showcase } from '../data/content'
import { WdHeading, WdSection } from './parts'
import { wdTrack } from '../analytics'

/**
 * The promotional video: the page's main showcase. MediaPlayer is the site's
 * poster-first player: only the poster loads until the visitor presses play;
 * then a <video> with native controls mounts and starts (never on its own,
 * never with sound unasked). It pauses when scrolled away and pauses any other
 * video on the page. The video carries its own titles, so nothing is laid
 * over it.
 *
 * GA4 (site convention): portfolio_video_start once per page view,
 * portfolio_video_complete when it reaches the end.
 */
const TITLE = 'Website Development promo'

export function VideoShowcase() {
  return (
    <WdSection id={ids.showcase} atmos="cases" tone="deep" labelledBy="wd-showcase-title" className="wd-showcase">
      <WdHeading id="wd-showcase-title" eyebrow={showcase.eyebrow} title={showcase.title} intro={showcase.intro} align="center" />
      <RevealOnScroll variant="scale" className="wd-cinema">
        <div className="wd-cinema__frame">
          <div className="wd-cinema__bar" aria-hidden="true">
            <span className="wd-cinema__rec">
              <i /> Velonie Automation · Website Development
            </span>
            <span className="wd-cinema__res">1280 × 720</span>
          </div>
          <MediaPlayer
            video={promoVideo}
            label={showcase.label}
            downloadName="Website Development promo"
            analytics={{ title: TITLE, context: 'website_development' }}
            onEnded={() => wdTrack.videoComplete(TITLE)}
            className="wd-cinema__player"
          />
        </div>
        <span className="wd-cinema__corner wd-cinema__corner--tl" aria-hidden="true" />
        <span className="wd-cinema__corner wd-cinema__corner--br" aria-hidden="true" />
      </RevealOnScroll>
      <div className="wd-cinema__meta">
        <dl className="wd-cinema__facts">
          {showcase.facts.map((f) => (
            <div key={f.label}>
              <dt>{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
        <div className="wd-cinema__chapters">
          <p className="wd-cinema__chapters-label">In this video</p>
          <ol>
            {showcase.chapters.map((c, i) => (
              <li key={c}>
                <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                {c}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </WdSection>
  )
}
