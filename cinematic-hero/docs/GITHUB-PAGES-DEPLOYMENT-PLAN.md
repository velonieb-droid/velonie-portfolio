# GitHub Pages Deployment Plan

> **Update, December 2026: released with option A.** `.github/workflows/deploy.yml` builds `cinematic-hero/` and deploys `cinematic-hero/dist` on every push to `main`. The current process is in the [repository README](../../README.md#deployment). Everything below is the plan as written before the release.

> **Status when written: plan only.** Nothing in this phase was committed, pushed, merged or deployed. GitHub Pages settings, DNS and the live site were not touched. Run these steps only after the owner has approved the preview visually and functionally.

## How the live site is served today

- **Repository:** `velonieb-droid/velonie-portfolio`. GitHub Pages serves the repository root of the default branch as plain files. There is no `.github/workflows/`, so the site uses classic branch publishing.
- **Domain:** `CNAME` contains `velonieautomation.com`.
- **Jekyll processing is on** (no `.nojekyll` file). Jekyll drops files and folders that start with `_` or `.`. The React build avoids both: Vite's bundles go to `/static/`, not `/_assets/` or `/assets/`. The release should still add an empty `.nojekyll` so Pages serves the files as-is.

## What the release replaces

`npm run build:production` (run inside `cinematic-hero/`) produces a complete site in `cinematic-hero/dist/`:

| In `dist/` | Origin |
|---|---|
| 19 prerendered route files (`index.html`, `hire-me/index.html`, …, `privacy-policy.html`) | **New.** React prerender; replaces the 19 hand-written HTML files at the same paths. |
| `static/` | **New.** Hashed JS/CSS bundles. |
| Everything else (`assets/**`, PDFs, root images, `CNAME`, `robots.txt`, `sitemap.xml`, legacy redirect, noindex drafts) | Copied **byte-for-byte** from the repository (`git ls-files`). |

The production build differs from the preview build in three ways:

- it keeps the original `robots.txt` and adds no `noindex`
- it adds the GA4 snippet (`G-WBC8SXEGR3`) to every page `<head>`
- it loads `/assets/js/easy-peasy-chat.js`, as the live pages do today

## Recommended release procedure (after approval)

1. **Branch.** Create a release branch from the latest `main` (e.g. `release/cinematic-site`). Do not work on `main` directly.
2. **Merge the pending page work.** `privacy-policy.html` and `seo-reporting.html` currently exist only on `feat/seo-reporting-privacy-20261115`. Merge that first, then re-run `npm run extract-seo` so `legacyHead.json` matches what is on `main`.
3. **Build and check:**
   ```sh
   cd cinematic-hero
   npm ci
   npm run build:production
   node scripts/check-site.mjs --production
   npm test
   ```
4. **Update `sitemap.xml` `<lastmod>`** for the redesigned pages. This is the only change to that file; the URLs stay the same.
5. **Publish the built files.** Choose one of these:
   - **Option A (recommended): GitHub Actions Pages deploy.** Add a workflow that runs the build and uploads `cinematic-hero/dist` with `actions/upload-pages-artifact` and `actions/deploy-pages`. Then switch Pages → Source to "GitHub Actions". The source HTML stays in the repo for history, and the deployed site is always a fresh build. This needs a one-time change in Pages settings, so it requires the owner's go-ahead.
   - **Option B: commit the build output to the root.** Copy `dist/*` over the repository root (the 19 route files plus `static/` plus `.nojekyll`). It needs no settings change, but it mixes generated files with sources, and every content edit needs a rebuild and copy.
6. **Verify on a staging origin first if possible**, for example a separate Pages repository without a custom domain, or `npx vite preview` on the production build. Then deploy.
7. **After deploy:**
   - spot-check all 19 URLs plus the legacy redirect
   - check GA4 DebugView (one `page_view` per navigation; booking, contact and tool events)
   - check the chat widget
   - re-test Cal.com, email and resume links
   - run Rich Results Test on the homepage, one service page, one case study and one tool page
   - resubmit the sitemap in Search Console

## Rollback

The previous hand-written HTML files remain in git history. With option A, roll back by redeploying the previous workflow run, or by switching Pages → Source back to the branch. With option B, revert the release commit.

## Risks and mitigations

| Risk | Mitigation |
|---|---|
| JS fails to load | Every route is fully prerendered HTML. Content, links, booking, email and resume links work without JS. Tools show the live pages' `<noscript>` notice, as today. |
| Duplicate GA4 hits | One gtag snippet per page, one delegated click listener per visit, one `page_view` per client navigation (verified in QA). |
| Preview build deployed by mistake | Preview builds carry `noindex, nofollow` on every page and a `Disallow: /` robots.txt. They send no analytics. `check-site.mjs` fails a production check on them. |
| Jekyll strips files | Bundles live in `/static/`. Add `.nojekyll`. |
| Stale browser caches | Bundles have content-hashed filenames. HTML is served with Pages' default short cache. |

## Not done in this phase (by instruction)

No commit, push, merge or deploy. No change to Pages settings, DNS, the production homepage or any live file. All new work is inside `cinematic-hero/`.
