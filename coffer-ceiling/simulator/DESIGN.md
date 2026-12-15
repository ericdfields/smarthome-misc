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
| 6 | Outside | #BA94FF / #66F6ED | Sky match blends amber toward the sky palette |
| 0 | Daylight | #FFE09A / #A1DEFE | Temperature shifts the warm end toward blue |
| 1 | Afternoon | #FF7944 / #FFDA83 | Weather |
| 2 | Hearth | #F53318 / #FFAD32 | Fire |
| 3 | Low tide | #15859E / #83FAFF | Water |
| 4 | Aurora | #995BFF / #45FFBF | Movement |
| 5 | After hours | #5342E2 / #BA8BFA | Energy |

The fragment shader bends a staggered RGB lattice beneath a broad crest and a softer secondary band. Brightness and power drive gain. The macro changes drift and curvature. Outside also reads solar altitude, cloud cover and storm state from the existing sky model. Its reference tile stays recognizable while the large field changes. Saved Studio looks inherit an art ID. Use the ceiling view to judge their actual simulated effects.

To add a scene, append its palette, assign its stable art ID, choose a meaningful macro and test its endpoints. Keep any new shader inputs read-only with respect to lighting state. Do not bind effect parameters to CSS colors.

## Verification

Run `node test/examples.test.js`, `node test/examples-motif.test.js` and `node test/examples-dom.test.js` to check that the examples still match Cove's tokens, shader, palettes and render logic, and that every section builds. The first also reports scene tiles whose label falls below 4.5:1 on part of its area, using a CPU copy of the shader. The light-shape GLSL is written as plain float code so `node test/motif-glsl.cjs --write` can rebuild its CPU copy; run that after editing `MOTIF_GLSL`, and the motif test fails if you forget.

Run `node check-glass.cjs` from this directory for JavaScript syntax and rendering inputs using a mock WebGL API. This does not compile GLSL or measure visual quality.

Before merging, inspect 320, 390 and 1024 px widths in a WebGL browser. Check long scene names, focus visibility, clipping, the brightest point of each wave, and keyboard range adjustment. Pause and change a value. Switch to the ceiling, open Studio and return. Confirm the saved scene and brightness survive reload. Try a sample storm and offline weather. Repeat with reduced motion and WebGL disabled.
