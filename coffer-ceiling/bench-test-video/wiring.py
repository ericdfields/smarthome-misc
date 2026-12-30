"""The bench test's wiring as data. The scene draws these wires, and the tests check them.

Units are centimetres on the bench: x right, y away from you, z up.
Terminal order comes from the makers' own pages (see README.md, "Where each fact comes from").
"""

# Where each part sits on the bench.
SUPPLY = (24.0, -5.0)   # middle of the front edge, terminals facing you
BOARD = (0.0, 2.0)      # middle of the Dig-Quad, MAIN inputs facing you
COIL = (-35.0, 5.0)     # middle of the loosened reel

# Mean Well LRS-350-24, left to right with the terminals facing you.
SUPPLY_ORDER = ["+V1", "+V2", "+V3", "-V1", "-V2", "-V3", "FG", "N", "L"]
SUPPLY_PITCH = 0.95
SUPPLY_FIRST = -2.95


def supply_terminal(name):
    i = SUPPLY_ORDER.index(name)
    return (SUPPLY[0] + SUPPLY_FIRST + i * SUPPLY_PITCH, SUPPLY[1] + 0.75, 1.35)


# QuinLED Dig-Quad v4 seen as in the maker's top view, 10 x 5 cm.
def board_terminal(name):
    x, y = BOARD
    return {
        "MAIN+": (x - 2.96, y - 1.75, 1.42),
        "MAIN-": (x + 3.05, y - 1.75, 1.42),
        # The four green data screws run LED4, LED3, LED2, LED1, left to right.
        "LED4": (x + 0.07, y + 2.35, 0.75),
        "LED3": (x + 0.57, y + 2.35, 0.75),
        "LED2": (x + 1.08, y + 2.35, 0.75),
        "LED1": (x + 1.59, y + 2.35, 0.75),
    }[name]


# Lever nuts. Each has three ports; port 0 faces the supply side.
NUTS = {"nut24": (-13.0, -10.0), "nutG": (-13.0, -14.0), "nutD": (-13.0, -5.5)}
JST = (-22.6, -9.6)         # the reel's input plug and the pigtail half that fits it
PIGTAIL = ["24V+", "DIN", "FDIN", "GND"]   # tags, not colours

# name: (from, to, wire colour, gauge, fuse in line)
WIRES = {
    "cord_L": ("cord:L", "supply:L", "black", "cord", None),
    "cord_N": ("cord:N", "supply:N", "white", "cord", None),
    "cord_G": ("cord:G", "supply:FG", "green", "cord", None),
    "board_plus": ("supply:+V2", "board:MAIN+", "red", "16 AWG", 3),
    "board_minus": ("supply:-V1", "board:MAIN-", "black", "18 AWG", None),
    "strip_plus": ("supply:+V1", "nut24:0", "red", "16 AWG", 4),
    "strip_minus": ("supply:-V2", "nutG:0", "black", "18 AWG", None),
    "strip_data": ("board:LED1", "nutD:0", "yellow", "18 AWG", None),
    "pig_24V+": ("pigtail:24V+", "nut24:1", "gray", "22 AWG", None),
    "pig_DIN": ("pigtail:DIN", "nutD:1", "gray", "22 AWG", None),
    "pig_FDIN": ("pigtail:FDIN", "nutG:1", "gray", "22 AWG", None),
    "pig_GND": ("pigtail:GND", "nutG:2", "gray", "22 AWG", None),
}

# The reel and the pigtail as the seller photographs them, slot by slot.
SLOTS = [  # (strip pad, reel wire, pigtail wire)
    ("24V+", "red", "blue"),
    ("DIN", "green", "red"),
    ("FDIN", "blue", "green"),
    ("GND", "white", "black"),
]


def nets(names):
    """Group every point that the named wires join. A lever nut joins all its ports."""
    parent = {}

    def find(a):
        parent.setdefault(a, a)
        while parent[a] != a:
            a = parent[a]
        return a

    def norm(p):
        return p.split(":")[0] if p.startswith("nut") else p

    for n in names:
        a, b = (norm(p) for p in WIRES[n][:2])
        parent[find(a)] = find(b)
    groups = {}
    for p in parent:
        groups.setdefault(find(p), set()).add(p)
    return [g for g in groups.values()]
