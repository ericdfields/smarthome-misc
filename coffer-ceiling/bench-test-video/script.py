"""The script: every step, caption, camera and move, in order.

A beat starts from where the last one ended. "set" changes happen at once, "to"
changes play over "move" seconds, and then the picture holds while you read.
Whether the bench is live is never written here. It follows from the plug.
"""
import wiring as W

T, B = W.supply_terminal, W.board_terminal

SUPPLY = ["supply", "switch", "psu_led", "cord", "plug"]
BOARD = ["board", "module", "mat", "covers"]
STRIP = ["strip", "cob", "jst", "loose"]
NUTS = ["nut24", "nutG", "nutD"]
PIGS = {"pig_" + t: 1.0 for t in W.PIGTAIL}
CORDS = {"cord_L": 1.0, "cord_N": 1.0, "cord_G": 1.0}
FEED = {"board_plus": 1.0, "board_minus": 1.0}
RUN = {"strip_plus": 1.0, "strip_minus": 1.0, "strip_data": 1.0}

ALL = ((-2, -94, 79), (-2, -1.5, 0), 41)
TERMS = ((25.5, -27, 21), (25.2, -3.6, 0.6), 47)
BACK = ((3.2, 22.0, 15.5), (4.3, 3.2, 0.6), 43)
CU_CAM = ((-26, 155, 46), (-26, 198.6, 0), 40)


def up(p, dz=0.12):
    return (p[0], p[1], p[2] + dz)


STEPS = [
    dict(n="", title="Cove bench test", beats=[
        dict(cap="One reel, one controller, one power supply. Eleven short steps.",
             set=dict(show=SUPPLY + BOARD + STRIP + NUTS + ["loosecap", "fuse3", "fuse4"],
                      wires={**CORDS, **FEED, **RUN, **PIGS}, plug=1.0, switch=1.0, psu_led=True,
                      cam=ALL, glow=("warm", 0.0)),
             to=dict(glow=("warm", 0.8)), move=1.5, hold=4.0, title_card=True),
        dict(cap="The top right corner always says if the bench is live. Wire only when it says unplugged.",
             set=dict(glow=None, psu_led=False), to=dict(plug=0.0), move=1.5, hold=5.0, title_card=True),
    ]),
    dict(n="1", title="Lay out the parts", beats=[
        dict(cap="Check that you have every part. All of it stays unplugged.",
             set=dict(show=SUPPLY + BOARD + STRIP + NUTS + ["loosecap", "fuse3", "fuse4", "meter", "tools", "hanks"],
                      wires=dict(PIGS), cam=ALL, plug=0.0, switch=0.0),
             hold=7.0,
             labels=[("Reel, 5 m", (-35, 5, 0), None, "c"),
                     ("Dig-Quad", (0, 4.8, 1.5), (985, 225), "c"),
                     ("Power supply", (22, 14, 3), (1110, 150), "c"),
                     ("Cord", (42, -8.5, 2.6), (1690, 330), "c"),
                     ("Pigtail", (-21.3, -9.6, 0.8), (400, 640), "c"),
                     ("18 AWG wire", (-37.5, -18.5, 0.6), (330, 830), "c"),
                     ("3 lever nuts", (-13, -5, 1), (735, 385), "c"),
                     ("Fuse, 3 A", (9, -8.3, 2.4), (1210, 425), "c"),
                     ("Fuse, 4 A", (2, -13.2, 1), (985, 655), "c"),
                     ]),
        dict(cap="Two things the fuse holder pack does not include: 4 A fuses and 18 AWG wire, red and black.",
             hold=6.0,
             labels=[("4 A fuse", (2, -13.2, 1), (985, 655), "c"), ("18 AWG wire", (-37.5, -18.5, 0.6), (330, 830), "c")]),
        dict(cap="Tools: multimeter, screwdriver, wire stripper and your phone.", hold=4.5,
             labels=[("Stripper", (-20, -23, 1), (380, 730), "c"), ("Screwdriver", (5, -22, 1.5), (1000, 655), "c"),
                     ("Phone", (24, -20.5, 1), None, "c"), ("Multimeter", (33.5, -14.5, 3), (1500, 500), "c")]),
    ]),
    dict(n="2", title="Set the supply to 115 V", beats=[
        dict(cap="Find the small switch in the window on the supply's right side.",
             set=dict(show=SUPPLY, wires={}, cam=((55, -10, 15), (28.5, 5.4, 1.2), 50), switch=0.0),
             hold=4.0, labels=[("Voltage switch", (29.75, 6.2, 1.6), (1240, 640), "c")]),
        dict(cap="Slide it with a small screwdriver until the window shows 115.",
             to=dict(switch=1.0), move=1.6, hold=4.0,
             labels=[("115 for a US outlet", (29.75, 6.2, 1.6), (1240, 640), "c")], after=True),
    ]),
    dict(n="3", title="Wire the cord to the supply", beats=[
        dict(cap="Look at the row of screws. The last three, on the right, are for the cord.",
             set=dict(cam=TERMS, wires={}, show=SUPPLY), hold=4.5,
             labels=[("+V", up(T("+V2")), (560, 720), "c"), ("\u2013V", up(T("-V2")), (860, 720), "c"),
                     ("Ground", up(T("FG")), (1140, 720), "c"), ("N", up(T("N")), (1330, 720), "c"), ("L", up(T("L")), (1460, 720), "c")]),
        dict(cap="Green goes to the ground screw.", to=dict(wires={"cord_G": 1.0}), move=1.5, hold=2.5,
             labels=[("Green: ground", up(T("FG")), (700, 720), "c")], after=True),
        dict(cap="White goes to N. On some cords this wire is blue.", to=dict(wires={"cord_G": 1.0, "cord_N": 1.0}), move=1.5, hold=3.0,
             labels=[("White: N", up(T("N")), (1560, 410), "c")], after=True),
        dict(cap="Black goes to L. On some cords this wire is brown.", to=dict(wires=CORDS), move=1.5, hold=3.0,
             labels=[("Black: L", up(T("L")), (1560, 410), "c")], after=True),
        dict(cap="Other colors? Use the meter's beep mode. Round pin is ground, wide blade is N, narrow blade is L.", hold=6.0,
             set=dict(cam=((46, 9.5, 9.5), (41.6, -7.5, 0.9), 50)),
             labels=[("Round pin: ground", (42.0, -6.1, 0.73), (960, 770), "c"), ("Wide blade: N", (41.38, -6.3, 1.65), (1560, 330), "c"),
                     ("Narrow blade: L", (42.62, -6.3, 1.65), (360, 330), "c")]),
        dict(cap="Tug each wire. Close the terminal cover if your supply has one.", hold=4.0, set=dict(cam=TERMS)),
    ]),
    dict(n="4", title="Check for 24 V, supply alone", beats=[
        dict(cap="Nothing else is connected. Set the meter to DC volts.",
             set=dict(show=SUPPLY + ["meter"], cam=((31, -47, 33), (31.5, -9.5, 0), 45), lcd="0.0"), hold=4.0),
        dict(cap="Plug in. The N and L screws are now live. Keep your hands off the supply.",
             set=dict(cam=ALL), to=dict(plug=1.0), move=1.8, hold=4.0, end=dict(psu_led=True),
             labels=[("Live: do not touch", up(T("N"), 0.3), (1010, 560), "c")], after=True, danger=True),
        dict(cap="Touch the red probe to +V and the black probe to \u2013V. Touch nothing else.",
             set=dict(cam=((31, -47, 33), (31.5, -9.5, 0), 45), probe_red=(22.9, -12, 8), probe_black=(25.75, -13, 8)),
             to=dict(probe_red=(22.9, -4.2, 1.5), probe_black=(25.75, -4.2, 1.5)), move=1.4, hold=4.5, end=dict(lcd="24.0"),
             labels=[("Red on +V", (22.9, -4.6, 2.4), (190, 340), "c"), ("Black on \u2013V", (25.75, -4.6, 2.4), (1230, 200), "c")], after=True),
        dict(cap="It should read about 24 V. If it does not, unplug it and stop here.", hold=4.5,
             labels=[]),
        dict(cap="Take the probes away. Unplug. Wait until the green light goes out.",
             set=dict(cam=ALL, probe_red=None, probe_black=None, lcd="0.0"), to=dict(plug=0.0), move=1.8, hold=3.5, end=dict(psu_led=False)),
    ]),
    dict(n="5", title="Feed the Dig-Quad", beats=[
        dict(cap="Take any USB cable out of the board. Leave the strip off for now.",
             set=dict(show=SUPPLY + BOARD + ["fuse3"], cam=((9, -42, 34), (10.5, -4.5, 0), 40)), hold=4.0,
             labels=[("USB port: empty", (0.8, 1.4, 2.0), (560, 480), "c")]),
        dict(cap="+V goes through the 3 A fuse to the red MAIN + block.",
             to=dict(wires={**CORDS, "board_plus": 1.0}), move=2.2, hold=3.5,
             labels=[("3 A fuse", (9, -9.8, 1.2), (900, 780), "c"), ("MAIN +", (-3, 0.0, 1.6), (150, 440), "c"), ("+V", up(T("+V2")), (1230, 340), "c")], after=True),
        dict(cap="\u2013V goes to the black MAIN GND block. Use black 18 AWG wire.",
             to=dict(wires={**CORDS, **FEED}), move=2.2, hold=3.5,
             labels=[("MAIN GND", (3.1, 0.0, 1.6), (930, 330), "c"), ("\u2013V", up(T("-V1")), (1230, 340), "c")], after=True),
        dict(cap="Check it twice: red to +, black to GND. Leave the small orange VEXT block empty.",
             set=dict(cam=((0.3, -15.5, 17), (0.3, -0.6, 0.5), 47)), hold=5.0,
             labels=[("MAIN +", (-4.0, 0.3, 1.9), (160, 420), "c"), ("GND", (4.1, 0.3, 1.9), (1770, 420), "c"), ("VEXT: empty", (-0.5, -0.4, 1.5), (985, 740), "c")]),
    ]),
    dict(n="6", title="Set up WLED before the strip", beats=[
        dict(cap="Plug in. The board starts, with no strip on it.",
             set=dict(cam=ALL), to=dict(plug=1.0), move=1.8, hold=2.5, end=dict(psu_led=True)),
        dict(cap="Open WLED on your phone. A new board starts its own Wi-Fi network, QuinLED-AP: join that first.",
             set=dict(show=SUPPLY + BOARD + ["fuse3"] , cam=((8, -34, 27), (13, -2.5, 0), 34), panel=0), hold=6.0),
        dict(cap="Go to Config, then LED & Hardware. Set the strip type, the length and the pin for LED1.",
             set=dict(panel=1), hold=6.5),
        dict(cap="Turn on both limiters. Set Custom, 77 mA per LED and 3000 mA. The default lets too much through.",
             set=dict(panel=2), hold=7.5),
        dict(cap="Save. Set the brightness low.",
             set=dict(panel=3), hold=3.0),
        dict(cap="Unplug. Wait until the green light goes out.",
             set=dict(panel=None, cam=ALL, show=SUPPLY + BOARD + ["fuse3"]), to=dict(plug=0.0), move=1.8, hold=2.5, end=dict(psu_led=False)),
    ]),
    dict(n="7", title="Trace the plug, not the colors", beats=[
        dict(cap="Find the reel's input end. The printed arrows point away from it, and the pads say DIN.",
             set=dict(show=["cu_bench", "cu_strip", "cu_reel"], wires={}, cam=((-10, 160, 40), (-10, 199, 0), 42)), hold=6.0,
             labels=[("Arrow: away from the input", (-1.6, 201.4, 0.4), (1250, 215), "c"), ("DIN", (-13.0, 201.0, 0.3), (830, 230), "c")]),
        dict(cap="Take the pigtail half that fits, and push it in until it clicks.",
             set=dict(show=["cu_bench", "cu_strip", "cu_reel", "cu_pig", "cu_pig_color"], cam=CU_CAM, cu_slide=0.0),
             to=dict(cu_slide=1.0), move=1.3, hold=3.0),
        dict(cap="The colors do not match across this plug. In the seller's photos, the reel's red meets blue.",
             hold=6.5, slots=True),
        dict(cap="Red to red would put 24 V on the data wire. So go by the pads, never by color.", hold=5.5, slots=True, bad=True),
        dict(cap="Set the meter to beep. Hold one probe on the 24V+ pad. Try each bare wire until it beeps.",
             set=dict(show=["cu_bench", "cu_strip", "cu_reel", "cu_pig", "cu_pig_gray"], lead_to_meter=False, lean=(-0.7, 0.0),
                      probe_red=("cu", "pad", "24V+"), probe_black=("cu", "bare", "GND")),
             path=dict(probe_black=[("cu", "bare", t) for t in ("GND", "FDIN", "DIN", "24V+")]), move=3.6, hold=2.5, beep="24V+", tags=["24V+"], after=True),
        dict(cap="Tag that wire 24V+. Do the same for DIN, FDIN and GND.",
             path=dict(probe_red=[("cu", "pad", t) for t in ("24V+", "DIN", "FDIN", "GND")], probe_black=[("cu", "bare", t) for t in ("24V+", "DIN", "FDIN", "GND")]),
             move=4.0, hold=2.0, tags=["24V+", "DIN", "FDIN", "GND"], after=True),
        dict(cap="From here the pigtail is drawn gray on purpose. Wire it by your tags.",
             set=dict(probe_red=None, probe_black=None), hold=4.5, tags=["24V+", "DIN", "FDIN", "GND"]),
    ]),
    dict(n="8", title="Connect the strip", beats=[
        dict(cap="Loosen the reel into a wide coil so it can cool. The bench is still unplugged.",
             set=dict(show=SUPPLY + BOARD + STRIP + NUTS + ["fuse3", "fuse4"], wires={**CORDS, **FEED, **PIGS}, cam=ALL, lean=(-0.75, 0)), hold=4.5),
        dict(cap="+V goes through the 4 A fuse to the wire you tagged 24V+.",
             set=dict(cam=((2, -56, 40), (2.5, -7.5, 0), 38)), to=dict(wires={**CORDS, **FEED, **PIGS, "strip_plus": 1.0}), move=2.2, hold=3.5,
             labels=[("4 A fuse", (2, -13.3, 1.2), (1010, 740), "c"), ("24V+", (-15.3, -9.7, 0.6), (420, 270), "c"), ("+V", up(T("+V1")), (1330, 290), "c")], after=True),
        dict(cap="\u2013V goes to two wires in one nut: GND and FDIN.",
             to=dict(wires={**CORDS, **FEED, **PIGS, "strip_plus": 1.0, "strip_minus": 1.0}), move=2.2, hold=3.5,
             labels=[("GND + FDIN", (-15.2, -14.0, 0.6), (290, 740), "c"), ("\u2013V", up(T("-V2")), (1330, 290), "c")], after=True),
        dict(cap="Now the data wire. The small ESP32 board covers the green screws, so lift it straight up out of its sockets.",
             set=dict(cam=BACK), to=dict(lift=1.0), move=2.2, hold=4.5),
        dict(cap="LED1 is the green screw nearest the black GND row. Put the data wire there.",
             to=dict(wires={**CORDS, **FEED, **PIGS, **RUN}), move=2.4, hold=3.5,
             labels=[("LED1", (1.59, 4.3, 1.7), (760, 740), "c"), ("GND row", (3.75, 4.3, 1.75), (330, 740), "c")], after=True),
        dict(cap="Push the ESP32 board back the same way round. Its antenna end sits over the green screws, every pin in a socket.",
             to=dict(lift=0.0), move=2.2, hold=4.5,
             labels=[("Antenna end", (0.75, 4.55, 1.8), (1090, 700), "c")], after=True),
        dict(cap="The other end of the data wire joins the wire you tagged DIN.",
             set=dict(cam=((2, -56, 40), (2.5, -7.5, 0), 38)), hold=4.5,
             labels=[("LED1", (1.59, 4.35, 1.6), (1130, 180), "c"), ("DIN", (-15.2, -5.4, 0.6), (420, 250), "c")]),
        dict(cap="Does your reel have a loose red and white pair? Cover each end. They are live when the strip is on.",
             set=dict(cam=((-27, -32, 22), (-24.5, -9.5, 0), 44), show=SUPPLY + BOARD + STRIP + NUTS + ["fuse3", "fuse4", "loosecap"]), hold=6.0,
             labels=[("Cover both ends", (-26.2, -13.0, 0.5), (1130, 740), "c")]),
    ]),
    dict(n="9", title="Check before you plug in", beats=[
        dict(cap="Look over every joint with the plug out. Tug each wire.",
             set=dict(cam=ALL), hold=10.0,
             checks=["Switch shows 115", "3 A fuse feeds the Dig-Quad", "4 A fuse feeds the strip", "24V+ goes to +V, by your tags", "GND and FDIN go to \u2013V", "No bare wire can touch another"]),
    ]),
    dict(n="10", title="Test one color at a time", beats=[
        dict(cap="Plug in. Keep the brightness low, and your hands off the supply.",
             to=dict(plug=1.0), move=1.8, hold=2.5, end=dict(psu_led=True)),
        dict(cap="In WLED, show each color alone. The whole strip should match.",
             set=dict(glow=("red", 0.0)), to=dict(glow=("red", 0.7)), move=0.4, hold=3.0, chip="Red"),
        dict(cap="In WLED, show each color alone. The whole strip should match.", set=dict(glow=("green", 0.7)), hold=1.8, chip="Green"),
        dict(cap="In WLED, show each color alone. The whole strip should match.", set=dict(glow=("blue", 0.7)), hold=1.8, chip="Blue"),
        dict(cap="In WLED, show each color alone. The whole strip should match.", set=dict(glow=("warm", 0.7)), hold=1.8, chip="Warm white"),
        dict(cap="In WLED, show each color alone. The whole strip should match.", set=dict(glow=("cool", 0.7)), hold=1.8, chip="Cool white"),
    ]),
    dict(n="11", title="Full white for one minute", beats=[
        dict(cap="Set full white and full brightness. The limiter holds it to a bit over half power, so it will not look its brightest.",
             set=dict(glow=("white", 0.7)), to=dict(glow=("white", 1.0)), move=1.0, hold=6.0, timer=(0, 60)),
        dict(cap="Flicker, a dark stretch, a smell or a hot wire? Unplug at once.", set=dict(glow=("white", 1.0)), hold=4.5, timer=(60, 60)),
        dict(cap="Unplug. All colors and full white passed? The reel is good, and you can buy the rest.",
             set=dict(psu_led=True), to=dict(plug=0.0, glow=("white", 0.0)), move=1.6, hold=5.5, end=dict(psu_led=False, glow=None)),
    ]),
]
