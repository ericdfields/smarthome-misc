# Coffer ceiling cove lights

Replace failing cove LED strips with addressable lights that run animations, in two rooms:

- **Single-coffer room:** one coffer, 3.20 × 2.96 m opening, 0.30 m deep (phone LiDAR scan, ±2–5 cm). Built first.
- **2×2 room:** four coffers, each about 2 × 1.9 m, cove 0.10–0.13 m deep (rescan sizes: TL 2.01 × 1.87, TR 1.97 × 1.82, BL 2.01 × ~1.90, BR 1.97 × 1.84 m).

Tape every side before you cut strip. The scans are not exact.

## System

| Part | Choice |
| --- | --- |
| Strip | 24V WS2805 RGBCCT COB, 15 mm, 14 pixels/m, 26 W/m max (SuperLightingLED FCOB-24V-ARGBCCT-W15) |
| Controller | QuinLED Dig-Quad v4 running WLED 0.15 or later (WS2805 support) |
| Supply | Mean Well LRS-350-24, one per Dig-Quad |
| Protection | 4 A blade fuse per run, 3 A for each Dig-Quad; WLED limits each output to 3,000 mA, with mA/LED set to 77 |
| 120V side | Plug-in cord for the bench test. Hardwired by an electrician in the final install ([what it needs](single-coffer/plan.md#hardwire-the-supply)) |
| Joins | Single-coffer room: no soldering, JST-SM pigtails and WAGO 221-413 lever nuts to 18/4 cable. 2×2 room: one soldered corner jumper per run |
| Control | WLED presets and playlists; Home Assistant on the Mac Studio; HomeKit through the HA bridge (color and brightness only, not effects) |

Single-coffer room: one output per side, fed from corners A and C, about 170 pixels.
2×2 room: about 420–450 pixels on two Dig-Quads.

## Files

| Path | What it is |
| --- | --- |
| [single-coffer/plan.md](single-coffer/plan.md) | Plan and shopping list for the single-coffer room |
| [single-coffer/cove-lights.html](single-coffer/cove-lights.html) | Step-by-step build page. Enter taped sides and it recomputes pixels, strip lengths and checks. |
| [single-coffer/cove-lights.pdf](single-coffer/cove-lights.pdf) | Print version of the build page |
| [bench-test-video/](bench-test-video/) | Bench test assembly video: storyboard, 3D scene sources, checks and a step-by-step player |
| [single-coffer/wall-to-pixel.html](single-coffer/wall-to-pixel.html) | Wall to pixel: a plain-language guide to how the system works, from the outlet to each LED's color. Has a corner B inspector (isometric coffer with layers, chase, output-order check, your own group counts, a copyable settings summary and `#inspect?…` links), a pixel step-through and a color mixer. |
| [single-coffer/wall-to-pixel-experience.md](single-coffer/wall-to-pixel-experience.md) | Experience brief for the Wall to Pixel guide, with its release checks |
| [single-coffer/test/](single-coffer/test/) | Checks for the guide's mapping model and page |
| [four-coffer/plan.md](four-coffer/plan.md) | Plan and supply list for the 2×2 room |
| [simulator/coffer-cove-simulator.html](simulator/coffer-cove-simulator.html) | Coffer Cove Simulator: WLED-style control panel that previews effects on both rooms at scan size |
| [simulator/Cove.html](simulator/Cove.html) | Cove: the everyday control app, with the Cove glass design system ([DESIGN.md](simulator/DESIGN.md)) |
| [simulator/examples.html](simulator/examples.html) | Cove glass examples: 139 live examples of the palettes, Outside sky, 30 new scene ideas, every control state and room screens at phone to desktop widths, with a switch between Cove's shader and proposed per-scene light shapes |
| [simulator/test/](simulator/test/) | Headless checks for the simulator |
| [live-preview/](live-preview/) | Plays the simulator's effects live on a WLED strip from a computer, for bench tests |
| [animation-plan.md](animation-plan.md) | Animation and performance plan: Mac-off WLED playback, effects in order of cost, and ESP32 frame-rate benchmarks |

The plans are exports of the live docs. Prices in them were read in Nov–Dec 2026 and will drift.

## Simulator

Open `simulator/coffer-cove-simulator.html` in a browser. It needs no build step.

- Pick a room, then a 1D or 2D effect, palette, speed and intensity, as in WLED.
- 2D effects (Color blob, Ripples, Aurora, Sunbeam, Two-body orbit, Spanning field) run on one shared field over the whole 2×2 ceiling by default. A toggle switches to one field per coffer.
- **Show field** draws the 2D field over the ceiling. It starts off.
- **Underwater light** effects show light thrown up by moving water: Pool caustics, Sunlit shallows, Slow swell, Moonlit deep, Kelp forest and Neon lagoon. Each runs a small wave model over the coffer: ripples spread, reflect off the walls and interfere, and the bright lines come from tracing light through the moving surface. Tap the ceiling to drop a ripple. Each has a preset.
- **Looks from the animation plan:** Overlapping waves, Breathing white, Fireplace, Afternoon sun, Three-body orbit, Storm and Smoothed bands, each with a preset. Smoothed bands has a Stop the music button so you can see it settle to steady light.
- **Fluid motion:** Ink swirl and Smoke drift run a small stable-fluids simulation (velocity, pressure solve, vorticity confinement, dye carried by the flow) on a grid of about 7 cm cells. Tap the ceiling to stir. Like the underwater effects, they are browser references, not ESP32 code.
- Effects and presets are grouped by when you'd use them: Everyday, Company (guests over), Party and Other (wake-up and strip checks). On the Effects tab, the group buttons filter the list.

### WLED notes for the real build

- A 2D effect on a ring of cove pixels needs a `ledmap.json` with `map`, `width` and `height`. Use `-1` for grid cells with no pixel.
- For more than one map, name them `ledmap1.json`, `ledmap2.json` and so on, and pick one in a preset with `"ledmap": n`.
- Close WLED matches for the simulator's 2D effects: Metaballs (154), Noise2D (146), Soap (125), Plasma Ball (178).
- WLED has no exact match for the underwater effects. Start from Pacifica (101) and Lake (75) for slow water, and Noise2D, Soap or Distortion Waves (124) with a blue-green palette for the light webs, then tune on the first reel.

### Run the checks

```sh
simulator/test/run.sh
```

The script copies the page's script into `page.js`, checks its syntax, then runs each `*.test.js` file with Node 18 or later. The checks stub the browser, step every effect, and look for NaN values, dark frames and slow frames. They do not replace a look in a real browser.

For the Wall to Pixel guide:

```sh
node --test single-coffer/test/*.test.js
node single-coffer/test/layout-check.cjs   # needs Playwright and its Chromium
```

The first runs the brief's release checks against the mapping model in the page (all 170 positions, the four corners, edited counts, reversal) and checks the page's links. The second loads the page in headless Chromium at 320, 375 and 1024 px. Checking on a real iPhone is still a separate step.

## Status

- Plans done for both rooms. The step-by-step build page covers the single-coffer room.
- Single-coffer test kit ordered in December 2026. Next: bench test one reel (build step 4), then buy the other reels and the strip clips.
