# Bench test video

A 4½ minute video that shows how to bench test one reel, from a bare power supply to one minute of full white. It follows step 4 of the [single-coffer build guide](../single-coffer/cove-lights.html).

![The finished bench](frames/00a.jpg)

| File | What it is |
| --- | --- |
| [bench-test.mp4](bench-test.mp4) | The video. GitHub does not play it in the page, so download it. 1080p, no sound: every instruction is on screen. It has a chapter per step. |
| [index.html](index.html) | A player that stops after each step, with a Next step button. Open it from this folder. |
| [STORYBOARD.md](STORYBOARD.md) | The storyboard and script: every picture with its caption. |
| [bench-test.vtt](bench-test.vtt) | The captions as text. |

Every picture has a sign in the top right corner: UNPLUGGED or LIVE. It follows the plug in the 3D scene, so it cannot disagree with the picture. Wires go on only while the plug is out.

## Check these on your own parts

The video says so where it matters, but these come from the sellers' photos or could not be confirmed:

- **Plug colors:** the reel's red, green, blue and white meet the pigtail's blue, red, green and black. Trace each wire with the meter, as step 7 shows. After that step the video draws the pigtail gray, so nobody wires it by color.
- **Cord colors:** the video shows black, white and green. A cord can also have brown, blue and green with yellow.
- **Terminal cover:** the seller's photos of the supply show none.
- **Loose red and white pair:** the seller's photo shows one at the reel's input end. Yours may not have it.
- **Fuse holders and lever nuts:** drawn as generic parts.
- **ESP32 board:** it covers the green data screws in QuinLED's top view, so step 8 lifts it off and puts it back.

## Where each fact comes from

| Fact | Source |
| --- | --- |
| Supply size, terminal order (L, N, ground, 3 × –V, 3 × +V), 115/230 V switch | [Mean Well LRS-350 specification](https://display.meanwell.com/Upload/PDF/LRS-350/LRS-350-SPEC.PDF) |
| Where the switch and green light sit | [Seller's page and photos](https://www.superlightingled.com/mean-well-lrs35024-dc24v-350watt-146a-ul-certification-ac110220-volt-switching-power-supply-for-led-strip-lights-lighting-p-227.html) |
| Dig-Quad v4 layout, LED1 to LED4 order, MAIN and VEXT blocks, LED1 on GPIO 2 | [QuinLED v4 pinout guide](https://quinled.info/quinled-dig-quad-pinout-guide/) and its top view |
| ESP32 board: lifts out, goes back with the antenna sticking out | [QuinLED WLED manual](https://quinled.info/2020/02/11/pre-assembled-quinled-dig-uno-wled-manual/) (written for earlier boards) |
| Strip pads, arrows and reel wire colors | [Strip page and photos](https://www.superlightingled.com/dc24v-ws2805-rgb-cct-addressable-cob-led-strip-breakpoint-resume-p-6246.html) |
| Pigtail wire colors and slot order | [Pigtail page and photos](https://www.superlightingled.com/4-pin-jst-sm-connector-led-power-male-to-female-sm-wire-cable-adapter-for-3528-5050-led-light-strip-p-3911.html) |
| WLED menu and field names, and how the per-output limiter works | WLED 16.0.1 source, [settings page](https://github.com/wled/WLED/blob/v16.0.1/wled00/data/settings_leds.htm) and [limiter](https://github.com/wled/WLED/blob/v16.0.1/wled00/bus_manager.cpp) |
| Test order, fuses, 70 pixels, 3,000 mA, 77 mA per LED, backup data to ground | [Single-coffer guide](../single-coffer/cove-lights.html), step 4 |

WLED 16.0.1 calls the menu item **LED & Hardware**. Older versions call it LED Preferences.

## Change it and render it again

The parts are original 3D models, drawn in Blender. Logos are left off.

| File | What to edit |
| --- | --- |
| `script.py` | Steps, captions, timing, cameras and labels |
| `wiring.py` | Which wire goes where, terminal order, fuses, colors |
| `scene.py` | The 3D models and how they move |
| `make.py` | Drawing over the picture, rendering, the storyboard |
| `test_video.py` | Checks on the wiring and the script |

```sh
python3.13 -m venv .venv && . .venv/bin/activate
pip install bpy pillow
python -m unittest test_video.py      # wiring and script checks
python make.py --storyboard           # one picture per caption, in frames/
python make.py                        # the whole video (needs ffmpeg)
```

`bpy` is Blender as a Python module, and each release fits one Python version. Rendered pictures are kept in `work/`, which git ignores, so a second run only draws what changed.

The checks fail if 24 V could reach a data or ground pad, if a +V feed has no fuse, if a wire or part moves while the bench is live, if the strip is wired before the WLED limit is set, or if a drawn wire misses its terminal.

The fonts in `fonts/` are Archivo, Source Sans 3 and IBM Plex Mono, under the SIL Open Font License.
