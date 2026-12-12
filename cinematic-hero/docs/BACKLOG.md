# Backlog

Known, accepted concerns after the Velonie Web Studio integration (12 December 2026). None of them blocks the release. Older open points about GA4, the privacy policy and structured data are in [`SEO-MIGRATION-MAP.md`](SEO-MIGRATION-MAP.md), under "Things that need the owner's attention".

## 1. Performance: the homepage first load is about 9 MB

- **Measured:** 9,061.6 KB on desktop and 9,011.8 KB on a phone (production build, gzip, cold cache, no scrolling, Google Fonts and third parties excluded). The Web Studio section accounts for about 7 KB of it; almost all the rest is images that were already there.
- **Next step:** list the largest images loaded before the first scroll, then resize them, convert them to WebP or AVIF, or load them lazily.
- **Also:** the Web Studio recordings add about 24 MB to the repository. They load only near the section. Replacing them often would keep growing the git history.

## 2. Anchor positioning: direct section links stop above the section

- **Measured:** opening a homepage address with a section link leaves the section's top edge this far below the top of the window:

  | Link | Desktop (1440x900) | Phone (390x844) |
  |---|---|---|
  | `#projects` | 165 px | 192 px |
  | `#works` | 162 px | 272 px |
  | `#web-studio` | 162 px | 293 px |
  | `#roles` | 161 px | 292 px |
  | `#book` | 230 px | 490 px |

- **Cause:** not investigated. It affects older sections too, so it did not come with the Web Studio section.
- **Next step:** start with `#book`, which is the furthest off and matters most for bookings. Compare the header offset with any height change while the page loads.

## 3. Mobile booking bar covers content

- The fixed "Book a free call" bar can cover the chosen website's description or its demo link in `#web-studio` until the visitor scrolls a little further. Seen at 390x844.
- **Next step:** decide whether the bar should hide while that section's controls are on screen, or become shorter.

## 4. Analytics reporting

- "Explore Web Studio" and "View Website Showcase" both send `web_studio_click` with `location: homepage_section`, so GA4 cannot tell them apart. A second location value, or a `destination` parameter, would. Either needs the owner's approval.
- The "Open the … demo" links send no custom event.
- To report on `location` in GA4, it has to be registered there as an event-scoped custom dimension. Whether it is has not been checked.
- Up to four homepage views from local testing reached the live GA4 property on 12 December 2026. `npm run preview` now blocks this.
- `hero_cta_click` is documented, but no page sends it.

## 5. Physical-device testing

- Tested in Chromium, Firefox and WebKit on Windows, with emulated phones. **Not tested on a real iPhone, iPad, Mac or Android phone.**
- **Check on real devices:** recordings start muted and inline, the H.264 fallback plays, Low Power Mode leaves usable posters, the selector responds to touch, the angled devices scroll smoothly, and the booking bar (item 3).
