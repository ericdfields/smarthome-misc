# Cove lighting design system

[Open the implementation](Cove.html) by downloading the HTML and opening it directly. Everyday is the reference for room controls. Studio is the reference for editing and technical inspection. Both share the same state, native controls and visual tokens. No build step, font download or additional shader asset is required.

[Browse the examples](examples.html) for 139 live examples: every palette across its slider, three brightness levels, Outside through a day and its weather, 30 candidate scenes, every control state and Everyday at phone, tablet and desktop widths. The examples page runs Cove's own shader and tokens, and its tests fail if they drift. Like Cove, it animates at most 12 swatches at once (the ones nearest the middle of the screen); the rest hold a still frame. Its **Light shapes** switch shows a proposal that is not in Cove yet: each scene gets its own light pattern (window wash, leaf dapple, flame tongues, water caustics, aurora curtains, drifting pools, sky and sun, plus ten more for the new scenes) on the same dot lattice, palettes and left-edge fade. Outside picks sky, stars, clouds or rain from the weather. **Cove today** shows the one wave shader Cove uses now. Each light shape runs as its own small shader. When the page first draws a shape, it compares the GPU picture with its CPU copy; if a GPU draws a shape near black or far too bright, that shape shows a still CPU frame instead, and the count line says how many shapes are still (hover it, or see the browser console, for the numbers).

## Decide what the user needs to see

Use the light field for mood, the ceiling for spatial placement and the readouts for exact values. **Show ceiling** switches to the room model without changing the scene. **Show light** returns to the abstract preview. Studio always exposes the model. Neither preview measures actual illuminance or sends instructions to hardware.

For another room, keep this order on a phone.

1. Name the room and active scene. Keep pause and the view switch in reach.
2. Group power and brightness. Neither belongs to a preset.
3. Show context only when relevant. Outside owns time, weather availability, attribution and refresh.
4. Give the scene one named adjustment, a value with units and two descriptive endpoints.
5. Place the scene collection last. On wide screens move the preview beside the controls.

## Materials and type

The canonical values live in the **Cove glass** CSS block in [Cove.html](Cove.html). Use the variables directly when extending the simulator. Reuse that block and the native range styles when extracting a separate control surface.

| Role | Token or selector | Use |
| --- | --- | --- |
| Room | `--bg` | Near black behind all lighting |
| Control plane | `--glass`, `--rim`, `--sheet` | One smoked panel with a fine upper reflection and 22 px corners |
| Solid surface | `--surface`, `--surface-2` | Editors and reduced transparency |
| Primary and secondary | `--fg`, `--muted` | System sans, 16 px labels and values, 12–14 px context |
| Scene title | `.nowText h2` | 34–60 px, smaller beside compact room plans |
| Control state | `--accent`, `--accent-soft` | Mint for power and active controls |
| Keyboard focus | `--focus` | Warm outline distinct from the white selected rim |
| Adjustment | `--fill`, `--lens` | Tinted track and round specular thumb |
| Geometry | `--r`, `--hit` | 12 px scene corners, 44 px target for primary actions |

Keep typography and control geometry stable as light changes. Use a dark scrim behind labels on a scene swatch. Never encode selection in hue alone. Target 4.5:1 contrast for normal text and 3:1 for large text and control boundaries. Check against the brightest frame before release.

## Components and behavior

- **Power** uses a native button with `aria-pressed`. Keep the selected scene visible while power is off so the next state is predictable.
- **Range** pairs a native input with a label and output. Use `setFill` for the track and update the displayed unit and accessible value together. The tick marks are decorative.
- **Scene** uses a labeled button, a decorative static canvas, a check and a selected rim. The full-width Outside tile leads the two-column grid. User names remain text nodes.
- **Preview** uses one WebGL context for all thumbnails and the moving field. The context is optional. With no WebGL, show the ceiling and tinted tiles. On context loss keep the controls available.
- **Motion** follows the simulator clock. Cap field drawing at 30 fps, skip unchanged paused frames and honor the existing reduced-motion startup setting. Keep weather changes gradual and avoid lightning flashes in the decorative field.

## Scene vocabulary

The `spectra` array supplies two color stops per saved art ID. Keep these IDs stable across releases. They identify artwork independently of the current scene order or a custom name.

| ID | Scene | Stops | Primary adjustment |
| --- | --- | --- | --- |
| 6 | Outside | `oklch(74.4% 0.154 298.99)` / `oklch(89.29% 0.1241 189.46)` | Sky match blends amber toward the sky palette |
| 0 | Daylight | `oklch(91.68% 0.0943 86.66)` / `oklch(87.02% 0.0762 231.61)` | Temperature shifts the warm end toward blue |
| 1 | Afternoon | `oklch(72.51% 0.1768 41.05)` / `oklch(90.15% 0.1139 87.09)` | Weather |
| 2 | Hearth | `oklch(62.94% 0.2309 31.17)` / `oklch(80.85% 0.1589 71.65)` | Fire |
| 3 | Low tide | `oklch(57.08% 0.0981 218.09)` / `oklch(91.77% 0.1079 199.06)` | Water |
| 4 | Aurora | `oklch(62.43% 0.2314 296.45)` / `oklch(89.36% 0.1717 164.85)` | Movement |
| 5 | After hours | `oklch(50.49% 0.2298 279.03)` / `oklch(72.62% 0.1618 302.07)` | Energy |

Each scene draws its own light shape over the same staggered RGB lattice: Daylight a window wash, Afternoon leaf dapple, Hearth flame tongues, Low tide water caustics, Aurora curtains and After hours drifting pools. Outside follows the sky: sun and sky by day, twinkling stars at night, drifting clouds when overcast and rain in a storm. The scene's slider sets the shape's amount. Brightness and power drive gain. Saved Studio looks inherit an art ID and so a shape.

The field follows the simulated LEDs. Each frame `readLeds()` reads every pixel Cove computes for the ceiling view and keeps three smoothed values: how fast pixel brightness changes, brightness against its recent peak, and the average and brightest colors. The field moves at a pace set by that activity, so a steady scene (Daylight, Reading nook) is nearly still and a chase (Disco) moves fast. It dims when the LEDs dim, so Breathe and Fireplace pulse, and it takes half its color from the LEDs, so a color loop cycles. Outside keeps the sky's colors. The ceiling view is still the place to judge the effect pixel by pixel.

The shapes live between `/* shapes:start` and `/* shapes:end */`, word for word the same in Cove.html and examples.html. Each shape gets its own small program, built the first time a scene needs it. Cove reads back one small probe frame per shape and compares it with the CPU copy. A shape that fails to compile, or draws far darker or brighter than the CPU copy, falls back to the old single wave for that scene only. Only the main field animates; the scene tiles are still frames.

### Built-in scene ideas

Cove builds in the first three ideas of each group from examples.html: Candlelight, Sunrise and Reading nook (Everyday); Dinner party, Gallery white and Wine cellar (Company); Neon nights, Disco and Dance floor (Party); Holiday, Halloween and Valentine (Other). They live in `ideaLooks`, keep the art IDs and slider words from the examples page, and show under group headings below the main scenes. `spectra` holds all 30 idea palettes (art IDs 7 to 36), and `SCENE_SHAPES` holds a shape for each, so moving another idea into Cove is one row in `ideaLooks`. A save from before the ideas gains them once, at the end (`ideasVersion`). Gallery, Holiday and Halloween are new Studio palettes for three of them.

### Room switcher

The room switcher is a radio group of two glass buttons with a lit thumb that slides under the chosen room. Arrow keys, Home and End move the choice. Its buttons use `data-key`, not `data-room`, because Studio's room buttons listen on `data-room`.

## Color

Every UI color and scene palette is written in OKLCH: CSS tokens, `spectra`, the idea stops on the examples page and the Studio tints. The base values all sit inside sRGB, so an ordinary screen shows exactly what Cove showed when these were hex.

On a wide-gamut screen, `@media (color-gamut:p3)` swaps in widened tokens, and the WebGL field and tiles draw in Display P3 (`drawingBufferColorSpace` and 2D canvases with `colorSpace:'display-p3'`). Widening is `OK.widen()`: keep lightness and hue, and scale chroma by how much further P3 reaches than sRGB at that lightness and hue. A color at the edge of sRGB moves to the edge of P3; a pastel moves the same share of the way. The palettes stay sRGB in the code and are widened at draw time, so the shader math and the contrast report are unchanged.

The `OK` helper lives between `/* color:start` and `/* color:end */` in both files and must stay identical. Mix with `color-mix(in oklab, …)`, not `in oklch`, for neutrals and fades to transparent. Glow, halo and the brightness fill come from the `--glow`, `--halo` and `--warm` tokens. To change a token, edit the base value, then set the P3 value to `OK.css(base, true)`; `test/color.test.js` fails until they agree.

To add a scene, append its palette, assign its stable art ID, add its shape to `SCENE_SHAPES`, choose a meaningful macro and test its endpoints. Keep any new shader inputs read-only with respect to lighting state. Do not bind effect parameters to CSS colors.

## Verification

Run `node test/examples.test.js`, `node test/examples-motif.test.js` and `node test/examples-dom.test.js` to check that the examples still match Cove's tokens, shader, palettes and render logic, and that every section builds. The first also reports scene tiles whose label falls below 4.5:1 on part of its area, using a CPU copy of the shader. The light-shape GLSL is written as plain float code so `node test/motif-glsl.cjs --write` can rebuild its CPU copy; run that after editing `MOTIF_GLSL`, and the motif test fails if you forget.

Run `node test/cove-shapes.test.js` to check that Cove and the examples share the shapes, each scene and built-in idea draws its own, Outside follows the sky, a failing shape falls back to the wave, the field follows the LED readout and the room switcher works from the keyboard. After editing `MOTIF_GLSL`, run `node test/motif-glsl.cjs --write`; it rebuilds the CPU copy in both files.

Run `node test/color.test.js` to check that every color is OKLCH, base colors fit sRGB, the palettes still match their old sRGB values and the P3 values are the widened tokens. `sh test/run.sh` runs every test.

Run `node check-glass.cjs` from this directory for JavaScript syntax and rendering inputs using a mock WebGL API. This does not compile GLSL or measure visual quality.

Before merging, inspect 320, 390 and 1024 px widths in a WebGL browser. Check long scene names, focus visibility, clipping, the brightest point of each wave, and keyboard range adjustment. Pause and change a value. Switch to the ceiling, open Studio and return. Confirm the saved scene and brightness survive reload. Try a sample storm and offline weather. Repeat with reduced motion and WebGL disabled. On a Mac, compare a P3 display with an sRGB one: the palettes should be richer on P3 and the same as before on sRGB.
