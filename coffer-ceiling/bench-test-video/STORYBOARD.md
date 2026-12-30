# Storyboard

Written by `make.py` from `script.py`. Each caption is the full text on screen, so this is the script too.
The video runs 4:32 with 53 beats. It has no sound.

## Opening: Cove bench test

Starts at 0:00.

| Picture | Caption |
| --- | --- |
| <img src="frames/00a.jpg" width="420" alt=""> | One reel, one controller, one power supply. Eleven short steps. |
| <img src="frames/00b.jpg" width="420" alt=""> | The top right corner always says if the bench is live. Wire only when it says unplugged. |

## 1. Lay out the parts

Starts at 0:12.

| Picture | Caption |
| --- | --- |
| <img src="frames/01a.jpg" width="420" alt=""> | Check that you have every part. All of it stays unplugged. |
| <img src="frames/01b.jpg" width="420" alt=""> | Two things the fuse holder pack does not include: 4 A fuses and 18 AWG wire, red and black. |
| <img src="frames/01c.jpg" width="420" alt=""> | Tools: multimeter, screwdriver, wire stripper and your phone. |

## 2. Set the supply to 115 V

Starts at 0:29.

| Picture | Caption |
| --- | --- |
| <img src="frames/02a.jpg" width="420" alt=""> | Find the small switch in the window on the supply's right side. |
| <img src="frames/02b.jpg" width="420" alt=""> | Slide it with a small screwdriver until the window shows 115. |

## 3. Wire the cord to the supply

Starts at 0:39.

| Picture | Caption |
| --- | --- |
| <img src="frames/03a.jpg" width="420" alt=""> | Look at the row of screws. The last three, on the right, are for the cord. |
| <img src="frames/03b.jpg" width="420" alt=""> | Green goes to the ground screw. |
| <img src="frames/03c.jpg" width="420" alt=""> | White goes to N. On some cords this wire is blue. |
| <img src="frames/03d.jpg" width="420" alt=""> | Black goes to L. On some cords this wire is brown. |
| <img src="frames/03e.jpg" width="420" alt=""> | Other colors? Use the meter's beep mode. Round pin is ground, wide blade is N, narrow blade is L. |
| <img src="frames/03f.jpg" width="420" alt=""> | Tug each wire. Close the terminal cover if your supply has one. |

## 4. Check for 24 V, supply alone

Starts at 1:06.

| Picture | Caption |
| --- | --- |
| <img src="frames/04a.jpg" width="420" alt=""> | Nothing else is connected. Set the meter to DC volts. |
| <img src="frames/04b.jpg" width="420" alt=""> | Plug in. The N and L screws are now live. Keep your hands off the supply. |
| <img src="frames/04c.jpg" width="420" alt=""> | Touch the red probe to +V and the black probe to –V. Touch nothing else. |
| <img src="frames/04d.jpg" width="420" alt=""> | It should read about 24 V. If it does not, unplug it and stop here. |
| <img src="frames/04e.jpg" width="420" alt=""> | Take the probes away. Unplug. Wait until the green light goes out. |

## 5. Feed the Dig-Quad

Starts at 1:32.

| Picture | Caption |
| --- | --- |
| <img src="frames/05a.jpg" width="420" alt=""> | Take any USB cable out of the board. Leave the strip off for now. |
| <img src="frames/05b.jpg" width="420" alt=""> | +V goes through the 3 A fuse to the red MAIN + block. |
| <img src="frames/05c.jpg" width="420" alt=""> | –V goes to the black MAIN GND block. Use black 18 AWG wire. |
| <img src="frames/05d.jpg" width="420" alt=""> | Check it twice: red to +, black to GND. Leave the small orange VEXT block empty. |

## 6. Set up WLED before the strip

Starts at 1:52.

| Picture | Caption |
| --- | --- |
| <img src="frames/06a.jpg" width="420" alt=""> | Plug in. The board starts, with no strip on it. |
| <img src="frames/06b.jpg" width="420" alt=""> | Open WLED on your phone. A new board starts its own Wi-Fi network, QuinLED-AP: join that first. |
| <img src="frames/06c.jpg" width="420" alt=""> | Go to Config, then LED & Hardware. Set the strip type, the length and the pin for LED1. |
| <img src="frames/06d.jpg" width="420" alt=""> | Turn on both limiters. Set Custom, 77 mA per LED and 3000 mA. The default lets too much through. |
| <img src="frames/06e.jpg" width="420" alt=""> | Save. Set the brightness low. |
| <img src="frames/06f.jpg" width="420" alt=""> | Unplug. Wait until the green light goes out. |

## 7. Trace the plug, not the colors

Starts at 2:24.

| Picture | Caption |
| --- | --- |
| <img src="frames/07a.jpg" width="420" alt=""> | Find the reel's input end. The printed arrows point away from it, and the pads say DIN. |
| <img src="frames/07b.jpg" width="420" alt=""> | Take the pigtail half that fits, and push it in until it clicks. |
| <img src="frames/07c.jpg" width="420" alt=""> | The colors do not match across this plug. In the seller's photos, the reel's red meets blue. |
| <img src="frames/07d.jpg" width="420" alt=""> | Red to red would put 24 V on the data wire. So go by the pads, never by color. |
| <img src="frames/07e.jpg" width="420" alt=""> | Set the meter to beep. Hold one probe on the 24V+ pad. Try each bare wire until it beeps. |
| <img src="frames/07f.jpg" width="420" alt=""> | Tag that wire 24V+. Do the same for DIN, FDIN and GND. |
| <img src="frames/07g.jpg" width="420" alt=""> | From here the pigtail is drawn gray on purpose. Wire it by your tags. |

## 8. Connect the strip

Starts at 3:02.

| Picture | Caption |
| --- | --- |
| <img src="frames/08a.jpg" width="420" alt=""> | Loosen the reel into a wide coil so it can cool. The bench is still unplugged. |
| <img src="frames/08b.jpg" width="420" alt=""> | +V goes through the 4 A fuse to the wire you tagged 24V+. |
| <img src="frames/08c.jpg" width="420" alt=""> | –V goes to two wires in one nut: GND and FDIN. |
| <img src="frames/08d.jpg" width="420" alt=""> | Now the data wire. The small ESP32 board covers the green screws, so lift it straight up out of its sockets. |
| <img src="frames/08e.jpg" width="420" alt=""> | LED1 is the green screw nearest the black GND row. Put the data wire there. |
| <img src="frames/08f.jpg" width="420" alt=""> | Push the ESP32 board back the same way round. Its antenna end sits over the green screws, every pin in a socket. |
| <img src="frames/08g.jpg" width="420" alt=""> | The other end of the data wire joins the wire you tagged DIN. |
| <img src="frames/08h.jpg" width="420" alt=""> | Does your reel have a loose red and white pair? Cover each end. They are live when the strip is on. |

## 9. Check before you plug in

Starts at 3:48.

| Picture | Caption |
| --- | --- |
| <img src="frames/09a.jpg" width="420" alt=""> | Look over every joint with the plug out. Tug each wire. |

## 10. Test one color at a time

Starts at 3:58.

| Picture | Caption |
| --- | --- |
| <img src="frames/10a.jpg" width="420" alt=""> | Plug in. Keep the brightness low, and your hands off the supply. |
| <img src="frames/10b.jpg" width="420" alt=""> | In WLED, show each color alone. The whole strip should match. |
| <img src="frames/10c.jpg" width="420" alt=""> | In WLED, show each color alone. The whole strip should match. |
| <img src="frames/10d.jpg" width="420" alt=""> | In WLED, show each color alone. The whole strip should match. |
| <img src="frames/10e.jpg" width="420" alt=""> | In WLED, show each color alone. The whole strip should match. |
| <img src="frames/10f.jpg" width="420" alt=""> | In WLED, show each color alone. The whole strip should match. |

## 11. Full white for one minute

Starts at 4:13.

| Picture | Caption |
| --- | --- |
| <img src="frames/11a.jpg" width="420" alt=""> | Set full white and full brightness. The limiter holds it to a bit over half power, so it will not look its brightest. |
| <img src="frames/11b.jpg" width="420" alt=""> | Flicker, a dark stretch, a smell or a hot wire? Unplug at once. |
| <img src="frames/11c.jpg" width="420" alt=""> | Unplug. All colors and full white passed? The reel is good, and you can buy the rest. |
