// Written by make.py from script.py.
const STEPS = [
 {
  "n": "",
  "title": "Cove bench test",
  "start": 0.0,
  "beats": [
   {
    "cap": "One reel, one controller, one power supply. Eleven short steps.",
    "frame": "frames/00a.jpg",
    "start": 0.0
   },
   {
    "cap": "The top right corner always says if the bench is live. Wire only when it says unplugged.",
    "frame": "frames/00b.jpg",
    "start": 5.5
   }
  ],
  "end": 12.0
 },
 {
  "n": "1",
  "title": "Lay out the parts",
  "start": 12.0,
  "beats": [
   {
    "cap": "Check that you have every part. All of it stays unplugged.",
    "frame": "frames/01a.jpg",
    "start": 12.0
   },
   {
    "cap": "Two things the fuse holder pack does not include: 4 A fuses and 18 AWG wire, red and black.",
    "frame": "frames/01b.jpg",
    "start": 19.0
   },
   {
    "cap": "Tools: multimeter, screwdriver, wire stripper and your phone.",
    "frame": "frames/01c.jpg",
    "start": 25.0
   }
  ],
  "end": 29.5
 },
 {
  "n": "2",
  "title": "Set the supply to 115 V",
  "start": 29.5,
  "beats": [
   {
    "cap": "Find the small switch in the window on the supply's right side.",
    "frame": "frames/02a.jpg",
    "start": 29.5
   },
   {
    "cap": "Slide it with a small screwdriver until the window shows 115.",
    "frame": "frames/02b.jpg",
    "start": 33.5
   }
  ],
  "end": 39.083
 },
 {
  "n": "3",
  "title": "Wire the cord to the supply",
  "start": 39.083,
  "beats": [
   {
    "cap": "Look at the row of screws. The last three, on the right, are for the cord.",
    "frame": "frames/03a.jpg",
    "start": 39.083
   },
   {
    "cap": "Green goes to the ground screw.",
    "frame": "frames/03b.jpg",
    "start": 43.583
   },
   {
    "cap": "White goes to N. On some cords this wire is blue.",
    "frame": "frames/03c.jpg",
    "start": 47.583
   },
   {
    "cap": "Black goes to L. On some cords this wire is brown.",
    "frame": "frames/03d.jpg",
    "start": 52.083
   },
   {
    "cap": "Other colors? Use the meter's beep mode. Round pin is ground, wide blade is N, narrow blade is L.",
    "frame": "frames/03e.jpg",
    "start": 56.583
   },
   {
    "cap": "Tug each wire. Close the terminal cover if your supply has one.",
    "frame": "frames/03f.jpg",
    "start": 62.583
   }
  ],
  "end": 66.583
 },
 {
  "n": "4",
  "title": "Check for 24 V, supply alone",
  "start": 66.583,
  "beats": [
   {
    "cap": "Nothing else is connected. Set the meter to DC volts.",
    "frame": "frames/04a.jpg",
    "start": 66.583
   },
   {
    "cap": "Plug in. The N and L screws are now live. Keep your hands off the supply.",
    "frame": "frames/04b.jpg",
    "start": 70.583
   },
   {
    "cap": "Touch the red probe to +V and the black probe to –V. Touch nothing else.",
    "frame": "frames/04c.jpg",
    "start": 76.375
   },
   {
    "cap": "It should read about 24 V. If it does not, unplug it and stop here.",
    "frame": "frames/04d.jpg",
    "start": 82.292
   },
   {
    "cap": "Take the probes away. Unplug. Wait until the green light goes out.",
    "frame": "frames/04e.jpg",
    "start": 86.792
   }
  ],
  "end": 92.083
 },
 {
  "n": "5",
  "title": "Feed the Dig-Quad",
  "start": 92.083,
  "beats": [
   {
    "cap": "Take any USB cable out of the board. Leave the strip off for now.",
    "frame": "frames/05a.jpg",
    "start": 92.083
   },
   {
    "cap": "+V goes through the 3 A fuse to the red MAIN + block.",
    "frame": "frames/05b.jpg",
    "start": 96.083
   },
   {
    "cap": "–V goes to the black MAIN GND block. Use black 18 AWG wire.",
    "frame": "frames/05c.jpg",
    "start": 101.792
   },
   {
    "cap": "Check it twice: red to +, black to GND. Leave the small orange VEXT block empty.",
    "frame": "frames/05d.jpg",
    "start": 107.5
   }
  ],
  "end": 112.5
 },
 {
  "n": "6",
  "title": "Set up WLED before the strip",
  "start": 112.5,
  "beats": [
   {
    "cap": "Plug in. The board starts, with no strip on it.",
    "frame": "frames/06a.jpg",
    "start": 112.5
   },
   {
    "cap": "Open WLED on your phone. A new board starts its own Wi-Fi network, QuinLED-AP: join that first.",
    "frame": "frames/06b.jpg",
    "start": 116.792
   },
   {
    "cap": "Go to Config, then LED & Hardware. Set the strip type, the length and the pin for LED1.",
    "frame": "frames/06c.jpg",
    "start": 122.792
   },
   {
    "cap": "Turn on both limiters. Set Custom, 77 mA per LED and 3000 mA. The default lets too much through.",
    "frame": "frames/06d.jpg",
    "start": 129.292
   },
   {
    "cap": "Save. Set the brightness low.",
    "frame": "frames/06e.jpg",
    "start": 136.792
   },
   {
    "cap": "Unplug. Wait until the green light goes out.",
    "frame": "frames/06f.jpg",
    "start": 139.792
   }
  ],
  "end": 144.083
 },
 {
  "n": "7",
  "title": "Trace the plug, not the colors",
  "start": 144.083,
  "beats": [
   {
    "cap": "Find the reel's input end. The printed arrows point away from it, and the pads say DIN.",
    "frame": "frames/07a.jpg",
    "start": 144.083
   },
   {
    "cap": "Take the pigtail half that fits, and push it in until it clicks.",
    "frame": "frames/07b.jpg",
    "start": 150.083
   },
   {
    "cap": "The colors do not match across this plug. In the seller's photos, the reel's red meets blue.",
    "frame": "frames/07c.jpg",
    "start": 154.375
   },
   {
    "cap": "Red to red would put 24 V on the data wire. So go by the pads, never by color.",
    "frame": "frames/07d.jpg",
    "start": 160.875
   },
   {
    "cap": "Set the meter to beep. Hold one probe on the 24V+ pad. Try each bare wire until it beeps.",
    "frame": "frames/07e.jpg",
    "start": 166.375
   },
   {
    "cap": "Tag that wire 24V+. Do the same for DIN, FDIN and GND.",
    "frame": "frames/07f.jpg",
    "start": 172.458
   },
   {
    "cap": "From here the pigtail is drawn gray on purpose. Wire it by your tags.",
    "frame": "frames/07g.jpg",
    "start": 178.458
   }
  ],
  "end": 182.958
 },
 {
  "n": "8",
  "title": "Connect the strip",
  "start": 182.958,
  "beats": [
   {
    "cap": "Loosen the reel into a wide coil so it can cool. The bench is still unplugged.",
    "frame": "frames/08a.jpg",
    "start": 182.958
   },
   {
    "cap": "+V goes through the 4 A fuse to the wire you tagged 24V+.",
    "frame": "frames/08b.jpg",
    "start": 187.458
   },
   {
    "cap": "–V goes to two wires in one nut: GND and FDIN.",
    "frame": "frames/08c.jpg",
    "start": 193.167
   },
   {
    "cap": "Now the data wire. The small ESP32 board covers the green screws, so lift it straight up out of its sockets.",
    "frame": "frames/08d.jpg",
    "start": 198.875
   },
   {
    "cap": "LED1 is the green screw nearest the black GND row. Put the data wire there.",
    "frame": "frames/08e.jpg",
    "start": 205.583
   },
   {
    "cap": "Push the ESP32 board back the same way round. Its antenna end sits over the green screws, every pin in a socket.",
    "frame": "frames/08f.jpg",
    "start": 211.5
   },
   {
    "cap": "The other end of the data wire joins the wire you tagged DIN.",
    "frame": "frames/08g.jpg",
    "start": 218.208
   },
   {
    "cap": "Does your reel have a loose red and white pair? Cover each end. They are live when the strip is on.",
    "frame": "frames/08h.jpg",
    "start": 222.708
   }
  ],
  "end": 228.708
 },
 {
  "n": "9",
  "title": "Check before you plug in",
  "start": 228.708,
  "beats": [
   {
    "cap": "Look over every joint with the plug out. Tug each wire.",
    "frame": "frames/09a.jpg",
    "start": 228.708
   }
  ],
  "end": 238.708
 },
 {
  "n": "10",
  "title": "Test one color at a time",
  "start": 238.708,
  "beats": [
   {
    "cap": "Plug in. Keep the brightness low, and your hands off the supply.",
    "frame": "frames/10a.jpg",
    "start": 238.708
   },
   {
    "cap": "In WLED, show each color alone. The whole strip should match.",
    "frame": "frames/10b.jpg",
    "start": 243.0
   },
   {
    "cap": "In WLED, show each color alone. The whole strip should match.",
    "frame": "frames/10c.jpg",
    "start": 246.417
   },
   {
    "cap": "In WLED, show each color alone. The whole strip should match.",
    "frame": "frames/10d.jpg",
    "start": 248.208
   },
   {
    "cap": "In WLED, show each color alone. The whole strip should match.",
    "frame": "frames/10e.jpg",
    "start": 250.0
   },
   {
    "cap": "In WLED, show each color alone. The whole strip should match.",
    "frame": "frames/10f.jpg",
    "start": 251.792
   }
  ],
  "end": 253.583
 },
 {
  "n": "11",
  "title": "Full white for one minute",
  "start": 253.583,
  "beats": [
   {
    "cap": "Set full white and full brightness. The limiter holds it to a bit over half power, so it will not look its brightest.",
    "frame": "frames/11a.jpg",
    "start": 253.583
   },
   {
    "cap": "Flicker, a dark stretch, a smell or a hot wire? Unplug at once.",
    "frame": "frames/11b.jpg",
    "start": 260.583
   },
   {
    "cap": "Unplug. All colors and full white passed? The reel is good, and you can buy the rest.",
    "frame": "frames/11c.jpg",
    "start": 265.083
   }
  ],
  "end": 272.167
 }
];
