# Velonie Web Studio homepage section

Built on 12 December 2026. One cinematic stage (angled laptop, phone in front) that plays real recordings of three websites, between `#works` and `#roles` on the homepage. Moved on 13 December 2026 to directly after Meet Velonie (`#intro-video`).

| Part | File |
|---|---|
| Section | `src/sections/WebStudioSection.tsx`, `src/sections/styles/web-studio.css` |
| Copy and websites | `src/content/webStudio.ts` (`studioSection`, `studioProjects`; the first project is the primary one) |
| Laptop, phone, recording player | `src/components/devices/` (shared with `/website-development/`) |
| Recordings | `public/videos/web-studio/<id>/{desktop,mobile}.{av1,h264}.mp4` |
| Posters | `public/images/web-studio/<id>-{desktop,mobile}.webp` |
| Tests | `tests/web-studio.test.mjs` |

## Calls to action

- **Explore Web Studio**: the studio's homepage in a new tab; sends `web_studio_click` with `location: homepage_section`.
- **View Website Showcase**: the studio's work section (`https://studio.velonieautomation.com/#work`) in a new tab; the same single event. The two buttons are not told apart in the data.
- **Open the … demo**: the chosen website's public demonstration (`demo` in `studioProjects`), in a new tab. Not a studio link, so it sends no event.

The selector only changes the stage; it never leaves the page. On phones it is one row of names directly under the stage, with the chosen website's description below.

## Media rules

- The page ships lazy poster images only. A `<video>` is created when the stage is within 500 px of the viewport, for the chosen website alone.
- AV1 first (about half the size), H.264 where AV1 is not supported or fails.
- Recordings are muted, play only while the stage is on screen, and have a Pause button.
- Reduced motion, the Pause motion control and Data Saver: posters only, nothing is downloaded until the visitor presses Play.

First homepage load, measured on production builds (gzip, cold cache, five runs each, no scrolling): about 7 KB more than before the section (9,054.5 → 9,061.6 KB on desktop, 9,004.7 → 9,011.8 KB on a phone), with no studio poster or recording among the requests.

## Motion

- One scroll-linked move: the devices settle from a steeper angle (`view-timeline`). Browsers without it show the final position.
- Changing website: the new screens wipe in over the old ones, which stay paused underneath and are then removed. The stage light (`--studio-light`) changes to the website's colour.
- No automatic rotation, no pinned scrolling, no extra library.

## Adding or changing a website

Add an entry to `studioProjects` and its files under the paths above: desktop about 1280 px wide, phone about 370 px wide, no audio, `faststart`. All three current websites are sample builds for fictional businesses, and the section says so; keep that note accurate if a client website is ever added.
