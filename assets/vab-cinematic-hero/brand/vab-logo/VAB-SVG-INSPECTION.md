# VAB symbol: source inspection and SVG vectorization

Source: `VAB Logo on Transparent Background.png` (not modified, renamed or moved).
Vector master: `vab-symbol.svg`.
QA images: `vab-symbol-preview.png`, `vab-symbol-overlay.png` and `vab-symbol-dark-preview.png`.

## 1. Source inspection

| Property | Result |
|---|---|
| Format | PNG, RGBA, 8 bits per channel |
| Dimensions | **1774 × 887 px** (2 : 1) |
| Transparency | Genuine alpha channel with 256 levels. The corners and background are alpha 0. |
| Symbol bounds (alpha ≥ 128) | x 152–1618, y 149–696 (1,467 × 548 px). The margins are about 152 px left, 155 px right, 149 px top and 190 px bottom. |
| Opaque letter interiors | Alpha 252–254, not 255. The letters are about 99 % opaque. |
| Background haze | About 93,000 pixels at alpha 1–15 are spread over almost the whole canvas. This is left over from background removal, and is the faint speckle visible over black. It is not part of the logo. |
| Shapes (alpha ≥ 128) | Exactly **4 separate shapes**: the V (115,469 px), the A chevron (109,142 px), the A crossbar (16,110 px) and the B (143,787 px). |
| Holes | **None.** Every counter is open. The A is a chevron plus a separate trapezoid crossbar. The B is one closed outline shaped like a "3" with diagonally cut left ends, so its two counters open to the left. |
| Overlaps | None. The letters do not touch. The V/A and A/B gaps are diagonal channels of constant width. |
| Antialiasing | Clean edges, 1–2 px wide, with no halos or colour fringes. |
| Resolution | **Sufficient.** The letters are 520–700 px tall, so edges can be located to within ±0.1–0.3 px. |

### Colours

| Part | Colour |
|---|---|
| V and B | Flat near-white, mean RGB (253.3, 252.9, 253.1) with a standard deviation under 1 → **`#FDFDFD`** |
| A chevron | Vertical gradient. Red is 0 throughout. It runs from **`#00A8FC`** at the apex through `#007DFD` and `#0059EF` to **`#0024B0`** at the feet. It does not vary horizontally. |
| A crossbar | Its own, brighter vertical gradient, from **`#0059FB`** at the top to **`#003CD7`** at the base. |

### Geometry found

- **Shared lines:**
  - The V, the A apex and the B share one top line, **y = 148.80**.
  - The A chevron feet and the crossbar share one baseline, **y = 672.84**.
  - The B bottom sits at **y = 675.63**, a deliberate 2.8 px optical overshoot.
  - The V tip reaches y = 697.20.
- **Flats:**
  - The V tip is a real flat, 9.4 px wide, not a point.
  - The A apex is a real flat, 5.3 px wide.
  - The A inner apex is a sharp point.
- **B:**
  - The waist is a sharp cusp at (1545.05, 398.73).
  - The top and bottom straight edges flow tangentially into the bowls.
  - The counters are D-shapes with varying curvature (radius about 29–110 px), not circular arcs.
- **Diagonals:** all diagonals are straight lines. In the PNG they bow by at most ±1 px over 600 px, which is raster warp, so they were kept straight.

## 2. Vectorization method

The outlines were traced manually and measured. No auto-tracer was used, and no text or font was involved.

1. The edge of each shape was located to sub-pixel accuracy at the 50 % alpha crossing. This gave about 1,500–2,400 points per shape, ordered by a boundary trace.
2. **Straight edges** were fitted by total least squares. Each corner is the intersection of its two fitted lines.
   - Fit error per edge is 0.04–0.38 px RMS.
   - Edges within 0.3° of horizontal were snapped to exactly horizontal on the shared lines listed above.
3. **B curves** are cubic Béziers. They are tangent-continuous (G1) with each other and with the straight edges they join.
   - Each bowl uses the smallest tolerance (0.30 px upwards) that gives a fit with **no inflections**.
   - Tighter fits copied the raster noise and made the bowls wavy.
4. Gradient stops were measured from the source in 2 px bands. They are the fewest stops that stay within about 1.5 colour levels of the measured profile.

Python with numpy and Pillow did the fitting. Headless Chrome and the project's existing `three@0.187` did the rendering. **No packages were installed.**

| B curve | Cubics | Tolerance | RMS error | Max error |
|---|---|---|---|---|
| Outer upper bowl | 4 | 0.60 | 0.23 px | 0.58 px |
| Outer lower bowl | 4 | 0.40 | 0.20 px | 0.41 px |
| Lower counter | 3 | 0.35 | 0.19 px | 0.35 px |
| Upper counter | 3 | 0.40 | 0.15 px | 0.36 px |

## 3. SVG structure

- `width="1774" height="887" viewBox="0 0 1774 887"`. This is **the same coordinate system as the PNG** (1 unit = 1 source pixel, y down), so the SVG overlays the PNG 1:1.
- The file is 3.6 KB. Every path is closed (`Z`) and uses absolute `M`/`L`/`C` commands only.
- It contains no `<image>`, no embedded PNG, no filters, no masks, no clip paths, no `<text>` and no transforms.
- `fill-rule="nonzero"` is used. There are no holes, so this is the correct rule.

| Group | Paths | Fill | Bounds (x0, y0, x1, y1) | `data-pivot` (centre) |
|---|---|---|---|---|
| `#logo-v` | `#logo-v-shape`, 7 corners | `#FDFDFD` | 151.67, 148.80, 851.41, 697.20 | 501.54, 423.00 |
| `#logo-a` | `#logo-a-chevron`, 7 corners | `url(#vab-a-chevron-gradient)`, 9 stops | 600.27, 148.80, 1257.14, 672.84 | 928.70, 410.82 |
| | `#logo-a-bar`, 4 corners | `url(#vab-a-bar-gradient)`, 5 stops | 813.65, 580.27, 1043.04, 672.84 | |
| `#logo-b` | `#logo-b-shape`, 12 lines + 14 cubics | `#FDFDFD` | 1008.07, 148.80, 1619.37, 675.63 | 1313.72, 412.21 |

Both gradients use `gradientUnits="userSpaceOnUse"` with absolute y values, so they stay correct when a path is extracted on its own.

## 4. Verification

### SVG render vs the original PNG

Both were rendered at 1774 × 887 and compared at alpha ≥ 128.

| Letter | IoU | Differing px | Mean edge offset | Max edge offset | Interior colour difference (mean / max, out of 255) |
|---|---|---|---|---|---|
| V | 0.9952 | 557 (0.48 %) | 0.27 px | 1 px | 0.5 / 3 |
| A | 0.9962 | 479 (0.38 %) | 0.19 px | 2 px¹ | R 0.4 / 4, G 2.0 / 12, B 1.4 / 9 |
| B | 0.9974 | 374 (0.26 %) | 0.12 px | 1 px | 0.5 / 3 |
| All | 0.9963 | | | | |

- Letter extents across the shared band are identical to the pixel, so spacing and positions are preserved: V 153–849 vs 154–849, A 603–1254, B 1009–1618.
- No opaque pixels appear outside the letters in the SVG render. The source has 81,032 haze pixels there.

¹ The 2 px maximum is one spot, the A's sharp inner apex at (928.9, 351.5). The PNG's antialiasing rounds that acute corner slightly. The vector keeps the corner sharp.

### Three.js (r187) SVGLoader test

- 4 paths in 3 groups (`logo-v`, `logo-a`, `logo-b`).
- Each path is 1 sub-path, giving 1 shape with **0 holes**.
- Both A paths are detected as gradient fills. The whites read as `#fdfdfd`.
- `ShapeGeometry` and `ExtrudeGeometry` (depth 40, bevelled) build for every path with no NaN vertices.
- Geometry bounds equal the SVG coordinates.
- A flat orthographic render matches the SVG render (IoU 0.9976; interior colour identical, at most 2 levels off on the gradient).
- No console errors.

### Visual checks

- `vab-symbol-overlay.png` draws the SVG outline as a thin magenta line over the original PNG. At 2–4× zoom the line sits on the original's edges everywhere, including the B bowls, the waist cusp, both counters, the A apex and the V tip.
- `vab-symbol-dark-preview.png` shows the SVG on the site navy `#050B18`.

## 5. Known differences from the PNG (deliberate)

1. **Fully opaque fills.** The source letters are 99 % opaque (alpha 252–254), which reads as an export artifact. The vector uses 100 %.
2. **Haze excluded.** The faint alpha 1–15 background speckle is not part of the logo and is not traced.
3. **Diagonals straightened.** The PNG's long edges bow by at most about 1 px. The vector uses straight lines.
4. **Near-horizontal edges snapped.** Edges within 0.12° of horizontal are exactly horizontal on the shared top line and baseline.
5. **Sharp A inner apex.** The raster rounds it slightly through antialiasing, by up to 2 px at one point.
6. **Gradients approximated by stops.** They stay within 1.3–1.8 colour levels of the measured profile; the largest interior difference seen is 12/255 in green on the chevron.
7. **B curve fit.** The fit is at most 0.58 px from the traced edge and is inflection-free, so it is smoother than the pixel edge.

## 6. Three.js preparation notes

These notes are for the next phase. **No animation has been built.**

- Use `SVGLoader().parse(svgText)` and group the paths by `path.userData.node.parentNode.id` (`logo-v`, `logo-a`, `logo-b`).
- For each letter, create a `THREE.Group`. Translate its geometry by `-pivot` from `data-pivot` so the letter's origin is its centre. Then place the group at `(pivot.x, -pivot.y)`, flipping y because SVG is y-down. The letters then animate independently and reassemble exactly into the original arrangement.
- `SVGLoader.createShapes(path)` or `path.toShapes(true)` returns one shape per path. `fill-rule` makes no difference here because there are no holes.
- Gradient fills: SVGLoader reports `path.color` as white for `url()` fills. Use `SVGLoader.createFillMaterial(path)` (r187), or apply the stop colours as a vertical vertex-colour or shader gradient in the same SVG y coordinates.
