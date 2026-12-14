# Coffer animations and performance plan

**Working brief · Single coffer first · Proposed targets, no hardware measurements yet**

The ceiling should work with the Mac Studio shut down. Save the everyday looks on the Dig-Quad, select one from the phone, close the browser and leave the room. The controller should still be generating the animation when you come back.

**First experiment.** Make a patch of warm sunlight drift from one wall to the next. Compare the result with a simple gradient moving around the perimeter. If the reflected light makes the two look alike, keep the cheaper effect. If the patch feels like a light source moving through the room, use that same spatial model for cloud cover, water and orbiting lights.

## Decisions

| Decision | Starting point | Evidence that would change it |
| --- | --- | --- |
| Everyday playback | Stock WLED presets and playlists stored on each controller | A specific look cannot be reproduced convincingly with stock effects |
| Original effects | Compute locally on the ESP32, sampling only physical pixel positions | A measured miss after simplifying the effect. Try a lower update rate or a baked loop next. |
| Frame rate | Establish a 42 fps baseline, then aim for sustained 60 fps | Keep 42 if it looks equivalent in the room or gives better control response. Test 90 and 120 for fast motion. |
| Mac Studio | Off during operation. Occasional authoring, compilation or analysis only. | A deliberately temporary comparison with external rendering, outside the release criteria |
| First release | Single coffer, one Dig-Quad, simple local fallback plus one convincing spatial effect | Extend to the four-coffer room once the first room works reliably |

### What must still work with the Mac off

- **Startup.** Set a local boot preset. Start with a low, steady warm white for the bench. Verify the desired power-restoration behavior in the room before adopting that default.
- **Control.** With the local network available, use the WLED web interface directly from the iPhone. Bookmark the controller's local address. Preset selection, brightness, stop and recovery must all be reachable this way.
- **Playback.** The ESP32 owns the effect clock, random seed, parameters, palette, transitions and output mapping. Every everyday scene must run without an open browser, a stream, a scheduled job or a periodic command from another device.
- **Recovery.** Keep a stock warm-white preset and export the known-good configuration and presets before firmware experiments. Document the working firmware build and the way back to it.

The [existing Home Assistant plan](single-coffer/plan.md#control-home-assistant-and-homekit) places the Apple Home bridge on the Mac Studio. Those Home and Siri shortcuts depend on the bridge being online. Treat them as optional conveniences. A direct WLED command bypasses that path. A phone still needs a connection to change settings. An effect already running locally should continue through loss of that connection.

## 1. Establish the physical model

Use the [single-coffer plan](single-coffer/plan.md) for the initial geometry and the installed group counts for all final tests. A pixel is one independently controlled group on the 24 V WS2805 strip. The five channels are red, green, blue, warm white and cool white.

| Output | Data enters and travels | Planned groups | Clockwise positions | WLED Reversed | Payload | Wire time |
| --- | --- | ---: | --- | --- | ---: | ---: |
| 1 | A → B | 44 | 1–44 | Off | 220 B | 2.20 ms |
| 2 | C → B | 41 | 45–85 | On | 205 B | 2.05 ms |
| 3 | C → D | 44 | 86–129 | Off | 220 B | 2.20 ms |
| 4 | A → D | 41 | 130–170 | On | 205 B | 2.05 ms |

Positions start at 1 here. Keep one clockwise coordinate system through the renderer. Apply reversal exactly once. The [simulator](simulator/coffer-cove-simulator.html) already draws the sides clockwise. When WLED reverses outputs 2 and 4, the effect should continue writing in clockwise order.

**Test the map first.** Run a slow single-group chase. Positions 44, 45 and 46 should light output 1 driver 44, output 2 driver 41 and output 2 driver 40. Verify all four corners, including the wrap back to 1. A jump at B can look like a dropped frame. If it occurs at exactly the same position at every speed, check the map before optimizing the renderer.

## 2. Know which clock you are measuring

The speed of a moving spot, how often WLED computes a frame, how fast bits cross a wire, how often a driver pulses its LEDs and how often Safari paints are different quantities. Changing any one of them does not automatically change the others.

For example, a spot completing a lap in two seconds travels 85 groups per second. At 42 fps it advances about 2.02 groups per frame. At 60 fps it advances 1.42. At 120 fps it advances 0.71. A narrow spot can skip groups at 60 fps even if every frame arrives on time. Blend between adjacent positions or widen the spot before raising the frame rate. Keep its lap time fixed in every comparison.

### Wire budget

At the nominal 800 kbit/s signaling rate, one five-byte group takes 40 bits ÷ 800,000 bits/s = 50 µs. The four outputs together carry 850 payload bytes per complete update. If all four outputs transmit concurrently, the longest run determines elapsed payload time.

- 44 groups × 50 µs = 2.20 ms. The [WS2805 specification](https://www.superlightingled.com/PDF/WS2805-IC-Specification.pdf) also calls for a reset low interval greater than 280 µs.
- That gives a minimum cycle just over 2.48 ms, or a theoretical wire ceiling near 400 updates/s for the longest run. This assumes parallel starts, minimum reset time and no software overhead.
- Fully serializing the four payloads would take 8.50 ms before reset overhead, already longer than a 120 fps frame. Verify real output scheduling before using the parallel bound.
- CPU work and transmission may overlap. Do not subtract the entire wire interval from the frame period and call the remainder available CPU time.

| Target | Period | Group updates/s | What to look for |
| ---: | ---: | ---: | --- |
| 24 fps | 41.67 ms | 4,080 | Slow fades, clouds, long ambient loops |
| 42 fps | 23.81 ms | 7,140 | Documented WLED default and baseline |
| 60 fps | 16.67 ms | 10,200 | Everyday motion target |
| 90 fps | 11.11 ms | 15,300 | Fast narrow highlights and crossing ripples |
| 120 fps | 8.33 ms | 20,400 | Experimental upper target for the simple chase |
| 240 fps | 4.17 ms | 40,800 | Calculator comparison only |

[WLED settings](https://kno.wled.ge/features/settings/) describe high target rates as experimental. [WLED's ESP32 sizing guidance](https://kno.wled.ge/features/multi-strip/) is a useful comparison for ordinary effects. It cannot predict this firmware build's five-channel conversion, field calculations or frame pacing. Treat the [four-coffer plan](four-coffer/plan.md)'s 100+ fps expectation as a hypothesis until measured.

## 3. Build the effects in increasing order of cost

Keep three reference scenes for every build. **Warm white** checks recovery and color. **Chase** makes mapping and cadence errors visible. **Sunbeam** exercises spatial rendering. Use stock effects where they give the desired result. The remaining experiments are ordered by what they add to those three references.

| Look | First implementation to try | What to evaluate in the room |
| --- | --- | --- |
| Traveling gradient and overlapping waves | Stock palette and sine effects, then two phase-shifted waves | Continuous wrap at A and smooth movement across corners |
| Breathing white | Slow transitions between saved white settings | Whether warmth changes without unwanted brightness pumping |
| Candle and fireplace | Stock flicker, then neighboring groups sharing a slowly changing noise source | A coherent pool of light with gentle local variation |
| Afternoon sun and passing clouds | One moving source multiplied by a broad drifting noise mask | A shadow crosses adjacent walls in the same direction |
| Two- and three-body orbit | Add two weighted distance fields, then a third | Smooth overlap without a clipped white plateau |
| Aurora and Perlin-style noise | One moving noise layer, then a second finer layer | Whether the second layer survives reflection and diffusion |
| Water ripples and caustics | Intersect two traveling wave fields and compress the brightest ridges | Coherent moving highlights, with no distracting shimmer |
| Storm | A seeded sequence of soft, localized changes under a broad cloud mask | Direction and depth at modest contrast. Keep rapid flashes out of the presets. |
| Audio spectrum | Optional on-controller audio input and compatible audio-reactive WLED build | Compare a few smoothed bands with a non-audio preset. Silence should settle into steady light. |
| Fluid motion and physically based lighting | Try a small local grid or a loop computed offline. Use an external reference only if needed. | Keep the least expensive approximation that still looks convincing. |

The existing simulator already includes Color blob, Ripples, Aurora, Sunbeam, Two-body orbit and Spanning field. Reuse them as visual references. A browser effect name does not imply a matching native WLED effect. Compare against the [stock catalog](https://kno.wled.ge/features/effects/) before maintaining custom firmware.

### How to render a room with 170 samples

Use physical distance in meters so a circular halo stays circular in a rectangular room. Precompute the center of every installed group from its side endpoints. For a side with N groups, group i, starting at zero, lies at fraction (i + 0.5) / N along that side. Use measured strip endpoints if gaps exist.

A moving sun can be evaluated directly at each of those positions. The center can pass through the empty ceiling even though the only controllable light sources are on the perimeter.

```text
once
    store each group's (x, y) in clockwise order
    choose a steady base color, highlight color and positive radius

each frame
    t = elapsed seconds since the effect started
    u = 0.5 - 0.5 × cos(2π × t / 120)
    cx = left + u × width
    cy = top + 0.20 × height

    for each group p
        d2 = (p.x - cx)² + (p.y - cy)²
        w = max(0, 1 - d2 / radius²)
        color[p] = mix(base, highlight, w²)

    apply the selected renderer's color conversion and brightness limits
    submit the frame in logical order
```

Start with a radius of 1.2 m in the planned 3.20 × 2.96 m opening. This gives a one-minute traverse and a one-minute return. Move the center toward the middle and observe when the highlight disappears because no perimeter sample is inside the radius. The simulator's **Show field** view should reveal why. The rendered ceiling represents reflected light, so a bright point on a virtual plane cannot be projected literally into the middle of an empty recess.

Use elapsed time for motion. A slow frame should cost one display sample without stretching the whole orbit. Precompute invariant terms, reuse buffers, and change only one complexity variable per benchmark. Three sources require 510 distance evaluations per frame, or 30,600 per second at 60 fps. That is a work count, not a CPU benchmark.

### Fit the renderer to the controller

1. **Stock WLED first.** Save presets and timed playlists locally. Try a 1D ring and the project's [2D map approach](README.md#wled-notes-for-the-real-build) where appropriate. A mapped rectangular effect may still evaluate empty cells. Measure it separately from a direct perimeter calculation.
2. **A custom local effect when justified.** Pin a known WLED release and build target for the installed ESP32. Start with one moving source. Retain WLED's normal controls and output handling. Check that the build exposes the white-channel control the effect needs. Keep the stock backup and a reproducible build recipe. No computer is required after installation.
3. **Precompute expensive work.** Before considering continuous streaming, bake a compact path, noise table or keyframes for a local effect to interpolate. A raw minute at 170 × 5 bytes × 60 fps occupies 3,060,000 bytes before metadata. Check free space and memory first. Arbitrary five-channel loop playback requires explicit playback support. Stock playlists alone cannot decode those raw frames.

## 4. Benchmark on the actual Dig-Quad

### First bench session

Use the [planned test kit and build checks](single-coffer/cove-lights.html). Keep the project's verified power and brightness limits in place. Begin at modest brightness. The first reel establishes channel order and one-output behavior. Repeat on the final four-output geometry before declaring a room result.

1. Record board revision, ESP32 variant, WLED build, output backend if known, strip type, actual counts, channel order, mapping, brightness and current-limit settings. Save a configuration backup. Mark unknowns.
2. With the Mac off, start the controller from power-off. Confirm the local boot look. Use the iPhone to select the chase. Close the browser for five minutes, then reconnect and switch to warm white. Separately test loss of connectivity to the controller during playback on the bench. Verify reconnection and control separately.
3. Check red, green, blue and both white endpoints with the available WLED controls. Record what the hardware emits. Note any automatic white extraction or temperature mixing. Distinguish a fixed color mismatch from a timing problem.
4. Run a stock moving effect at 42 and 60 fps. Use a fixed speed, palette, width and brightness. Compare a narrow spot with a wider blended spot. Advance to 90 and 120 only if fast motion still shows a benefit. Record the actual configured rate after saving.
5. Repeat the 42/60 pair with the closest stock approximation to Sunbeam, then the most expensive promising effect. Record the actual effect name. Repeat with a custom Sunbeam build if developed. Repeat the winning configuration while changing presets and brightness from the phone. Watch for pauses, color shifts, resets and loss of control.
6. Repeat the best scenes in the installed cove. Look from the normal seating position as well as close to the diffuser. Keep a higher rate only if it improves the visible result without compromising control or stability.

### Measurements and decision rule

- **Quick screen.** Allow 15 seconds to settle, then run each case for 60 seconds. Repeat the finalists three times. Read the controller's [JSON info](https://kno.wled.ge/interfaces/json-api/) at `/json/info`, field `leds.fps`. Sample about once per second for a trend. Record uptime and free heap where available. A static scene may stop updating. Use moving scenes for cadence comparisons.
- **Frame pacing.** A sequence of reported fps values cannot reveal individual frame gaps. If the result matters, timestamp frame submissions in a diagnostic build using a fixed-size buffer and export after the run. For actual transmission timing, capture the four low-voltage data outputs with appropriate test equipment. Compare starts, reset intervals and long gaps. Label the measurement point. Phone slow motion is useful for side-by-side appearance, but camera exposure and LED PWM can produce misleading bands.
- **Proposed pass criteria.** For a moving effect, aim for mean delivered rate at least 95% of target, 95th-percentile frame interval at most 1.5 times the target period, and no unexplained gap over 100 ms in steady playback. At 60 fps that means at least 57 fps and p95 at most 25 ms. Mark timing unverified if only summary telemetry exists.
- **Room acceptance.** Run a 30-minute soak with the Mac off. Require no resets, persistent stalls, visible unintended jumps or lost local control. Confirm recovery to the steady preset. If 60 misses, simplify the effect or retain the smoothest verified lower rate. Record presentation quality separately from the timing grade.

### Copy for each run

| Field | Record |
| --- | --- |
| Run ID, date, room, one reel or final geometry | |
| Board, firmware build, network, Mac power state | |
| Counts, reversal, channel settings, brightness limits | |
| Effect, renderer, seed, width, speed, palette | |
| Target fps, run duration, repeats | |
| Measurement point, reported fps range, measured mean fps | |
| p95 interval, longest gap, heap trend, resets | |
| Phone responsiveness and observed light quality | |
| Pass, fail or unverified, next change | |

## 5. Add a performance lab to the interactive guide

Extend the [Wall to Pixel work in PR #2](https://github.com/ericdfields/smarthome-misc/pull/2) after the bench baseline. The phone can explore the whole model without connecting to the controller. Keep the simulator as the place to audition looks.

**First screen.** Show the 03A isometric coffer with the lit position and four output timelines below it. Start with a two-second lap. Hold the lap time constant and switch between 24, 42, 60, 90 and 120 fps. A magnified strip shows which groups light on two successive frames. Keep browser interpolation out of the discrete output comparison.

**Pull one variable at a time.** Adjust counts, output split, channel count, signaling rate and target fps. In the WS2805 preset lock the protocol to five bytes and 800 kbit/s. Label other combinations as hypothetical. Show the difference between one chain of 170 groups and four concurrent outputs with a longest chain of 44. Show reset time separately. Mark unavailable CPU time measurements as unknown.

**Inspect a frame.** Pin a before state, change source count or noise layers, and compare after. Show operation counts and known wire times. Overlay measured render and transmission intervals only for a matching hardware profile. Let the intervals overlap where the trace supports it. Never infer ESP32 performance from Safari's animation rate.

**Bring the bench back into the guide.** Import a local results file with configuration, measurement point, units and optional frame intervals. Label calculated figures, observations and missing data separately. A summary-only run must not generate a synthetic percentile plot. Support manual stepping, readable tables, reduced motion and portrait use. Keep the original reference data available after a comparison.

## 6. Extend to the four-coffer room

Start with the [two-controller plan](four-coffer/plan.md), roughly 430 groups split between two Dig-Quads. Recompute each controller's budget from its own longest run and total group count. Map all positions into a shared room coordinate system so an orbit can cross the beams. Compare that against four independent fields using the simulator's existing toggle.

First test local presets on both controllers with WLED synchronization. Observe a moving edge as it crosses between controllers at startup and after 30 minutes. Record phase drift with both controllers online, then restart one. Effect and setting synchronization alone does not prove frame alignment. If the join is distracting, prefer slow, independent fields or test a common phase reference between controllers. Both controllers must have useful local behavior when the other is absent.

## Optional appendix · Mac Studio as a reference renderer

Skip this entire experiment if the local result is convincing. For fluid simulations or complex light transport, render a short reference offline and compare it with the local approximation. Only try live streaming for a time-limited comparison. Keep it out of startup, ordinary presets, control and recovery.

[DDP](https://kno.wled.ge/interfaces/ddp/) can carry a comparison from the Mac to WLED. The [WLED 0.15.4 receiver](https://github.com/wled/WLED/blob/v0.15.4/wled00/e131.cpp) selects three or four channels per incoming pixel. The five-byte WS2805 output does not guarantee independent warm and cool white over that path. Check the installed version before testing.

- Start with RGB, then test RGBW if supported. At 170 groups and 60 fps the raw payload rates are 30,600 and 40,800 bytes/s respectively, before network overhead.
- Compare a white-only reference against both locally generated white endpoints. If the sender cannot address the two whites independently, keep white-critical scenes local. Do not treat a single white channel as two independent values.
- Stop the sender during playback. Verify the configured real-time timeout and the local recovery behavior. Reject any permanent setup that requires the Mac to restart or keep the lights working.

## Handoff

The first useful result is a short list of presets that work with the Mac off, a backed-up controller configuration and a completed comparison of 42 and 60 fps on the real installation. Use that evidence to decide whether to build Sunbeam as custom firmware, retain a stock approximation or bake a small local animation. The remaining effects, performance lab and second room can advance independently from there.
