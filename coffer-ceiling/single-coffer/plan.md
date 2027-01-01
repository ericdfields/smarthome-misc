# Single-coffer room LED plan and supply list


This plan puts 24V addressable RGBCCT COB strip in the cove of the room with one coffer. It uses the same strip, controller and power supply as the [4-coffer plan](../four-coffer/plan.md), so both rooms match and share spares. Phase 1 is a survey. Later phases branch on what it finds.

**Short version:** 4 reels of strip, 1 QuinLED Dig-Quad, 1 Mean Well LRS-350-24. Each side of the coffer gets its own controller output. About 170 pixels in total. No power injection needed. Use a plug-in cord for the bench test. The final install is [hardwired](#hardwire-the-supply).

**Mounting:** This room has a ledge with a front lip. The strip goes straight on the ledge, held by clips. It needs [no aluminum channel and no diffuser](#why-this-room-needs-no-channel).

**Build it step by step:** [Single-Coffer Cove Lights](cove-lights.html) has one step per page, with a drawing for each. Nothing in this plan needs soldering.

## What the scan shows

| Measure | Metric | Imperial |
| --- | --- | --- |
| Opening | 3.20 × 2.96 m | 10'6" × 9'8½" |
| Depth | 0.30 m | about 11¾" |
| Perimeter | 12.3 m | about 40 ft |
| Border to walls | about 0.57 m | about 22½" |
| Room | about 4.39 × 4.19 m | about 14'5" × 13'9" |

The coffer is centered and slightly rectangular. Phone LiDAR is accurate to about ±2–5 cm. Tape-measure every side before you cut strip.

## Phase 1: Survey the room

**Before buying or routing permanent cable**, have the electrician verify the source listing, branch protection, enclosure and wiring method for this site. A 4 A fuse on a 24 V branch does not establish a Class 2 circuit. Check the source against the locally adopted NEC (see 725.121 in the 2023 edition). Treat the cable entries below as candidates pending review.

### Measure the coffer with a tape

1. **Name the corners:** Call them A, B, C and D, clockwise. Make A the corner nearest the place the controller will go. The sides are AB, BC, CD and DA.
2. **Side lengths:** Measure all four sides at the height where the strip will sit.
3. **Square check:** Measure both diagonals. If they differ by more than 1 cm, cut each side to its own measured length.
4. **Cove profile:** This room has a ledge with a front lip. Measure the ledge width, the lip height, and the ledge height above the opening. The strip and its clips need about 5–6 cm of ledge: 2–3 cm behind the lip, 15 mm for the strip, and about 1 cm for the clip's back screw.
5. **Depth:** Confirm the 30 cm at two sides.
6. **Obstacles:** Note cans, vents, speakers, sprinkler heads or anything else inside the coffer.

### Find power and wiring

1. **Existing cove lights:** If the coffer has strip now, test it as the 4-coffer plan says: read the strip voltage, count the pads, and find the driver label.
2. **Space above:** Find the attic hatch or the floor above. Note whether you can reach corners A and C from above, and how deep the insulation is.
3. **Wall switch:** Find the switch that controls the coffer now, if any. Read the dimmer model.
4. **Controller spot:** Find a dry, vented place for the controller and power supply. Keep it within about 6 m of wire from corners A and C. An attic platform, a closet or a utility space works.
5. **Always-on power:** Find a 120V feed at that spot that no wall switch or dimmer controls. Note its breaker. The electrician uses it to [hardwire the supply](#hardwire-the-supply).
6. **Network:** Check Wi-Fi strength at that spot. Note if an Ethernet cable can reach it.

### Survey worksheet

Fill one row per side.

| Side | Taped length (m) | Ledge or wall | Ledge width (mm) | Lip height (mm) | Home run from controller (m) | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| AB |  |  |  |  |  |  |
| BC |  |  |  |  |  |  |
| CD |  |  |  |  |  |  |
| DA |  |  |  |  |  |  |

| Item | Finding |
| --- | --- |
| Existing cove strip and driver |  |
| Access above corners A and C |  |
| Controller spot |  |
| Always-on 120V feed and its breaker |  |
| Wi-Fi or Ethernet at the spot |  |
| Wall switch and dimmer model |  |

## How the 30 cm depth changes the mounting

A 30 cm deep coffer makes a good cove. The light has a tall wall to climb and room to spread before it reaches the coffer ceiling. That gives a smooth wash with few hot spots. The coffer is also large, 3.2 m across, so the middle of its ceiling gets less light than the edges. The strip must also stay hidden from the floor.

This room is the first row. The other two are for other coves.

| Survey finds | Mounting | Channel |
| --- | --- | --- |
| **A ledge with a front lip (this room)** | Strip on the ledge, behind the lip, facing up. Set it 2–3 cm back from the lip. Hold it with clips for 15 mm strip. | None |
| A ledge with no lip, or a lip lower than the strip | Strip on the ledge in a 45° channel against the wall, aimed up and across the coffer. Add a lip if the strip shows. | 45° corner channel rated for 15 mm strip |
| Plain drywall walls, no ledge | Build a cove ledge: a wood ledger 5–8 cm above the opening and a front fascia 2–3 cm taller than the strip. Then mount the strip as in the first row. | None |

- **Room to throw:** Keep at least 15–20 cm between the strip and the coffer ceiling. A ledge 5–8 cm above the opening leaves about 20 cm.
- **Hiding test:** Before you fix the strip, tape a short lit piece of strip in place. Walk the room and look up from the far walls. If you see the strip, set it farther back or raise the lip.
- **Dim center:** If the center of the coffer ceiling looks dim in the test, a 45° channel throws more light toward it.
- **Paint:** Flat white inside the cove gives the truest colors.

### Why this room needs no channel

- **Nothing to hide:** The lip hides the strip, and this strip shows no dots. A diffuser would add little.
- **Clips hold it:** The strip's own tape can let go over time, more so on flat paint. The clips carry it: 10 on each side.
- **Heat is the trade-off:** The [strip's seller](https://www.superlightingled.com/dc24v-ws2805-rgb-cct-addressable-cob-led-strip-breakpoint-resume-p-6246.html) asks for "adequate ventilation or mounting on an aluminum profile", "especially in enclosed spaces". This cove is open on top, so it relies on the airflow. Never cover the strip or box it in.
- **Test it:** At the 3,000 mA limit the strip can still make about 23–25 W per meter at full white. Drywall and wood carry heat away poorly. So run it at full white for an evening in [Phase 8](#phase-8-test-before-you-close-up). If it gets too hot to hold, lower the WLED limit first. If that makes it too dim, add a flat channel 16 mm or wider inside.

## Layout: one output per side

_Diagram not exported: plan view · 4 runs from 2 feed corners. See the online doc._

- **Four short runs:** Each side is one run on its own Dig-Quad output. Each run is about 3 m.
- **Two feed corners:** A and C, on the diagonal. From A, one run goes to B and one goes to D. From C, one run goes to B and one goes to D.
- **No corner jumpers:** At B and D the two strip ends just meet. Nothing gets soldered there, or anywhere else in this plan.
- **One ring in WLED:** Reverse the outputs for sides CB and AD in WLED. The pixels then count round the coffer in one ring, A to B to C to D and back to A. Chases run all the way round.
- **No power injection:** Each side draws at most about 83 W (3.5 A) at full white on all five channels. 24V carries that over 3.2 m with little drop.
- **Branch protection:** Keep one 4 A inline fuse per positive feed at the supply. The [Dig-Quad v4](https://quinled.info/quinled-dig-quad-pre-assembled-v4-specifications/) shares one onboard fuse across power terminals 1 and 2 and another across 3 and 4. Four data outputs do not imply four independent fuses.
- **Dig-Quad feed:** Power the board from the supply through its own holder with a 3 A fuse. The board feeds only its own electronics, because strip power does not pass through it.

A single 12.3 m run would need power injected at 2–3 points, soldered jumpers at all four corners, and a fuse of about 15 A. Four short runs are simpler and safer, and they use all four Dig-Quad outputs.

## Size it from your measurements

The example column uses the scan numbers and the picked strip: 71.4 mm per pixel, 26 W/m maximum.

| Quantity | Formula | Example |
| --- | --- | --- |
| Strip per side | taped side length, cut down to the nearest cut mark | 3.14 m (44 pixels) on long sides, 2.93 m (41 pixels) on short sides |
| Pixels in total | sum of the four sides ÷ 0.0714 m | about 170 |
| Reels | one 5 m reel per side | 4 reels |
| Max power per side | side length × 26 W/m | 83 W (3.5 A) long, 77 W (3.2 A) short |
| Max power, whole coffer | sum of the four sides | about 320 W (13.3 A) |
| Power supply | one LRS-350-24 (14.6 A) | four 3,000 mA output limits add up to 12 A |
| Fuses | 4 A per run, 3 A for the Dig-Quad | 4 + 1 |
| Home-run wire | 18/4 per run, 16/4 if a run is over 6 m | 4 runs |

- **The 3 A limit per output:** It cuts brightness only near full white on all channels. That is far brighter than a cove needs, so you will rarely notice it.
- **WLED estimates current. It does not measure it.** It multiplies the pixel values by the mA/LED setting. This strip can draw about 77 mA per pixel (26 W/m ÷ 14 pixels ÷ 24 V). WLED's default is 55, so a 3,000 mA limit could pass about 3.9 A on a full reel. Set mA/LED to **Custom, 77** on every output.
- **Corner gaps:** The strip cuts only at its marks, so expect a gap of up to 7 cm at each corner. Center each piece on its side so the gaps split evenly. The bounce light fills them.
- **Why 4 reels, not 3:** Each reel is 5 m and each side is about 3 m. One reel gives one side plus a 1.8–2 m offcut. Three reels work only with a solder splice in the middle of one side. Keep the four offcuts as repair spares for both rooms.

## Phase 2: Pick the wiring path

| Survey finds | Path | What you buy |
| --- | --- | --- |
| Attic or floor above, reachable over A and C | A. Drop two 18/4 cables from the controller spot to corner A, and two to corner C. | 4 home runs of 18/4 (pending review) |
| No access above, but a closet or wall next to the coffer | B. Put the controller in that closet or wall. Fish cables into the coffer at A. Run the cables for C inside the cove, behind the lip. | 4 home runs of 18/4 (pending review), longer for C |
| Existing cove strip with a driver | C. Reuse the old driver's 120V feed, only if the electrician confirms that it is always on, has no dimmer, and ends in a spot you can reach. Most old feeds have only 2 wires, so pull new 18/4 for data. | 4 home runs of 18/4 (pending review) |

Keep every data run under about 10 m.

## Phase 3: Prep and build the ledge

1. Turn the breaker off before you touch any 120V wiring. Test it dead.
2. Remove any old strip and its adhesive.
3. Paint the inside of the cove flat white and let it dry fully. In a cove with plain walls, build the ledge first.
4. Pull the cables. Label both ends by run: AB, AD, CB, CD.

## Phase 4: Mark the strip line

1. Tape a short lit piece of strip on the ledge, 2–3 cm back from the lip, with one clip over it. Walk the room. If you see the strip, move it back or raise the lip.
2. Look at the coffer ceiling above that clip. The clip crosses over the light. If it leaves a dim spot you can see, pick another clip before you fit the rest.
3. Tape-measure each side again on the ledge. Draw a line where the strip's front edge will sit.
4. Mark the clips: one about 5 cm from each strip end, the rest about every 33 cm. Drill small pilot holes on both sides of the strip, not under it.
5. Wipe the ledge with a damp cloth and let it dry.

## Phase 5: Cut and wire the strip

1. Bench test every reel for one minute before you cut it, in the order of [build step 4](cove-lights.html#step-4). Set the WLED limits first. A whole reel at true full white would draw 5.4 A. The 3,000 mA limit holds it to a little over half of that.
2. Cut each side's strip at the cut mark nearest its taped length, so it ends short of the corner.
3. Check the arrows. Data must flow away from A on sides AB and AD, and away from C on sides CB and CD.
4. With the power off, press each strip onto the ledge along its line, light side up. Lay a clip across it at each mark and screw the clip to the ledge on both sides. Keep it snug, not tight, so it does not press on the light. Never put a screw through the strip.
5. At A and C, keep the factory JST-SM plug on each strip's input end. Plug a mating pigtail into it. [Trace and tag the pigtail's wires](#trace-the-pigtail-wires). Then join them to the home-run cable with lever nuts: 24V+ to the cable's red wire, DIN to the data wire, and GND plus FDIN (backup data) to the cable's ground. Nothing gets soldered.
6. At B and D, leave the strip ends open. Cover their pads with heat-shrink.
7. At the controller, feed each run's 24V from the power supply through its own 4 A fuse. Connect each run's data to its Dig-Quad output. Pool all grounds at the supply's V− screws with lever nuts.
8. Feed the Dig-Quad's power input from the supply through a fifth holder with a 3 A fuse. Its ground goes to V−.

### Trace the pigtail wires

Never match these wires by color. The seller's photos show different colors in the same slots of the [reel's plug](https://www.superlightingled.com/dc24v-ws2805-rgb-cct-addressable-cob-led-strip-breakpoint-resume-p-6246.html) and the [pigtail](https://www.superlightingled.com/4-pin-jst-sm-connector-led-power-male-to-female-sm-wire-cable-adapter-for-3528-5050-led-light-strip-p-3911.html):

| Strip pad | Reel wire | Pigtail wire that meets it |
| --- | --- | --- |
| 24V+ | Red | Blue |
| DIN (data) | Green | Red |
| FDIN (backup data) | Blue | Green |
| GND | White | Black |

Joining red to red would put 24V on the data input and can destroy the strip. The table is read from photos, and the parts you receive can differ. So test each pair:

1. Disconnect all power. Plug the pigtail into the reel's input end.
2. Set the meter to continuity. Hold one probe on a labeled strip pad and touch the other to each bare pigtail end until it beeps.
3. Tag that wire with the pad's name. Repeat for all four pads.
4. Do this for every reel and pigtail, on the bench and at corners A and C.

## Phase 6: Place the controller and power supply

1. Mount both in a dry, vented spot you can reach later.
2. Keep the power supply's 120V input on an always-on circuit. A wall dimmer on its input will damage it.
3. Replace any old cove dimmer with a blank plate, a switch left on, or a low-voltage button wired to the Dig-Quad.
4. Set the supply's 115/230 V input switch to **115** before it gets power for the first time. The [LRS-350 specifications](https://display.meanwell.com/Upload/PDF/LRS-350/LRS-350-SPEC.PDF) give 90–132 V or 180–264 V input, chosen by that switch.

### Hardwire the supply

The plug-in cord is for the bench test. The code [does not allow a flexible cord](https://www.ecmweb.com/national-electrical-code/qa/article/21216469/code-qa-where-can-you-not-use-flexible-cords-and-flexible-cables) in place of fixed wiring, or hidden in walls or ceilings (NEC 400.12). In the final install, an electrician connects the supply to the house wiring.

**What the install needs**

- **An enclosure:** The LRS-350-24 takes 120V on screw terminals and has no wiring compartment. Put it in an enclosure that covers them. The supply cools itself with a fan, so the enclosure needs airflow.
- **An always-on feed:** No wall switch and no dimmer on the supply's input. WLED turns the light on and off.
- **A way to cut the power:** A disconnect at or near the supply, so you can service it without guessing which breaker it is on.
- **A ground:** The house ground goes to the supply's ground (FG) screw.
- **Separation:** Keep the 120V wires and the 24V wires apart, inside the enclosure and outside it.
- **Access:** Keep the enclosure, the fuses and the Dig-Quad where you can reach them after the ceiling is closed.
- **Heat:** The supply is rated to 70 °C, but its output drops as the air gets hotter (see the derating curve in the specifications). A summer attic can be too hot. A closet or utility space is safer.

**What the electrician decides**

| Question | Why it matters |
| --- | --- |
| Is this supply acceptable for a permanent install, and in which enclosure? | The specifications list UL 62368-1. They do not mention Class 2 or a limited power source. |
| Is the 24V side a Class 2 circuit? | A 4 A fuse does not make it one. The supply itself [normally has to be listed as Class 2](https://www.mikeholt.com/newsletters.php?action=display&letterID=2237). The answer sets the cable type and wiring method in the ceiling. |
| Which circuit, wiring method and disconnect? | Local code decides. |
| Is a permit needed? | Local rules decide. |

**Ask before you buy** the second supply, the ceiling cable or an enclosure. If the electrician wants listed Class 2 supplies, the supply count and the fuse layout change. All 120V work is the electrician's.

### Dig-Quad v4 standby and relay

Leave the LRS-350-24 and controller powered during normal use. Use WLED for everyday on/off. Off in WLED leaves the circuit energized. Disconnect all power sources before handling wiring.

- Leave the white three-wire relay plug seated. Insulate each loose end separately and secure the cable clear of terminals and the fan. Leave the orange VEXT/GND standby input empty.
- Leave the WLED relay setting unassigned. The [v4 pinout](https://quinled.info/quinled-dig-quad-pinout-guide/) assigns Q1R to GPIO32. The [relay pigtail](https://quinled.info/quinled-dig-quad-pre-assembled-revision-history/) provides a 5 V trigger. Keep mains off both connectors.
- Reserve accessible space for optional standby power and switching. A relay would require [independent controller power](https://quinled.info/quinled-dig-boards-and-using-a-relay-and-the-vext-function/). Have the electrician select enclosed switching equipment rated for the supply's inrush. The [LRS-350 specifications](https://display.meanwell.com/Upload/PDF/LRS-350/LRS-350-SPEC.PDF) list 60 A typical cold-start inrush at 115 V and 1.5 s setup at full load.

## Phase 7: Set up WLED

1. Install WLED 0.15 or newer. WLED lists WS2805 RGBCCT support from 0.15.0-b2 ([WLED compatible strips](https://kno.wled.ge/basics/compatible-led-strips/)).
2. In Config, open **LED & Hardware** (LED Preferences in older versions). Add 4 outputs, type WS2805, in this order: AB, CB, CD, AD. Enter each one's pixel count from your cuts.
3. Tick Reversed on the CB and AD outputs.
4. Turn on the brightness limiter and tick **Use per-output limiter**. Set mA/LED to **Custom, 77** and the limit to **3,000 mA** on each output. That keeps each JST-SM plug inside its 3 A rating. WLED has no separate total limit in this mode ([WLED settings page source](https://github.com/wled/WLED/blob/v0.15.4/wled00/data/settings_leds.htm)). The four outputs add up to 12 A, inside the supply's 14.6 A.
5. Make one Ring segment across all the pixels for room-wide effects. Add a segment per side if you want each side to do something different.
6. Save presets: warm white for daily use, full task white, and a few color scenes.
7. Turn on WLED UDP sync to link this controller with the 4-coffer room's controller, so both rooms can run the same scenes.
8. Add it to Home Assistant. The WLED integration finds it on its own.

## Phase 8: Test before you close up

With all four runs connected, turn WLED off and record stable whole-system AC draw ___ W, visible glow ___ and noise ___. Check wall-control response and recovery after a power interruption. Record the standby decision ___ before closing up. If considering a relay, compare measured savings including the auxiliary supply against startup delay and switching noise. Retest after any change.

1. Run the whole coffer at full white for 30 minutes.
2. Measure voltage at the strip ends at B and D. Aim for 22.5V or more.
3. Touch the strip's edge and the ledge beside it. Warm is fine. Too hot to hold means you lower the limit and test again.
4. Leave it at full white for an evening while you are home. Touch it again, and check that the tape and clips still hold. No metal carries the heat away here, so do not skip this.
5. Walk the room and look for any visible strip.
6. Leave the cove open above the strip.

## Control: Home Assistant and HomeKit

The Dig-Quad holds the looks. Home Assistant on the Mac Studio connects them to HomeKit, so the Home app and Siri can call them up.

| Layer | What it does |
| --- | --- |
| WLED on the Dig-Quad | Stores every look as a preset, and timed loops of looks as playlists. Effects run here. |
| Home Assistant on the Mac Studio | The built-in WLED integration shows the coffer as a light, plus a list of presets and a list of playlists. |
| HomeKit Bridge in Home Assistant | Passes scripts or switches to the Home app, one per preset. Home scenes and Siri then start a saved look. |

HomeKit itself sees only on, off, brightness and color. It cannot see or pick WLED effects, so effects always reach HomeKit through a preset.

### Why Home Assistant Core in a venv

Home Assistant Core runs on the Mac Studio in a Python virtual environment, started by launchd. On plain macOS, device discovery over mDNS works. Docker on a Mac blocks it, so WLED and the HomeKit pairing would need manual setup there.

The catch: Home Assistant [deprecated the Core install method](https://home-assistant.io/blog/2025/05/22/deprecating-core-and-supervised-installation-methods-and-32-bit-systems/) on 2025-05-22, and support ended with release 2025.12. Core still runs and still updates. The project no longer takes bug reports for it, and Core has no add-ons. So pin the version you install, and upgrade only on purpose, after you read the release notes. A backup restores onto any other install method if you move later.

### Set it up

1. Install Python and create a virtual environment for Home Assistant on the Mac Studio. Install Home Assistant into it at a pinned version.
2. Write a launchd plist that starts Home Assistant from the venv, with RunAtLoad and KeepAlive both on. Load it, and open Home Assistant in a browser.
3. Add the WLED integration. It should find the Dig-Quad on its own. Check that warm and cool white both respond.
4. Save your looks as WLED presets on the Dig-Quad: warm white, task white and a few color scenes.
5. In Home Assistant, make one script per preset. Each script selects that preset on the WLED preset list.
6. Add the HomeKit Bridge integration. Include only those scripts and the WLED light.
7. Pair the bridge in the Home app with the code Home Assistant shows.
8. Build Home scenes from the scripts, and name them the way you will say them to Siri.

The 2x2 room uses the same setup later. Its controllers join the same Home Assistant, sync with each other over WLED sync, and get their own preset scripts in the same bridge.

## What carries over from the 4-coffer room

- **Same strip:** Whites and colors match room to room. Buy both rooms' reels in one order after the test reel passes, so they come from one batch.
- **Same controller and supply:** One spare Dig-Quad and one spare LRS-350-24 cover both rooms. The WLED setup and presets copy across.
- **Separate controllers:** Each room gets its own Dig-Quad. Data can't run between rooms, because the runs would pass 10 m. WLED sync lines up their scenes and effects.
- **One test reel:** Buy one reel for this room first. It proves WLED support for both rooms.
- **Same limits:** Both rooms use 3,000 mA per output, 77 mA/LED and a 4 A fuse per run. The [4-coffer plan](../four-coffer/plan.md) is sized to its own scan.

## Shopping list for room 1

Prices were read on each linked page on 2026-11-24. Prices that match your carts were updated on 2026-12-12. Tax is not included. "Est." marks my estimate where no page price was readable. The Pick column gives the exact option to select on the page. The list uses four stores: SuperLightingLED, ALLNET China, Amazon and Home Depot. SuperLightingLED ships free over $299.

### 1. Buy first: the test kit

Buy these first. Bench test the reel on the Dig-Quad and check that WLED drives the colors and both whites. Then buy the rest.

| Store | Item | Pick | Qty | Price |
| --- | --- | --- | --- | --- |
| [SuperLightingLED](https://www.superlightingled.com/dc24v-ws2805-rgb-cct-addressable-cob-led-strip-breakpoint-resume-p-6246.html) | DC24V WS2805 RGB CCT addressable COB strip (FCOB-24V-ARGBCCT-W15) | Length 5 m, LED strips only, IP20, 15 mm. Comes with 4-pin JST-SM ends. | 1 reel | $43.98 (sale, list $49.98) |
| [ALLNET China](https://shop.allnetchina.cn/products/quinled-dig-quad-v4-digital-led-controller) | QuinLED Dig-Quad v4, pre-assembled | Variant "QuinLED Dig Quad" (board antenna). Pick "ESP32 with LAN" (+$7.50) if you will stream xLights shows. Ships from China. | 1 | $42.49, plus shipping and any import fees |
| [SuperLightingLED](https://www.superlightingled.com/mean-well-lrs35024-dc24v-350watt-146a-ul-certification-ac110220-volt-switching-power-supply-for-led-strip-lights-lighting-p-227.html) | Mean Well LRS-350-24 | 24V, 110V input. 14.6 A, 350 W. | 1 | $45.98 ($34.81 at TRC Electronics; one order fewer here) |
| Amazon | Anyongora waterproof inline blade fuse holders, 16 AWG, ATC/ATO, 4-pack with 20 fuses | 4-pack. Its fuses include the 3 A for the Dig-Quad, but no 4 A, so buy 4 A fuses too. The bench test uses 2 holders. | 4 | $7.99 |
| Amazon | 4 A standard blade fuses, 20-pack (pink) | 4 A, not 5 A. Fits the fuse holders above. | 1 pack | $4.99 |
| [SuperLightingLED](https://www.superlightingled.com/4-pin-jst-sm-connector-led-power-male-to-female-sm-wire-cable-adapter-for-3528-5050-led-light-strip-p-3911.html) | 4-pin JST SM male and female pigtail pair, 22 AWG | Each pair has both halves. Use the half that mates with the reel's plug. Its colors do not match the reel's. | 4 pairs | $0.69 each, $2.76 |
| [Home Depot](https://homedepot.com/p/WAGO-221-413-996-010-3-Wire-Lever-Nut-10-Pack-60338741/318072979) | WAGO 221-413 3-wire lever nuts, 50-piece pack | Takes 24 to 12 AWG, so it fits the 18 AWG cable and the pigtail wires. | 1 pack (50 nuts) | $21.47, free delivery |
| SuperLightingLED | 3-prong power cord for the bench test | The "Power Supply+AC Plug" option on the supply's page. It connects to the supply's L, N and ground screws. | 1 | $3.50 |
| Home Depot | 18 AWG hookup wire, stranded, red and black | About 1 m of each, to join the supply, fuse holders and Dig-Quad. An offcut of the 18/4 cable also works. | 1 | Est. $5 |

**Test kit total:** $173.16 at checked prices with the 4 A fuses and the cord, plus about $5 for hookup wire, plus SuperLightingLED and ALLNET China shipping, and tax.

### 2. Buy after the test passes

| Store | Item | Pick | Qty | Price |
| --- | --- | --- | --- | --- |
| [SuperLightingLED](https://www.superlightingled.com/dc24v-ws2805-rgb-cct-addressable-cob-led-strip-breakpoint-resume-p-6246.html) | Same WS2805 RGBCCT COB strip | Same picks as the test reel | 3 reels | $131.94 |
| [SuperLightingLED](https://www.superlightingled.com/10pcs-waterproof-led-strip-lights-mounting-brackets-with-20-screws-p-412.html) | Silicone strip mounting brackets, 10 with 20 screws | 15mm (0.59in). 40 hold the whole cove, 10 a side. The rest are spares. | 5 packs | $1.59 each, $7.95 |
| Amazon | Second 4-pack of the same fuse holders | The final install uses 5 holders: 4 runs and the Dig-Quad. The rest are spares. | 1 pack | $7.99 |
| Home Depot | Syston 18/4 CL3R/CMR riser-rated shielded stranded cable, 100 ft, white | Confirm suitability before purchase. Cut the foil and bare drain wire back at both ends. | 1 spool | $59.99, free delivery |
| Home Depot | Momentary low-voltage Decora-style push button | For the wall spot | 1 | Est. $10–15 |
| Home Depot | Shop supplies: heat-shrink, 99% isopropyl alcohol, wire labels, low-voltage cable staples, flat white paint | Skip what you have | 1 lot | Est. $20–40 |

Order the last 3 reels in one order so they come from one batch. If you go ahead with the 4-coffer room, add its reels to the same order.

**About the clips:** The seller sizes them by strip width and makes them for strips in a waterproof sleeve. Its page says the fit "may be loose" on bare strip like this one. That suits this job, because a loose clip does not press on the light. It also says to space them 30–45 cm apart. Try one clip in Phase 4 before you fit the rest. These clips cross over the light in clear silicone. A clip for bare 15 mm strip that holds only the two edges, with screws, shades nothing and works as well. Avoid clips shaped for thick waterproof strip. The price was read on 2027-01-01.

### 3. Only for other cove types

This room has a ledge with a lip, so skip this table.

| Survey finds | What to buy instead | Qty | Price |
| --- | --- | --- | --- |
| A ledge with no lip | 45°: [SuperLightingLED 1 inch corner V channel](https://www.superlightingled.com/1-inch-corner-led-light-strip-aluminum-v-channel-20mm-inner-p-5984.html), 20 mm inner. It replaces the clips. | About 13 m | Price not shown on page. Est. $130–195 |
| Plain drywall walls | Primed 1×2 ledger and 1×3 or 1×4 fascia from a lumber yard. Keep the clips. | About 13 m (43 ft) of each | Est. $40–80 |

### Totals by store

This is for a ledge with a lip: clips, no channel.

| Store | Test kit | After the test | Total |
| --- | --- | --- | --- |
| SuperLightingLED | $96.22 (reel, supply, cord, pigtails) | $139.89 (3 reels and 5 packs of clips) | $236.11 |
| ALLNET China | $42.49 plus shipping | — | $42.49 plus shipping |
| Amazon | $12.98 (holders, 4 A fuses) | $7.99 (holders) | $20.97 |
| Home Depot | $21.47 | $59.99 (cable) | $81.46 |
| Home Depot, estimates | Est. $5 | Est. $30–55 | Est. $35–60 |

**Overall:** $381.03 at checked prices. About $415–440 with the estimates. Leaving out the channel saves $147.79. SuperLightingLED and ALLNET China shipping and tax come on top. The electrician's work and the supply's enclosure are not included.

- The strip price is a sale price. Check it again at checkout.
- SuperLightingLED's share is now under its $299 free-shipping line, so expect to pay shipping.
- DrZzs had the Dig-Quad out of stock on 2026-12-12, so this list uses ALLNET China. It ships from China. Check shipping and any import fees at checkout before you pay.
- The Amazon kit's 20 fuses are 3, 5, 7.5, 10 and 15 A. None is 4 A. Order the specified 4 A fuses separately.

## Safety

1. Turn off the breaker before you touch any 120V wiring. Test it dead with a non-contact tester.
2. Use only a UL-listed or ETL-listed power supply.
3. Fuse every run at the power supply end.
4. Use the wiring method verified in Phase 1. Keep the strip wiring separate from mains wiring.
5. Mount the power supply where air moves. Do not bury it in insulation.
6. Hire a licensed electrician to [hardwire the supply](#hardwire-the-supply) and for any other new 120V work.
7. Work from a stable platform. The coffer is 30 cm deep, so you reach up and in.
