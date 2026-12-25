# Coffer ceiling LED retrofit: plan and supply list


This plan replaces the failing cove strips in 4 coffers with 24V addressable RGBCCT COB strip. Each coffer gets two runs from one feed corner, driven by two QuinLED Dig-Quads running WLED. It uses the same strip, controller and power supply as the [single-coffer plan](../single-coffer/plan.md), so both rooms share spares. Phase 1 is a survey. Every later phase branches on what the survey finds.

**Short version:** 8 reels of strip, 2 Dig-Quads, 2 Mean Well LRS-350-24 supplies. About 430 pixels. No power injection. About $750–870 before shipping.

**What the photo shows:** 4 square coffers in a 2x2 grid. Each has 2 recessed cans and a cove strip in the lip. The two lower coffers glow warm white with dark gaps. The upper-left coffer shows one lit side. The upper-right coffer looks dark. An access panel sits near the bottom edge of the photo.

**What the rescan shows:**

| Coffer | Size | Imperial (about) | Perimeter |
| --- | --- | --- | --- |
| Top-left | 2.01 × 1.87 m | 6'7" × 6'2" | 7.76 m |
| Top-right | 1.97 × 1.82 m | 6'6" × 6'0" | 7.58 m |
| Bottom-left | 2.01 × about 1.90 m | 6'7" × 6'3" | 7.82 m |
| Bottom-right | 1.97 × 1.84 m | 6'6" × 6'0" | 7.62 m |
| Depth | 0.10–0.13 m | 4–5" |  |
| Total, 4 coffers |  | about 101 ft | about 30.8 m |

The rescan caught all 4 coffers. The bottom-left short side is approximate. Phone LiDAR is accurate to about ±2–5 cm. Tape-measure every side before you cut strip.

## Phase 1: Survey the ceiling

The survey answers three questions. How much strip do you need? Can you reuse the old wires? Is there room for aluminum channel?

### Measure each coffer

1. **Cove run:** Measure the inside perimeter of the lip where the strip sits, all four sides. Add 5 cm per corner for slack.
2. **Ledge width:** Measure the flat surface the strip sits on. The picked strip is 15 mm wide, so bare strip needs at least 16 mm. Channel needs about 20–23 mm.
3. **Lip depth:** Measure from the lip edge up to the cove ceiling. Deeper lips hide the strip better and need a diffuser less.
4. **Mounting face:** Note if the old strip faces up, faces in, or sits on an angle.
5. **Corners:** Note square inside corners, mitered molding, or anything that blocks a smooth run.
6. **Home-run distance:** Estimate the wire length from each coffer to the place the new controller and power supply will go.

### Find the existing drivers and feeds

1. **Switch:** Read the model on the wall dimmer or switch for the cove circuit. It tells you the dimming type the old driver uses.
2. **Where to look:** Check the attic above, the access panel in the photo, nearby closets, the basement below, behind wall plates near the switch, and inside the coffer lips. Some installers tuck small drivers in the cove.
3. **Old strip:** Peel back one end at a failing coffer. Read the voltage printed on the strip (12V or 24V). Count the pads. 2 pads means single color. 3 pads with a DI/DO mark means addressable. 4–6 pads means RGB, CCT or RGBCCT, not addressable.
4. **Driver label:** Record input voltage, output voltage, watts, and dimming type (triac/ELV, 0–10V, or a PWM remote).

### Test with a multimeter

Turn the breaker off before you touch anything on the 120V side. The 12V/24V DC side is safe to probe with the lights on.

1. **At each coffer feed:** Set the meter to DC volts and measure across the feed wires. Full voltage is normal. 0V means a broken feed or a dead driver. A low reading (for example 18V on a 24V system) means voltage drop or a failing driver.
2. **At the driver output:** Good at the driver but bad at the coffer means a wire fault. Bad at the driver means the driver failed.
3. **Map the wires:** With power off, use continuity mode (or a tone probe kit) to match each wire end at the driver to its coffer. Label both ends.
4. **At a dark section:** Measure across the strip pads before and after the dark part. Voltage present but no light means failed LEDs or a cracked trace. No voltage means a break upstream, often at a corner joint.

### Survey worksheet

Fill one row per coffer. Type into the cells.

| Coffer | Cove run (m) | Ledge width (mm) | Lip depth (mm) | Old strip (V, pads) | Feed wire (gauge, conductors) | Voltage at feed | Home run to controller (m) | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Upper left |  |  |  |  |  |  |  |  |
| Upper right |  |  |  |  |  |  |  |  |
| Lower left |  |  |  |  |  |  |  |  |
| Lower right |  |  |  |  |  |  |  |  |

| Driver | Location | Output (V, W) | Dimming type | Feeds which coffers |
| --- | --- | --- | --- | --- |
| Driver 1 |  |  |  |  |
| Driver 2 |  |  |  |  |

**Worked example used below:** the rescan, with sides of about 1.8–2.0 m and 7.6–7.8 m of strip per coffer, about 31 m in all.

## How addressable to go

**Pick: 24V WS2805 RGBCCT COB strip, about 14 pixels per meter (7.1 cm pixels).** That gives about 106–110 pixels per coffer and about 430 in the room. Every pixel has its own red, green, blue, warm white and cool white (2700K–6500K). It is dotless, it runs WLED animations, and 24V keeps voltage drop small on each run of under 4 m.

A cove throws light up and onto the ceiling, so the bounce blurs anything finer than a few centimeters. Finer pitch costs more power wiring and buys little you can see here.

| Option | Pixel size | Pixels per 7.7 m coffer | Whites | Look | Price per 5 m | Trade-off |
| --- | --- | --- | --- | --- | --- | --- |
| **24V WS2805 RGBCCT COB** ([SuperLightingLED](https://www.superlightingled.com/dc24v-ws2805-rgb-cct-addressable-cob-led-strip-breakpoint-resume-p-6246.html)) | 7.1 cm | about 108 | Warm + cool, 2700K–6500K | Dotless | $43.98 | Best balance. 26 W/m max, 15 mm wide. |
| 24V WS2805 RGBCCT SMD, 84 LED/m ([BTF-Lighting](https://www.btf-lighting.com/products/ws2805-rgbcct-addressable-84led-dc24v-led-strip)) | 8.3 cm | about 93 | 3000K + 6500K | SMD, some dotting | $27.99 | Cheapest RGBCCT. Use a deep diffuser channel. |
| 24V FW1906 / dual-WS2811 RGBCCT COB ([BTF-Lighting](https://www.btf-lighting.com/products/fcob-ws2811-dual-ic-rgbcct-addressable-led-strip-dc24v-960leds)) | 6.3 cm | about 122 | 3000K + 6000K | Dotless | $49.39 | Chip wiring is not documented, so test it in WLED first. |
| 24V WS2814F RGBW COB ([SuperLightingLED](https://www.superlightingled.com/24-volt-addressable-rgbw-led-cob-light-strip-ultra-bright-784ledsm-p-5684.html)) | 7.1 cm | about 108 | One white only | Dotless | Not shown on page | Loses the warm/cool blend. |
| 12V SK6812 RGBW, 60 LED/m ([BTF-Lighting](https://www.btf-lighting.com/products/12v-sk6812-60leds-individually-addressable-rgbw-strip)) | 1.7 cm | about 460 | One white, pick 2700–3000K | SMD, dots show | $39.99 | Highest resolution. 12V needs power at both ends of every run. |

The WS2805 COB price is from the single-coffer plan, read 2026-11-24. The other prices were read 2026-11-15.

**How addressable can it get?** Per LED, with 12V SK6812 RGBW at 1.7 cm pixels. That is the ceiling for this room. It costs you the warm/cool white blend and adds dot scalloping on the ceiling. Choose it only if fine chase and sparkle effects matter more than a smooth white wash.

WLED supports WS2805 and FW1906 as 5-channel RGBCCT and WS2814 as RGBW ([WLED compatible strips](https://kno.wled.ge/basics/compatible-led-strips/)). Use WLED 0.15 or newer. Older vendor manuals still say WS2805 does not work with WLED. Buy one roll first and test it on the controller before you buy the rest.

The WS2805 strip has a backup data line. Follow its wiring sheet at the input end, usually backup data tied to ground at the first pixel. You still need only 3 conductors per home run: 24V, ground and data.

## Control stack

Two [QuinLED Dig-Quads](https://quinled.info/quinled-dig-quad) running WLED drive the room. Each one drives 2 coffers, one output per run, and every pixel is programmable. You need two for the 8 outputs and the power split, not for pixel count. About 215 pixels per controller is a light load. QuinLED suggests up to 500–600 pixels per output and 2,400 per Dig-Quad ([QuinLED pixel limits](https://quinled.info/2021/03/23/max-amount-of-addressable-leds/)), so each ESP32 runs at well over 100 frames per second.

| Layer | What you get | How to set it up |
| --- | --- | --- |
| Effects | 100+ built-in effects and palettes, per coffer or across the room | One segment per coffer, spanning its 2 outputs. For room-wide chases, sync the two controllers or drive both from xLights. |
| Sync | All 4 coffers stay in step across both controllers | Turn on WLED UDP sync on both controllers: one sends, one receives. For frame-exact room-wide shows, send xLights to both over DDP. That needs the Mac on while the show plays, so keep it for occasional shows ([animation plan](../animation-plan.md#6-extend-to-the-four-coffer-room)). |
| Presets and playlists | Saved scenes and timed scene loops | Save warm white, task white and color scenes. Chain them in a playlist. |
| Schedules | Lights change on time or at sunset | WLED **Time & Macros**: set your location, then sunset warm white and a midnight off. |
| Home Assistant | Each coffer as a light, presets as a list, automations | The WLED integration finds both controllers on its own. Group them as one room light. Test that warm and cool white respond before you build automations. |
| Custom shows | Frame-by-frame sequences, music-timed shows | Design in [xLights](https://learn.adafruit.com/lighting-led-nets-with-wled-and-xlights). Send to WLED over DDP or E1.31. Map each coffer as one prop. The Mac stays on while a show plays. |
| Audio-reactive | Lights move to music in the room | Fit the on-board mic option on one Dig-Quad. Turn on Audio Reactive in WLED, and use its audio sync to share the sound with the other controller. |
| Wall control | A physical button where the old dimmer was | Option 1: a momentary button wired to a Dig-Quad input, mapped to presets (tap = on/off, hold = next preset). Option 2: a Zigbee scene button through Home Assistant. |
| Network | Steady streaming for xLights shows | Add an Ethernet board to each Dig-Quad. Wi-Fi is fine for everyday use. |

Order the Dig-Quad as revision v4r1 or newer. QuinLED says v4r1 fixes a 24V problem in the earlier revision ([QuinLED shop](https://quinled.shop/product/dig-quad/)).

## Size it from your measurements

Plug your survey numbers into these. The worked example uses the rescan (7.6–7.8 m per coffer, 2 runs of about 3.9 m each) and the picked strip at 26 W/m maximum.

| Quantity | Formula | Worked example |
| --- | --- | --- |
| Strip per run | half the coffer perimeter + 5 cm for its corner jumper | about 3.85–3.95 m |
| Strip per coffer | 2 runs | 7.6–7.8 m |
| Total strip | one 5 m reel per run, so no splices | 8 reels (40 m for about 31 m of cove; each reel leaves about 1 m spare) |
| Pixels per run | run length ÷ pixel length (0.0714 m) | 53–55 |
| Pixels per coffer / room | 2 runs / 8 runs | 106–110 / about 430 |
| Max power per run | run length × 26 W/m | about 99–102 W uncapped; 72 W at the 3 A cap |
| Max power per coffer / room | 2 runs / 8 runs | 197–203 W / about 800 W uncapped |
| Power per controller | sum of its 4 output caps × 24V | 4 × 3 A = 12 A; 12 A × 24V = 288 W, inside one 350 W supply |
| Fuse per run | WLED current cap per output × 1.25, rounded up | 3 A cap → 4 A fuse |

Cap each output at 3,000 mA in WLED. That keeps each run near 72 W and keeps voltage drop small on 18 AWG. The four outputs then add up to 12 A, about 288 W, inside one 350 W supply. Do not raise the caps to 4,000 mA. WLED uses either per-output limits or one total limit, not both, so four 4,000 mA outputs would allow 16 A from a 14.6 A supply.

WLED estimates current from its mA/LED setting. It does not measure it. Set mA/LED to **Custom, 77** for this strip (26 W/m ÷ 14 pixels ÷ 24 V). The default of 55 lets more current through than the limit says. You will rarely notice the caps, because full white on all five channels is far brighter than a cove needs.

**Power layout:** one LRS-350-24 per controller. Each supply feeds 4 fused runs, which is 2 coffers. If one supply fails, the other half of the room stays lit.

The pasted plan's 700–900 W and two 400–500 W supplies were sized for 50 m of strip. At about 31 m the uncapped peak is about 800 W, but the WLED caps hold the room near 575 W, so two 350 W supplies cover it.

## System diagram

This assumes ideal wiring: supplies and controllers in one central spot, with a short home run to corner A of each coffer.

_Diagram not exported: system wiring · 2 supplies, 8 fused runs, 2 controllers. See the online doc._

The two halves of the room are the same. In each half, one supply feeds 4 runs through 4 A fuses, 2 runs per coffer, and one Dig-Quad sends data to the same 4 runs. Every ground connects, so the data signal shares one reference. UDP sync keeps the two halves in step.

## Phase 2: Pick the wiring path

The survey picks one of three paths. Addressable strip needs a data wire beside the 24V pair, so a 2-wire feed alone is never enough.

| Survey finds | Path | What you buy |
| --- | --- | --- |
| Drivers reachable, 2 old feeds per coffer with 3+ conductors each, 18 AWG or heavier, intact | **A. Reuse feeds.** Put the controllers and power supplies where the old drivers were. Each run needs its own feed: 2 conductors for 24V and 1 for data. | No new home-run cable |
| Feeds are 2-wire, damaged, or drivers sit behind sealed drywall | **B. New home runs.** Put the controllers and power supplies in the attic or a closet near the center beam. Pull one 4-conductor cable to each run, 2 per coffer, ending at corner A. | One 16/4 or 18/4 in-wall cable per run, 8 in all |
| You only want warm white back | **C. Like-for-like.** Keep the old drivers. Swap in plain COB strip of the same voltage. | Strip only. Skip the controller. |

**Wire gauge per home run** (about 4 m of strip, capped at 4 A at 24V):

- Up to 6 m: 18 AWG.
- 6 to 10 m: 16 AWG.
- Over 10 m: 14 AWG, or move the power supply closer.

**Data line length:** keep each data run under about 10 m. Over that, add a short sacrificial pixel near the controller or a differential (RS-485) data extender at each end.

## Phase 3: Remove and prep

1. Turn off the cove circuit at the breaker. Leave it off until the new wiring is done.
2. Take photos of each coffer and each driver before you disconnect anything.
3. Peel out the old strip. Cut it at the feed and leave 15 cm of the old feed wire for now.
4. Remove old adhesive with a plastic scraper and isopropyl alcohol. Let it dry.
5. Pull or fish new cable now if you chose path B. Label both ends with the coffer name.

## Phase 4: Mount the channel and handle corners

1. Cut aluminum channel to each side of the cove. Leave a 10–15 mm gap at each corner. The cove is only 11–13 cm deep, so the light has a short throw. Before you buy all the channel, light a test piece in place and look from each corner of the room. If you see the strip or bright hot spots, use a 45° angled channel aimed at the ceiling.
2. Fix the channel with its clips and small screws. Tape alone sags over time on painted drywall.
3. Clean the inside of the channel with alcohol.
4. Do not fold COB strip at the corners. Each coffer has 2 runs: run 1 goes from corner A to B to C, and run 2 goes from A to D to C. Cut the strip at its marked cut line at B and at D. Bridge each with a short jumper of 4-conductor wire, about 5 cm, soldered pad to pad. Match every pad: 24V, data, backup data and ground. Corners A and C need no jumper.
5. Start both runs at corner A, the inner corner nearest the center beam, where the feeds arrive. Note which way the arrows on the strip point. Data must flow away from corner A on both runs.
6. Snap on the diffuser after the test in Phase 8.

## Phase 5: Wire each coffer

1. At corner A, solder or clamp a feed to each run's input end: 24V, data, ground.
2. Each run is about 4 m, so it needs no second power feed. If a measured run comes out over 5 m, add 24V and ground at its far end. Never connect the data wire at the far end.
3. Leave both run ends open at corner C, a few millimeters apart. Cover their pads with heat-shrink.
4. Feed each run's 24V straight from its half's power supply through its own 4 A fuse. Take only data and ground from the Dig-Quad. Power each Dig-Quad from its supply through a separate 3 A fuse. Its on-board fuses are shared by pairs of outputs, so they do not protect each run alone.
5. Tie each power supply's ground to its controller's ground, and tie the two halves' grounds together. Data needs a shared ground to work.

## Phase 6: Place the controller and power supply

1. Mount both controllers and both power supplies in a dry, vented spot you can reach later: attic platform, closet, or a utility space.
2. Keep the power supply's 120V input on an always-on circuit. A wall dimmer on the power supply input will damage it and will reboot WLED.
3. Replace the old cove dimmer with a blank plate, a plain switch left on, or a smart button that talks to WLED.
4. Set each supply's 115/230 V input switch to **115** before it gets power for the first time.
5. Hardwire both supplies in the final install. The needs and the electrician's decisions are the same as in the [single-coffer plan](../single-coffer/plan.md#hardwire-the-supply). Ask before you buy these two supplies or the ceiling cable.

## Phase 7: Set up WLED

1. Power each controller alone, without strips. Join its Wi-Fi hotspot and add your home network. Give the two controllers names you can tell apart.
2. On each Dig-Quad, open **Config > LED Preferences**. Add 4 outputs, one per run, with the measured pixel count for each run (about 54). Set the LED type to WS2805 and the GPIO for each output. Tick Reverse on outputs 2 and 4, so each coffer reads as one ring from A around to A.
3. Turn on the brightness limiter and tick **Use per-output limiter**. On each output, set mA/LED to **Custom, 77** and the limit to **3,000 mA**. WLED has no separate total limit in this mode.
4. Make one segment per coffer: outputs 1–2 and outputs 3–4 on each controller. Name them Upper left, Upper right, Lower left, Lower right.
5. Turn on UDP sync on both controllers. Then save presets: warm white for daily use, a full-white task preset, and a few color scenes.

## Phase 8: Test before you close up

1. Bench test every roll before you cut it, in the order of [build step 4](../single-coffer/cove-lights.html#step-4). Set the WLED limits first, then run it for one minute at full white and look for dark pixels.
2. After install, run each coffer at full white for 30 minutes.
3. Measure voltage at corner C, the far end of each run. Aim for 22.5V or more on a 24V system. Lower means the home run needs heavier wire.
4. Touch the channel. Warm is fine. Too hot to hold means the strip is overdriven: lower the brightness limiter.
5. Snap on the diffusers.

## Supply list

Quantities follow your survey. The example column uses the rescan (7.6–7.8 m per coffer) and Path B wiring. Strip and cable prices were read 2026-11-24, the rest 2026-11-15. "Est." marks my estimate where no page price was readable.

### Survey tools (buy first)

| Item | Spec | Qty | Approx. price | Link |
| --- | --- | --- | --- | --- |
| Digital multimeter | DC volts and continuity | 1 | Est. $25–40 | Any hardware store |
| Tone and probe kit | Traces wires through walls | 1 | Est. $25–35 | Any hardware store |
| Non-contact voltage tester | Confirms 120V is off | 1 | Est. $15 | Any hardware store |

### Lighting parts

| Item | Spec | Qty: formula → example | Approx. price | Link |
| --- | --- | --- | --- | --- |
| LED strip | 24V WS2805 RGBCCT COB, 2700K–6500K, 15 mm, 5 m reel, IP20 | One 5 m reel per run → 8 reels. Buy 1 first and test. | $43.98 per reel (sale price) | [SuperLightingLED](https://www.superlightingled.com/dc24v-ws2805-rgb-cct-addressable-cob-led-strip-breakpoint-resume-p-6246.html) |
| Controller | QuinLED Dig-Quad, pre-assembled, revision v4r1 or newer | 2 (one per 2 coffers) | $47.00 each | [QuinLED buy list](https://quinled.shop/product/dig-quad/) |
| Controller add-ons | Dig-Quad Ethernet board and microphone option | Ethernet: 1 per controller. Mic: 1. | Not verified | [QuinLED Dig-Quad](https://quinled.info/quinled-dig-quad) |
| Power supply | Mean Well LRS-350-24: 24V, 14.6A, 350W, UL 62368-1 | 2 (one per controller) | $34.81 each | [TRC Electronics](https://trcelectronics.com/products/mean-well-lrs-350-24) |
| Fuses | Inline ATO blade fuse holder, 16 AWG, plus 4 A fuses for the runs and 3 A for the Dig-Quads | 10 holders (8 runs, 2 Dig-Quads); 16 of 4 A and 4 of 3 A, half of them spares | Est. $30 total | Any auto parts store |
| Aluminum channel | Inner width 16 mm or more for 15 mm strip, frosted diffuser, clips, end caps | total cove run ÷ channel length → about 31 m (sixteen 2 m lengths) | Est. $8–15 per 2 m | Pick after you measure the ledge |
| Home-run cable (Path B) | 18/4 CL2 in-wall rated (pending the electrician's review); 16/4 for runs over 6 m | sum of 8 home runs + 10% → one spool | $62.89 | [Monoprice 18/4 CL2](https://www.monoprice.com/Product?p_id=4043) |
| Corner jumpers | 4-conductor 20 AWG silicone wire: 24V, data, backup data, ground | 1 per run at corner B or D, 5 cm each → 8 jumpers, under 1 m | Est. $10 | Any electronics supplier |
| Wall button | Momentary Decora-style push button, low voltage | 1 | Est. $10–15 | Any hardware store |

### Shop supplies

Solder and flux, heat-shrink tubing (assorted), 99% isopropyl alcohol, plastic scraper, wire labels, cable staples for low-voltage wire, small screws for channel clips.

**Rough total:** about $750–870 before shipping, strip included. That is 8 reels ($352), 2 Dig-Quads ($94), 2 supplies ($70), channel ($128–240), cable ($63), and fuses, jumpers and the button (about $55). The Ethernet and mic add-ons are extra.

## Safety

- Turn off the breaker before you touch any 120V wiring or an old driver's input. Test it dead with a non-contact tester.
- Use only UL-listed (or ETL-listed) power supplies. A fuse does not make an output Class 2. The electrician confirms whether these supplies suit the install.
- Fuse every run at the power supply end. Size the fuse at about 125% of that run's capped current.
- Use the cable type and wiring method that the electrician approves for low-voltage wire inside walls or ceilings. Do not run it in the same box as 120V wiring.
- Mount the power supply where air moves and nothing rests on it. Do not bury it in insulation.
- Hire a licensed electrician to hardwire the supplies and for any other new 120V work.
- Work from a stable ladder or scaffold. Ceiling work with a hot soldering iron overhead is the main injury risk here.
