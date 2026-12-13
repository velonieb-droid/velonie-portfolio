"""Web-sized WebP copies of the cinematic hero's images.

    python scripts/optimize-hero-images.py        (needs Pillow and numpy; not part of the site build)

Reads the approved originals in ../assets/vab-cinematic-hero/ and writes only to its optimized/ folder
(plus the tab icon in public/). The originals are never changed. The site imports the results through
src/assets/heroAssets.ts; widths are chosen from measured on-screen sizes (docs/IMAGE-OPTIMIZATION.md).
"""
from pathlib import Path

import numpy as np
from PIL import Image

APP = Path(__file__).resolve().parent.parent
SRC = APP.parent / 'assets' / 'vab-cinematic-hero'
OUT = SRC / 'optimized'

# Colour quality and alpha quality. Face and platform: higher. Soft light effects: a little lower.
DETAIL = dict(quality=90, alpha_quality=90)
EFFECT = dict(quality=85, alpha_quality=80)
PANEL = dict(quality=88, alpha_quality=90)
LOGO = dict(lossless=True, quality=100)

JOBS = [
    # original, output name, widths (None = original width), settings
    ('founder/founder-crossed-arms.png', 'founder', [None, 960], DETAIL),
    ('foreground/platform/platform-ring.png', 'platform-ring', [None, 1200], DETAIL),
    ('effects/energy-trails/energy-trail-a.png', 'energy-trail-a', [None, 1200], EFFECT),
    ('effects/energy-trails/energy-trail-b.png', 'energy-trail-b', [None, 1200], EFFECT),
    ('effects/particles/particles.png', 'particles', [None, 1200], EFFECT),
    ('effects/light-effects/lens-flare.png', 'lens-flare', [None, 1280], EFFECT),
    ('effects/wave-grid/wave-grid.png', 'wave-grid', [None], EFFECT),
    ('glass-panels/references/01-website-lead-capture.webp', 'panel-website', [660], PANEL),
    ('glass-panels/references/02-crm-gohighlevel.webp', 'panel-crm', [660], PANEL),
    ('glass-panels/references/03-ai-voice-chat-assist.webp', 'panel-ai', [660], PANEL),
    ('glass-panels/references/04-automation-integrations.webp', 'panel-automation', [660], PANEL),
    ('glass-panels/references/05-booking-calendar-appointments.webp', 'panel-booking', [660], PANEL),
    ('glass-panels/references/06-analytics-reports-growth.webp', 'panel-analytics', [660], PANEL),
    ('brand/vab-logo/vab-logo-original.png', 'vab-logo', [480], LOGO),
    ('brand/technology-logos/highlevel-white.png', 'highlevel-white', [525], LOGO),
    ('brand/technology-logos/wordpress-white.png', 'wordpress-white', [160], LOGO),
]


def resize(im: Image.Image, width: int) -> Image.Image:
    """Lanczos on premultiplied colour, so transparent edges and glows get no dark or light fringe."""
    height = round(im.height * width / im.width)
    px = np.asarray(im, np.float32)
    alpha = px[..., 3:] / 255
    planes = np.dstack([px[..., :3] * alpha, px[..., 3:]])
    planes = [np.asarray(Image.fromarray(planes[..., i]).resize((width, height), Image.LANCZOS)) for i in range(4)]
    a = np.clip(planes[3], 0, 255)
    unmultiply = np.where(a > 0.25, 255 / np.maximum(a, 0.25), 0)
    rgb = [np.clip(c * unmultiply, 0, 255) for c in planes[:3]]
    return Image.fromarray(np.dstack([*rgb, a]).round().astype(np.uint8), 'RGBA')


def main() -> None:
    OUT.mkdir(exist_ok=True)
    for src, name, widths, settings in JOBS:
        original = SRC / src
        im = Image.open(original).convert('RGBA')
        for width in widths:
            out = im if width is None else resize(im, width)
            target = OUT / f'{name}-{out.width}.webp'
            out.save(target, 'WEBP', method=6, **settings)
            print(f'{src} | {im.width}x{im.height} | {original.stat().st_size} | {target.name} | {out.width}x{out.height} | {target.stat().st_size}')

    # The founder's silhouette for the CSS light mask: alpha only.
    founder = resize(Image.open(SRC / 'founder/founder-crossed-arms.png').convert('RGBA'), 960)
    mask = Image.new('RGBA', founder.size, (0, 0, 0, 0))
    mask.putalpha(founder.getchannel('A'))
    target = OUT / f'founder-mask-{mask.width}.webp'
    mask.save(target, 'WEBP', method=6, quality=0, alpha_quality=80)
    print(f'(new) | - | 0 | {target.name} | {mask.width}x{mask.height} | {target.stat().st_size}')

    # Browser tab icon: the same artwork and shape as /assets/vab-logo.png, at icon size.
    icon = APP / 'public' / 'tab-icon.png'
    logo = SRC / 'brand/vab-logo/vab-logo-original.png'
    resize(Image.open(logo).convert('RGBA'), 192).save(icon, optimize=True)
    print(f'assets/vab-logo.png | 900x450 | {logo.stat().st_size} | public/{icon.name} | 192x96 | {icon.stat().st_size}')


if __name__ == '__main__':
    main()
