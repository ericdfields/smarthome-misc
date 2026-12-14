# Wall to Pixel

**Experience brief · Interactive field guide · Single-coffer lighting · v1 proposal**

*How does a light turn a corner when the wire ends there?*

Stand under the ceiling with the guide open on your phone. Run a red light around the illustrated coffer. Stop it at a corner. Slide a thumb back and forth across the gap. The light appears to move a few centimeters. Below it, the controller switches to an entirely different output.

Now suppose the light in your room jumps to the far wall. Change one setting in the illustration, reproduce the jump, and see which setting to check on the real controller. The explanation and the instructions use the same picture, numbers and moment in time.

![Three phone views follow the light at B, identify driver 41 on output 2, and compare the two possible output orders.](corner-b.svg)

*Figure 1. Three states of one figure. Amber marks the selection. The example LED emits red. [Open the storyboard at full size](corner-b.svg).*

## What changes

The [current guide](wall-to-pixel.html) has ten sections and three useful interactive examples. You can move a light around a ring, pass bytes down a strip and mix five channels. Today, if you choose position 45 in the chase, the byte demonstration starts over with ten unrelated pixels. The color mixer starts from a different preset. **The proposed version keeps the same pixel under your finger from the room view down to the electrical signal.**

The guide should work equally well on a couch, at the bench and under the ceiling. Someone arriving for a setting can find it immediately. Someone curious about the reason can follow it down to the arithmetic. Assume comfort with algebra and graphs. Introduce electronics and firmware terms as they become useful. Keep every explanation and procedure freely accessible in any order.

### Three useful ways in

| What brings someone here | First useful view | What they can do next |
| --- | --- | --- |
| “How does a scene get from my phone to the lights?” | A saved scene and the devices involved | Follow one command, freeze one frame, inspect one pixel |
| “What do I enter in WLED?” | Four outputs with direction, count and reversal | Change counts to match the room, check the resulting path, copy a settings summary |
| “The light jumps at a corner.” | Correct and incorrect paths at the selected corner | Reproduce the symptom, check a setting, compare the expected result |

Use these as links into one document. Keep a visible contents list and the original reading order. Every figure has a direct link. From a pinned procedure, open a deeper explanation and close it without losing the current step.

## The first minute at corner B

1. **Open on the room.** A warm 03A cutaway shows the recess, reflected wash and a small exposed length of strip. A still marker rests just before B. The title asks the opening question. The first screen offers **Run chase** and **Check my setup**. A direct link to a task skips this opening.
2. **Follow the light.** On Run, play one slow crossing and pause just past B. Show the previously lit position as a hollow ring. A short caption reads “The last group on strip 1 went dark. The last group on strip 2 lit up.” Offer **Replay**, **One step back**, **One step forward** and **Keep running**.
3. **Look underneath.** Pull the figure apart with a single vertical handle. First reveal the strip behind the lip, then the two independent runs back to the controller. The same B pin stays visible. A fixed **Layers** button gives the same three stops. Normal page swipes outside the handle keep scrolling.
4. **Inspect the crossing.** Drag across the local strip detail. A ruler snaps to positions 43–46. The selected output, driver, byte range and rendered light change together. Show the four full output rows only when requested. On a narrow screen the active row and its neighbors take precedence.
5. **Use the explanation.** Open **Check output order**. Toggle the model's reversal setting and replay the same two frames. Pin the settings summary, switch to WLED, then return to the same corner. The guide never claims to have read or changed the hardware.

If someone goes straight to the settings, selecting **Why reversed?** opens this exact crossing with their counts intact.

## What the phone contributes

Each capability has a job. Start with the direct interaction. Add hardware-dependent enhancements where they make something easier to perceive.

| Question | Behavior on the phone | Equivalent access |
| --- | --- | --- |
| What sits behind the ceiling lip? | Slide between assembled, cutaway and separated views. A later tilt option changes the viewing angle slightly so overlapping layers separate by depth. | Labeled stops and a static section drawing |
| Which group am I touching? | Touch a side to open a magnified strip above the thumb. Drag for coarse travel, then step one group at a time. The chosen point stays anchored when moving into signal detail. | Numeric position field, previous and next controls |
| What changed in that instant? | In portrait, stack the selected pixel over one trace. In landscape, align all four traces to one movable time cursor and pin a second instant for comparison. | **Compare** in either orientation, plus a table of differences |
| Why does this motion look continuous? | Move a split handle across two renderings of the same frame. One shows discrete LED groups and the other the softened reflected light. Let the reader vary diffusion without changing the bytes. | Toggle the two views and describe what stayed constant |
| Can I hear the difference between two data patterns? | In a later experiment, tap **Listen** to stretch one byte into eight equal beats. Gate a tone for the high portion of each bit. Keep a sweep cursor on the same bit. | The identical silent trace with selectable bit cells |
| Does this layout match my room? | A later photo study lets the reader select a local ceiling image and tap A, B, C and D. Project the same path over that quadrilateral. | The standard plan with the same four named corners |

**Rules for the medium.** Support one thumb, browser zoom and portrait orientation throughout. Give every drag a tap alternative. No hidden long-press requirement. Leave ordinary scrolling alone. Pause before changing time scale. Rotation, zoom and camera movement never advance the electrical model.

Sound is explicitly generated and time-expanded. Label the tone as a representation of signal duration. Motion access starts only after an explicit request on a supported secure page. Provide recenter and off controls. Stop audio and sensors when hidden. If permission is declined, leave the figure usable. Photo alignment is illustrative, cannot measure lengths or discover wiring, and must keep images local and out of shared links. Test these options separately before adding them to the default experience.

## The working figure

### Follow one command

Place the phone, Mac Studio, Dig-Quad, four strips and ceiling on a common illustrated surface. Show three distinguishable paths with printed labels and different line patterns. The reader can isolate any path.

- **Control.** Apple Home invokes a bridged Home Assistant script that selects a preset. The WLED app can also request a preset directly. Mark the request complete when the controller loads it. In this local-preset example the phone can now leave.
- **Data.** The Dig-Quad runs the effect. For each update, WLED calculates channel values, applies the model's brightness settings and arranges the values for each output. The four streams originate at the controller. The driver chips store values and update their outputs after the reset interval.
- **Power.** Show the separate 24 V branches and DC return continuously while the model is powered. Avoid moving dots that imply power waits for a command or travels at the speed of the chase.

A useful experiment is **Disconnect the phone** after the preset starts. The chase continues. **Pause the model** freezes every view for inspection. Make the two actions look and sound different. Restrict this conclusion to locally generated effects. A live external stream has different dependencies.

### Keep one address across every view

Use the [planned layout](plan.md#layout-one-output-per-side) as an editable example. Mark counts as estimates until replaced. Point A is the starting corner. A, B, C and D proceed clockwise. Physical data enters at A and C. All positions, drivers and bytes below are numbered from 1. Keep any zero-based firmware indices explicitly labeled.

| WLED output | Physical data direction | Drivers | Clockwise positions | Reversed | Bytes per update |
| --- | --- | ---: | --- | --- | ---: |
| 1 | A → B | 44 | 1–44 | Off | 220 |
| 2 | C → B | 41 | 45–85 | On | 205 |
| 3 | C → D | 44 | 86–129 | Off | 220 |
| 4 | A → D | 41 | 130–170 | On | 205 |

For each position, subtract the number of groups on earlier sides to get the local position. For the selected output, with reversal enabled, the driver number is `count + 1 − local position`. Otherwise it equals the local position. Driver `d` receives bytes `5d − 4` through `5d` on its own output. A pixel here is a group of LEDs controlled by one chip.

| Freeze here | Selected group | Data for the lit group | What to notice |
| --- | --- | --- | --- |
| 44 | Output 1, driver 44 | Bytes 216–220 | Last group before B |
| 45 | Output 2, driver 41 | Bytes 201–205 | A different stream reaches the other side of B |
| 46 | Output 2, driver 40 | Bytes 196–200 | The light advances as the driver number decreases |

In this simplified chase the selected group has red at 255 and its four other channels at zero. All other groups receive five zeros each. Show channel names in display order. Until verified against the configured controller and reel, leave the exact channel order on the wire unspecified. Scrubbing inside an update must distinguish **received** from **currently emitting**. Keep the previous light visible until the modeled latch.

### Make the different clocks visible

One time cursor can inspect several scales. Show the current units and the amount of slowdown at every transition. Keep a miniature overview with a bracket around the interval under inspection.

| Scale | Example shown | What changes |
| --- | --- | --- |
| Room | 17 s per lap | 170 positions at one step per 100 ms |
| Effect | 100 ms between steps | The model selects a new group. Real effects can send multiple updates per step. |
| Output | 2.20 ms on AB, 2.05 ms on CB | 44 or 41 groups × 40 bits ÷ 800,000 bits/s, excluding reset |
| Driver | 50 µs of payload | Five 8-bit values per group |
| Bit | 1.25 µs | A longer or shorter high period encodes a 1 or 0 |
| Light | Repeated PWM periods | Channel duty cycle sets average output between updates. Show normalized periods until the hardware timing is confirmed. |

The example’s four outputs contain 850 bytes total. Draw parallel tracks for the illustrative simultaneous-start model. Adding all four durations would describe a single serialized link. Mark start offsets, reset timing and PWM phase as schematic wherever actual timing is unknown.

At normal speed, show the visible result. At the bit scale, let the reader expand a single value such as 116 into `01110100`. Highlight one bit, its weighted contribution and its pulse together. Do not draw microsecond pulses as full-screen flashes.

### One gesture across three scales

Keep the fingertip stationary while the view changes scale. For example, select position 45 and open **Magnify time**. The entire 100 ms step contracts to an overview ruler. Its first 2.05 ms expands to fill the width of the phone. The final 50 µs of output 2 remains selected. Tap that interval to reveal the 40 bits for driver 41. Use **Back to room** to collapse the view to the same light at B. A tap on any ruler label works without pinching.

Use two independent cursors when comparing. **Pin** retains the previous value and **Now** follows the thumb. At positions 44 and 45, show the change in ordinary language before the numbers. “The light advanced one place. The controller changed outputs.” The difference table shows which five values turned off and which five turned on. In a color experiment the same controls compare two mixes on the same strip.

## Instructions at the point of use

Every procedure fits the same pattern. State the starting condition, identify the physical part, give one action, show the expected observation, and offer one check if the result differs. Keep a short instruction pinned while the reader explores the reason. Include a link back to the relevant plan or build step.

### Worked example · A jump from B to C

**Starting condition.** The whole strip lights in a solid-color check. A single clockwise chase reaches B and reappears near C. Confirm that the BC strip actually receives data at C and that counts match the installed groups.

**Check.** In the guide, compare output 2 with Reversed off and on. Off places the first group of this side at C. On places it at B. For the planned layout, verify **Reversed** is enabled for output 2 in [WLED LED Preferences](plan.md#phase-7-set-up-wled). Label the simulation toggle **Try in model**. Keep real controller actions in a separate, clearly labeled instruction.

**Expected result.** The next group after AB lights beside B, then the chase travels toward C. If it still jumps, check output assignment, start offsets, counts and segment mapping before drawing a conclusion. If a whole side stays dark, switch to the separate dark-side procedure. Reversal alone cannot explain a side that stays dark on a uniform fill.

**At the bench.** Let the reader enter the four actual group counts, review the derived spans and copy a plain-text summary with directions and reversal flags. Show changed values alongside the defaults. Validate positive whole numbers. Never silently round. State that derived mappings do not establish electrical capacity or validate a build. Keep physical installation and mains work in the reviewed project plan.

## Extend the same approach through the guide

| Subject | Manipulate | See together | Use it for |
| --- | --- | --- | --- |
| AC and conversion | Sweep one cycle, then hold over a complete period | Instantaneous voltage, squared voltage and accumulated heating in a fixed resistance | Distinguish peak, RMS and regulated DC ratings |
| Distribution | Change simulated load or cable length | Current, round-trip voltage drop and branch identity | Check assumptions against the build worksheet. Keep software estimates and fuse behavior distinct. |
| Controller and firmware | Remove one modeled dependency | Which controls remain available and whether the local effect continues | Trace a lost Home command without confusing it with a failed strip |
| Serial data and pixels | Select a byte and step through reception and latch | Remaining data, buffered values and emitted light | Verify where a mapping error first appears |
| Color and diffusion | Isolate one channel, then restore the mix | Byte value, PWM duty and approximate ceiling wash | Compare warm white with RGB mixing and recognize an unexpected channel assignment |

For the AC figure, a finger on the curve selects an instant. At +120 V and −120 V, highlight opposite directions of current through an ideal resistor. The heating indicators match because power is proportional to voltage squared. Sweep a full period to accumulate the shaded area under the power curve. A constant DC comparison adjusts until the two areas match. Now reveal the RMS calculation. Keep this as a simulation of equal resistances.

Keep prose in plain technical English. Lead with the observation. Follow with the mechanism, then a worked calculation with units. Put longer derivations behind **Show the calculation**. Preserve the current AC heating comparison and a complete text path through each procedure.

## Illustration and rendering

**03A is the visual reference.** Use the warm technical pen work of a 1970s home repair manual and the economy of an assembly drawing. Hold the room at one parallel isometric angle, with roughly 30° receding axes, upright verticals, light from upper left and compact olive shadows. At 1,200 px start with 3 px contours and 1.5 px interior lines. Keep grain off labels, traces and controls.

| Paper | Ivory | Sage | Olive | Rust | Amber | Ink |
| --- | --- | --- | --- | --- | --- | --- |
| `#F8DEB9` | `#FFEBCB` | `#B4B29A` | `#89855C` | `#CE662C` | `#F3B64C` | `#302921` |

Use stable, separately drawn planes for the ceiling, lip, strip and controller. Place exact geometry, data, labels and hit targets in editable overlays. Keep identity across views with the same letter, number and outline. Use a face-on plan when direction matters and an undistorted time axis for signals. Real emitted color belongs in the light preview. Selection uses an outline and marker so a red channel remains distinguishable from a selected channel.

Use native text and controls, scalable vector diagrams and a separate rendering surface for the light wash if needed. Make softened light an explicitly approximate optical model. Keep all essential information legible when the wash is disabled. Avoid full-page parallax, ornamental motion and generated lettering.

## Delivery contract

- **One model.** Store layout, simulated configuration, effect time, playback state, selected position, selected interval and channel once. Derive the four streams, captions, settings summary and light preview from that state. Keep the inspected position independent of the moving light unless **Follow light** is active.
- **Return to the same place.** Support a versioned fragment such as `#inspect?at=B&position=45&counts=44,41,44,41&rev=0101`. Define flags in output order. Validate incoming values and fall back visibly to the example. Preserve existing section links. Restore the paused selection on return from another app. Keep photos and private device data out of the fragment.
- **Browser delivery.** Retain the current static, no-build entry point. Core diagrams, text and controls work without accounts, a network connection after local download, external fonts, device permissions or a controller. Provide a printable settings table and still frames with captions. Preserve useful text and illustrations with JavaScript off.
- **Accessibility.** Target 44 × 44 CSS px controls, visible keyboard focus, labeled ranges, non-color cues, usable text at 200% and a readable 320 CSS px layout. Provide a textual equivalent for every selected state. Announce deliberate steps and paused results, never a stream of animation updates. Reduced motion defaults to still comparisons.
- **Motion.** Drive rendering from elapsed timestamps. Target smooth 60 fps and use up to 120 fps where the display and browser provide it. At 120 Hz the entire frame has about 8.3 ms. Use extra samples for the scrubber, lens and layer transforms. Never invent intermediate driver states. Keep the same 17-second lap at 30, 60 and 120 Hz.
- **Performance.** Stop rendering when idle or hidden. Resume paused without a time jump. Cache static plates and update only changing layers. Under load, drop blur quality and decorative depth first. On a 30-second physical-device run, record delivered cadence, missed intervals and input latency. Proposed targets are 95% of frame gaps within 1.5× the browser's observed baseline interval and p95 input-to-visible response under 50 ms. Report actual capability. Desktop emulation cannot certify phone performance.

## Build order and acceptance

**First release · One complete crossing.** Build B from the room down to driver and byte detail, the output-order comparison, editable counts and the copyable settings summary. Include all four sides in the model. Preserve existing guide sections. No hardware control, camera, tilt or audio dependency.

**Next · One continuous signal.** Connect the byte relay, bit trace, five-channel mixer and reflected-light view. Add the dependency experiment and shared time cursor. Then apply the same pattern to power and AC. Reuse the [existing simulator](../simulator/coffer-cove-simulator.html) for exploring effects. Keep the field guide focused on explaining and checking a particular result.

**Experiments · Verify on a real phone.** Prototype tilt, sonification and photo alignment individually. Keep an experiment only if it helps a person distinguish two states, locate a part or diagnose a problem more reliably than the simpler control.

### Release checks

- Enumerate the 170 positions. Each output and driver pair appears exactly once. Check 44 → 45, 85 → 86, 129 → 130 and 170 → 1 in both directions. With counts 40, 37, 40, 37, position 41 maps to output 2, driver 37, bytes 181–185.
- Turn off reversal on output 2. Position 45 now maps to driver 1 at C. Restore it and confirm driver 41 at B. Check that a uniform fill is unchanged.
- Start from a direct link, rotate mid-inspection, background the page, return, copy settings and reopen the link. No position drift or unintended playback. Verify on a physical iPhone in Safari, a second browser on desktop, a narrow viewport and with VoiceOver and reduced motion.
- Observe an unprompted walkthrough with the phone in one hand. Can someone find the setting, reproduce the jump, identify the expected next light and explain why closing the phone leaves a local chase running? Record where they lose their place or need help. Revise the figure before adding another effect.
- Separate calculated examples from bench observations. Before publishing hardware-specific traces, record the WLED version, actual group counts, channel order and evidence for timing. A schematic trace is acceptable when clearly identified.

### Reference points

The [room plan](plan.md), [build worksheet](cove-lights.html) and [guide](wall-to-pixel.html) define the project context. Cross-check implementation details against [WLED presets](https://kno.wled.ge/features/presets/), [multiple outputs](https://kno.wled.ge/features/multi-strip/) and the [WS2805 protocol summary](https://www.advateklighting.com/en-us/pixel-protocols/ws2805). For browser behavior see [animation callbacks](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame), [orientation permission](https://developer.mozilla.org/en-US/docs/Web/API/DeviceOrientationEvent/requestPermission_static) and [Web Audio practices](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices).
