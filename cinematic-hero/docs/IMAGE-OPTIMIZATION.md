# Homepage images

How the cinematic hero's images are made small enough for the web, and how to change one.

The approved originals in `../assets/vab-cinematic-hero/` are never edited. `scripts/optimize-hero-images.py` writes WebP copies to the `optimized/` folder beside them, plus the browser tab icon `public/tab-icon.png`. The site imports the copies through `src/assets/heroAssets.ts`.

## Replace or add an image

1. Save the new original in `../assets/vab-cinematic-hero/`.
2. Add or edit its line in `JOBS` in `scripts/optimize-hero-images.py`.
3. Run `python scripts/optimize-hero-images.py`. It needs Pillow and numpy, and is not part of the site build.
4. If the file name or size changed, update `src/assets/heroAssets.ts`.
5. Run `npm test`. It checks every declared size against the real file.

## Sizes in use

| Image | Shown at most (CSS px at 390 / 1440 / 2560 wide) | Widths made |
|---|---|---|
| Founder | 281 / 541 / 925 | 960, 1315 (original) |
| Platform ring | 367 / 706 / about 1,207 | 1200, 1983 (original) |
| Energy trails A and B | 437 / 841 / 1,439 | 1200, 1774 (original) |
| Particles | 468 / 902 / about 1,541 | 1200, 1774 (original) |
| Lens flare | 468 / 902 / about 1,541 | 1280, 2048 (original) |
| Wave grid | WebGL texture | 1983 (original) |
| Six glass panels | 156 / 248 / 424 | 660; the 900 px original is the large size |
| VAB, HighLevel, WordPress logos | 114 / 113 / 34 | 480, 525, 160 (lossless) |

Nothing is enlarged: the widest copy is always the original size.

## Rules that are easy to break

- **Same image, same `sizes`.** The platform, trails, flare and particles are drawn two to four times. Every copy must use the same `sizes`, or the browser downloads two files.
- **Phones use the smaller light effects on purpose.** `stageSizes(share, 0.9)` gives 3x phones the 1200 px file, about 2.6 pixels per CSS pixel.
- **The founder's light mask is its own file** (`founder-mask-960.webp`). CSS cannot follow the browser's `srcset` choice, so using a founder image as the mask would download a second copy.
- **WebGL textures need a plain `Image`.** A `srcset` image reports its natural size divided by its density, and three.js sizes the texture from that. `textureFromPage` in `src/background/scene/util.ts` handles it.
- **The AI and Booking panels are hidden on phones** with `visibility`, which still downloads images. `GlassPanel` gives phones an empty image for them instead.

WebP was chosen over AVIF. AVIF files were smaller, but its transparency was less exact in tests (up to 23 of 255 levels off in the glow edges, against 1–2 for WebP), and it would need fallback files.
