# Live preview: the simulator's effects on a real strip

`stream.js` runs the [Coffer Cove Simulator](../simulator/coffer-cove-simulator.html)'s effects on a computer and sends the colors live to a WLED controller. Use it to judge the field effects on the bench strip before anyone writes controller code for them. It is for tests only. The computer has to stay on, and everyday looks still run on the controller ([animation plan](../animation-plan.md)).

It needs Node 18.3 or later and no packages. It reads the effects from the simulator page, so a change there shows up here.

## Lay out the strip

Keep the 5 m reel in one piece and stand it on edge as a small coffer: two long sides of 18 pixels (about 51 in) and two short sides of 17 (about 48 in), with soft bends at the corners. Start a long side at the plug end. Looking down at it, let the arrows run clockwise. If they run the other way, add `--ccw`.

The strip then shows the whole 3.20 × 2.96 m ceiling's pattern, scaled down. It has 70 pixels where the real cove has about 170, so fine detail looks coarser than it will on the ceiling.

## Run it

```sh
cd coffer-ceiling/live-preview
node stream.js --host <controller address> --check      # reads WLED's settings, sends no colors
node stream.js --host <controller address> --pattern    # corners and direction
node stream.js --host <controller address> --scene "Pool caustics"
```

- **Pattern:** red, green, blue and yellow start the four sides, and magenta is the last pixel. Each color should sit just past a corner. The white dot walks in the direction of the strip. Move the corners or change `--counts` until they agree.
- **Keys:** `n` next effect, `p` previous, `+` and `-` brightness, `q` stop.
- **Hands free:** `--cycle 20` moves to the next effect every 20 seconds.
- **The installed cove:** `--counts 44,41,44,41`, or your own counts, clockwise from corner A.

`node stream.js --help` shows every option. `--list` names every scene.

## Brightness

The light is WLED's slider times `--brightness`, which starts at 25. With both at 25, the strip runs at about 6% of full. Start with the slider low. WLED's current limits stay in force.

Smoke drift, Storm, Ink swirl and Afternoon sun are dark by design. Raise the brightness for those.

Colors get a gamma of 2.2, the same as WLED's own effects. It also matches the simulator: on that page, screen light follows an effect's value to about the power of 2.

## WLED settings

The script reads these before it sends anything and says what to change. It never changes a setting.

| Where | Setting | Value |
| --- | --- | --- |
| LED & Hardware | Output 1 | WS2805 RGBCCT, 70 pixels |
| LED & Hardware | Auto-calculate white | None |
| Sync Interfaces | Receive UDP realtime | On |
| Sync Interfaces | Force max brightness | Off |
| Sync Interfaces | Use main segment only | Off |
| Sync Interfaces | Disable realtime gamma correction | On |
| Sync Interfaces | Realtime LED offset | 0 |

## What to expect

- **Stopping:** `q` or Ctrl-C hands the lights back, and WLED returns to what it was showing. If the computer or network drops out, WLED does the same after 2 seconds.
- **WLED is off:** live colors still turn the strip on, at the slider's last level. It goes off again when the run stops.
- **White:** WLED takes one white level per pixel in live colors and mixes warm and cool evenly. Warm cove looks neutral, and Breathing white does not change warmth. Judge those on the controller itself.
- **Protocol:** WLED's own [UDP realtime](https://kno.wled.ge/interfaces/udp-realtime/) format with white (DRGBW), on port 21324. DDP also carries white in WLED 16.0.1, but it has no stop message and waits for WLED's own timeout. Both facts were read from the 16.0.1 source.

## Tests

```sh
node --test coffer-ceiling/live-preview/test/*.test.js
```

They check the wall and order of every pixel, direction, each scene, brightness, packets, the settings check, frame rate and stopping, all against a fake controller on the same computer. They do not show how the light looks.
