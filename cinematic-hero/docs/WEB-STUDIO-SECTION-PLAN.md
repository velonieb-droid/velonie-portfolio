# Velonie Web Studio homepage section: plan

**Status: planned, not built.** Prepared on 12 December 2026. The links to the studio in the navigation, the Websites & Conversion service, `/website-development/` and the footer already exist; this section is the next step.

## Where it goes

In `src/pages/Home/HomePage.tsx`, between `<LiveWebsitesSection />` (`#works`) and `<ServicesSection />` (`#roles`). The visitor has just seen public websites and is about to read the services, where the Websites & Conversion service links to the studio too.

| File | Change |
|---|---|
| `src/pages/Home/HomePage.tsx` | `<WebStudioSection />` between the two sections |
| `src/config/links.ts` | `sectionIds.webStudio = 'web-studio'` |
| `src/components/layout/SiteNavigation.tsx` | `[sectionIds.webStudio]: 'work'` in `SECTION_GROUP`, so the active indicator does not drop out |
| `src/background/atmosphere.ts` | `'web-studio': 'cases'` in `SECTION_ATMOSPHERE` (deep navy, restrained: the footage is the light source) |
| `src/analytics/index.ts` | New `WebStudioLocation` value, for example `homepage_section` (needs the owner's approval: the approved list has four values) |
| `src/content/webStudio.ts` | Headline, text and the list of showcased websites |

## Structure

```
WebStudioSection            section id, heading, CTA, in-view and load state
├─ editorial heading        "Velonie Web Studio", one sentence, WebStudioLink (primary)
├─ StudioStage              laptop + phone, CSS perspective, one website at a time
│   ├─ LaptopFrame > BrowserScreen > RecordingVideo
│   └─ PhoneFrame  > PhoneScreen   > RecordingVideo
└─ Tabs                     industry selector (arrow keys, Home/End)
```

## What is reused

| Need | Existing piece |
|---|---|
| Laptop and phone | `pages/WebsiteDevelopment/components/DeviceFrames.tsx` and the two device images |
| Industry selector | `components/ui/Tabs.tsx` |
| Entrances, in-view state | `RevealOnScroll`, `useInView`, `usePauseOffscreen` |
| Pointer depth | `useParallax` (desktop only, off with reduced or paused motion) |
| Studio link and its event | `components/ui/WebStudioLink.tsx` |

`DeviceFrames` belongs to the website page today: its CSS is inside `website-development.css` (loaded only with that page) and its measurements are in that page's `data/content.ts`. First step of the build: move the component, the `.wd-device`, `.wd-browser`, `.wd-phone-ui` and `.wd-rec` rules and the `devices` constant to `src/components/devices/`, with no visual change on `/website-development/`.

## Motion

- One scroll-linked move: the stage rises and the laptop settles from a slight tilt to flat as the section enters. CSS `animation-timeline: view()` where supported; elsewhere the existing reveal. No pinned section and no scroll interception: the homepage is already long.
- Changing industry cross-fades the screens. No automatic rotation.
- Reduced or paused motion: final state at once, posters instead of video, nothing moves.
- No new library and no extra WebGL canvas.

## Media

- Planned footage: Café Delight first, then Velora Coffee and Aveline Dental. HVAC, restaurant and plumbing are not used in this section for now.
- **None of those three recordings is in this repository.** Desktop and phone encodes plus WebP posters have to be supplied or copied here with the owner's approval. This repository only holds the HVAC and plumbing recordings used on `/website-development/`.
- Same shape as the existing encodes: H.264 MP4, muted, about 1440 px wide for desktop and 380 px for phone, ideally under 2.5 MB each.
- Sources attach when the section is near the viewport; only the visible website has `<video>` elements; with Data Saver only posters load.
- The sites are demonstrations for fictional businesses: each one is labelled "Sample build", as on `/website-development/`.

## Before it goes live

- The studio should be able to receive inquiries and be ready for visitors; this section sends it far more traffic than the links do.
- Checks: 360 to 1920 px, keyboard, reduced motion, no video request before the section is near, homepage load unchanged, one `web_studio_click` per click.
