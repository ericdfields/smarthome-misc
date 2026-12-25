"""Builds the bench and every part in Blender, and moves them to match a state.

The parts are original models. Sizes and terminal order follow the makers' drawings;
logos are left off on purpose.
"""
import math
import os

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

import wiring as W

HERE = os.path.dirname(os.path.abspath(__file__))

COLORS = {
    "red": "#c8281e", "black": "#1d1d1f", "white": "#f3f3ef", "green": "#1f8a4c",
    "blue": "#2b4fae", "yellow": "#e8b21c", "gray": "#9a9b9e", "steel": "#b9bfc4",
    "steel2": "#9aa1a7", "wood": "#d8b98c", "wood2": "#c7a473", "wall": "#e9e4d8",
    "pcb": "#1b3f7c", "pcb2": "#d9c48a", "termred": "#d5432f", "termgreen": "#8fcf9f",
    "termblack": "#2b2c30", "amber": "#c8792a", "orange": "#e07a22", "module": "#e9e9e6",
    "chip": "#26272b", "screw": "#8f9499", "paper": "#fbfaf6", "ink": "#22211d",
    "strip": "#f6f7f8", "cob": "#fffdf2", "copper": "#b9683a", "led_off": "#4d6b55",
    "led_on": "#35e06a", "meter": "#e0a81e", "lcd": "#b9c7a6", "violet": "#7a4fa3",
    "pink": "#ef8fae", "card": "#c9ab80", "switch": "#c8281e", "lever": "#ee7d1b",
    "handle": "#c8281e", "brass": "#c9a24a",
}


def rgb(name):
    h = COLORS.get(name, name).lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]


_mats = {}


def mat(name, alpha=1.0, metal=0.0, rough=0.6):
    key = (name, alpha, metal, rough)
    if key not in _mats:
        m = bpy.data.materials.new(str(key))
        m.diffuse_color = (*rgb(name), alpha)
        m.metallic, m.roughness = metal, rough
        _mats[key] = m
    return _mats[key]


groups = {}


def add(ob, group, material=None):
    bpy.context.collection.objects.link(ob)
    if material:
        ob.data.materials.append(material)
    groups.setdefault(group, []).append(ob)
    return ob


def box(group, size, loc, color, bevel=0.06, rot=0.0, **kw):
    sx, sy, sz = (s / 2 for s in size)
    v = [(x, y, z) for x in (-sx, sx) for y in (-sy, sy) for z in (-sz, sz)]
    f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    me = bpy.data.meshes.new("box")
    me.from_pydata(v, [], f)
    ob = add(bpy.data.objects.new("box", me), group, mat(color, **kw))
    ob.location = loc
    ob.rotation_euler[2] = rot
    if bevel:
        b = ob.modifiers.new("b", "BEVEL")
        b.width, b.segments = min(bevel, min(size) * 0.45), 2
    return ob


def cyl(group, r, h, loc, color, axis="z", n=40, r2=None, **kw):
    me = bpy.data.meshes.new("cyl")
    r2 = r if r2 is None else r2
    v, f = [], []
    for k in range(n):
        a = 2 * math.pi * k / n
        v += [(r * math.cos(a), r * math.sin(a), -h / 2), (r2 * math.cos(a), r2 * math.sin(a), h / 2)]
    for k in range(n):
        a, b = 2 * k, 2 * ((k + 1) % n)
        f.append((a, b, b + 1, a + 1))
    f.append(tuple(range(2 * n - 2, -1, -2)))
    f.append(tuple(range(1, 2 * n, 2)))
    me.from_pydata(v, [], f)
    for p in me.polygons[:-2]:
        p.use_smooth = True
    ob = add(bpy.data.objects.new("cyl", me), group, mat(color, **kw))
    ob.location = loc
    if axis == "y":
        ob.rotation_euler[0] = math.pi / 2
    if axis == "x":
        ob.rotation_euler[1] = math.pi / 2
    return ob


_fonts = {}


def text(group, s, loc, size, color="ink", rot=(0, 0, 0), font="SourceSans3-SemiBold", align="CENTER"):
    if font not in _fonts:
        _fonts[font] = bpy.data.fonts.load(os.path.join(HERE, "fonts", font + ".ttf"))
    cu = bpy.data.curves.new("t", "FONT")
    cu.body, cu.size, cu.font = s, size, _fonts[font]
    cu.align_x, cu.align_y = align, "CENTER"
    ob = add(bpy.data.objects.new("t", cu), group, mat(color))
    ob.location, ob.rotation_euler = loc, rot
    return ob


def smooth_path(pts, r=1.2, n=6):
    """Round the corners of a polyline, so that wires bend like wires."""
    pts = [Vector(p) for p in pts]
    out = [pts[0]]
    for a, b, c in zip(pts, pts[1:], pts[2:]):
        d1, d2 = (a - b), (c - b)
        k = min(r, d1.length * 0.48, d2.length * 0.48)
        p, q = b + d1.normalized() * k, b + d2.normalized() * k
        for i in range(n + 1):
            t = i / n
            out.append(p * (1 - t) ** 2 + b * 2 * t * (1 - t) + q * t ** 2)
    out.append(pts[-1])
    return out


def set_path(ob, pts, r=1.2):
    cu = ob.data
    cu.splines.clear()
    sm = smooth_path(pts, r)
    sp = cu.splines.new("POLY")
    sp.points.add(len(sm) - 1)
    for p, q in zip(sp.points, sm):
        p.co = (*q, 1)


def wire(group, pts, color, radius=0.13, r=1.2, bare=True):
    cu = bpy.data.curves.new("w", "CURVE")
    cu.dimensions, cu.bevel_depth, cu.bevel_resolution = "3D", radius, 4
    cu.use_fill_caps = True
    ob = add(bpy.data.objects.new("w", cu), group, mat(color, rough=0.45))
    set_path(ob, pts, r)
    ob["path"] = [c for p in smooth_path(pts, r) for c in p]
    return ob


def screw(group, x, y, z, r=0.27, slot="cross"):
    cyl(group, r, 0.12, (x, y, z), "screw", n=24, metal=0.6, rough=0.35)
    box(group, (r * 1.4, 0.06, 0.05), (x, y, z + 0.06), "chip", 0, rot=0.5)
    if slot == "cross":
        box(group, (r * 1.4, 0.06, 0.05), (x, y, z + 0.06), "chip", 0, rot=0.5 + math.pi / 2)


# ---------------------------------------------------------------- the bench

def build_bench():
    box("bench", (136, 58, 3), (0, 0, -1.5), "wood", 0.3)
    for y in (-14.5, 0, 14.5):
        box("bench", (136, 0.12, 0.02), (0, y, 0.0), "wood2", 0)
    box("bench", (136, 1.6, 34), (0, 29.6, 14), "wall", 0.2)
    # The outlet, on the wall behind the bench.
    x, y, z = OUTLET
    box("bench", (7, 0.5, 11.4), (x, 28.6, z), "paper", 0.25)
    for dz in (2.2, -2.2):
        cyl("bench", 1.7, 0.2, (x, 28.3, z + dz), "white", "y")
        box("bench", (0.22, 0.1, 0.95), (x - 0.62, 28.18, z + dz + 0.3), "ink", 0)
        box("bench", (0.22, 0.1, 0.75), (x + 0.62, 28.18, z + dz + 0.3), "ink", 0)
        cyl("bench", 0.27, 0.1, (x, 28.18, z + dz - 0.72), "ink", "y", n=20)


OUTLET = (43.0, 28.0, 15.0)
PLUG_OUT = Vector((42.0, -9.5, 1.35))
PLUG_IN = Vector((43.0, 26.2, 17.2))


# ---------------------------------------------------------------- the supply

def build_supply():
    g = "supply"
    X, Y = W.SUPPLY
    w, d, h = 11.5, 21.5, 3.0
    box(g, (w, d, 0.15), (X, Y + d / 2, 0.08), "steel", 0.03, metal=0.4)
    box(g, (w, d - 2.4, 0.15), (X, Y + 2.4 + (d - 2.4) / 2, h - 0.08), "steel", 0.03, metal=0.4)
    box(g, (0.15, d, h - 0.1), (X - w / 2 + 0.08, Y + d / 2, h / 2), "steel", 0.03, metal=0.4)
    # The right side has a window for the 115/230 switch.
    sy, sz = Y + 11.2, 1.95
    xr = X + w / 2 - 0.08
    box(g, (0.15, 10.2, h - 0.1), (xr, Y + 5.1, h / 2), "steel", 0.03, metal=0.4)
    box(g, (0.15, 9.3, h - 0.1), (xr, Y + 16.85, h / 2), "steel", 0.03, metal=0.4)
    box(g, (0.15, 2.0, 1.4), (xr, sy, 0.75), "steel", 0, metal=0.4)
    box(g, (0.15, 2.0, 0.5), (xr, sy, 2.7), "steel", 0, metal=0.4)
    box(g, (0.1, 2.1, 1.1), (xr - 0.35, sy, sz), "chip", 0)
    # The slider carries both numbers. Only the one in the window shows.
    s = box("switch", (0.25, 3.7, 0.92), (xr - 0.2, sy, sz), "switch", 0)
    e = (math.pi / 2, 0, math.pi / 2)
    t1 = text("switch", "115", (xr - 0.06, sy + 0.95, sz - 0.02), 0.95, "paper", e, "Archivo-Bold")
    t2 = text("switch", "230", (xr - 0.06, sy - 0.95, sz - 0.02), 0.95, "paper", e, "Archivo-Bold")
    for o in (s, t1, t2):
        o["y0"] = o.location.y
    box(g, (w - 0.3, 0.15, h - 0.3), (X, Y + d - 0.1, h / 2), "steel", 0.02, metal=0.4)
    box(g, (w - 0.4, 2.6, 0.12), (X, Y + 1.3, 0.35), "pcb2", 0)
    box(g, (w - 0.4, 0.1, h - 0.4), (X, Y + 2.7, h / 2), "chip", 0)
    # Fan grille and vents.
    fx, fy = X - 1.6, Y + 16.8
    for r in (1.0, 1.7, 2.4):
        for k in range(4):
            a0 = k * math.pi / 2 + 0.2
            pts = [(fx + r * math.cos(a0 + t * 1.17 / 6), fy + r * math.sin(a0 + t * 1.17 / 6), h - 0.02) for t in range(7)]
            wire(g, pts, "chip", 0.13, 0.01)
    for sx in (-3, 3):
        for k in range(3):
            box(g, (3.4, 0.28, 0.04), (X + sx, Y + 5.6 + k * 0.85, h), "chip", 0.02)
    # Label strip over the terminals, as printed on the case.
    zt = h + 0.02
    box(g, (w - 0.3, 1.5, 0.03), (X, Y + 3.3, h), "paper", 0)
    tx = {n: W.supply_terminal(n)[0] for n in W.SUPPLY_ORDER}
    ly = Y + 2.95
    text(g, "+V", (tx["+V2"], ly, zt), 0.8, font="Archivo-Bold")
    text(g, "\u2013V", (tx["-V2"], ly, zt), 0.8, font="Archivo-Bold")
    text(g, "N", (tx["N"], ly, zt), 0.8, font="Archivo-Bold")
    text(g, "L", (tx["L"], ly, zt), 0.8, font="Archivo-Bold")
    gx = tx["FG"]
    box(g, (0.07, 0.35, 0.02), (gx, ly + 0.22, zt), "ink", 0)
    for k, ww in enumerate((0.6, 0.4, 0.2)):
        box(g, (ww, 0.07, 0.02), (gx, ly + 0.03 - k * 0.16, zt), "ink", 0)
    for n in ("+V1", "-V1", "FG", "N", "L"):
        box(g, (0.04, 0.8, 0.02), (tx[n] - W.SUPPLY_PITCH / 2, ly, zt), "ink", 0)
    # The terminal block, and the light and trim knob beside it.
    x0 = tx["+V1"] - W.SUPPLY_PITCH / 2
    x1 = tx["L"] + W.SUPPLY_PITCH / 2
    box(g, (x1 - x0 + 0.1, 1.5, 0.8), ((x0 + x1) / 2, Y + 0.95, 0.75), "termblack", 0.03)
    box(g, (x1 - x0 + 0.1, 0.35, 1.5), ((x0 + x1) / 2, Y + 1.75, 1.1), "termblack", 0.03)
    for k in range(10):
        box(g, (0.12, 1.5, 1.3), (x0 + k * W.SUPPLY_PITCH, Y + 0.95, 1.15), "termblack", 0.02)
    for n in W.SUPPLY_ORDER:
        x, y, _ = W.supply_terminal(n)
        box(g, (0.72, 0.85, 0.08), (x, y, 1.2), "screw", 0.02, metal=0.6)
        screw(g, x, y + 0.05, 1.42, 0.29)
    cyl(g, 0.35, 0.5, (X - 4.2, Y + 1.0, 0.65), "white")
    cyl("psu_led", 0.17, 0.5, (X - 4.95, Y + 1.0, 0.7), "led_off", n=20)


# ---------------------------------------------------------------- the Dig-Quad

def build_board():
    g = "board"
    X, Y = W.BOARD
    box("mat", (15, 9.5, 0.25), (X, Y, 0.12), "card", 0.05)
    z = 0.5
    box(g, (10, 4.9, 0.16), (X, Y, z), "pcb", 0.03)
    t = z + 0.08

    def px(u, v):
        return X + (u - 732) / 132, Y + (412 - v) / 132

    def block(u0, u1, v0, v1, h, color, **kw):
        a, b = px(u0, v1), px(u1, v0)
        return box(g, (b[0] - a[0], b[1] - a[1], h), ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, t + h / 2), color, 0.04, **kw)

    block(150, 620, 92, 193, 0.95, "termred")
    for k in range(7):
        x, y = px(184 + 67 * k, 132)
        screw(g, x, y, t + 0.96, 0.17, "slot")
    block(708, 975, 92, 193, 0.95, "termgreen")
    for k in range(4):
        x, y = px(741 + 67 * k, 132)
        screw(g, x, y, t + 0.96, 0.17, "slot")
    block(1055, 1393, 92, 193, 0.95, "termblack")
    for k in range(5):
        x, y = px(1093 + 67 * k, 132)
        screw(g, x, y, t + 0.96, 0.17, "slot")
    block(1293, 1398, 298, 430, 0.95, "termblack")
    for v in (331, 397):
        x, y = px(1362, v)
        screw(g, x, y, t + 0.96, 0.17, "slot")
    # Large MAIN inputs with their amber flip covers.
    for u0, u1, c, us in ((130, 412, "termred", (202, 341)), (1055, 1338, "termblack", (1135, 1274))):
        block(u0, u1, 492, 735, 0.75, c)
        block(u0, u1, 492, 540, 1.7, c)
        for u in (u0 + 8, (u0 + u1) / 2, u1 - 8):
            block(u - 8, u + 8, 492, 735, 1.45, c)
        for u in us:
            x, y = px(u, 612)
            box(g, (0.8, 0.95, 0.08), (x, y, t + 0.8), "brass", 0.02, metal=0.5)
            screw(g, x, y, t + 0.92, 0.3)
        a, b = px(u0 + 12, 735), px(u1 - 12, 535)
        box("covers", (b[0] - a[0], b[1] - a[1], 0.06), ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, t + 1.62), "amber", 0.02, alpha=0.35)
    for u in (140, 234, 331, 427, 522):
        block(u - 34, u + 34, 315, 455, 0.45, "module")
        block(u - 14, u + 14, 340, 428, 0.55, "chip")
    x, y = px(500, 608)
    cyl(g, 0.62, 1.9, (x, y, t + 0.95), "blue", rough=0.35)
    cyl(g, 0.5, 0.04, (x, y, t + 1.91), "steel")
    block(597, 729, 628, 730, 0.85, "orange")
    for u in (629, 696):
        x, y = px(u, 692)
        screw(g, x, y, t + 0.86, 0.17, "slot")
    block(742, 845, 620, 712, 0.6, "white")
    # Two rows of sockets hold the small ESP32 board, which covers the green data screws.
    block(677, 709, 100, 405, 0.75, "chip")
    block(980, 1048, 100, 405, 0.75, "chip")
    for k in range(9):
        for u in (693, 997, 1031):
            block(u - 7, u + 7, 112 + 34 * k, 126 + 34 * k, 0.77, "steel2")

    def on(u0, u1, v0, v1, h, c, dz=0.0, **kw):
        a, b = px(u0, v1), px(u1, v0)
        ob = box("module", (b[0] - a[0], b[1] - a[1], h), ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, t + 1.09 + dz + h / 2), c, 0.03, **kw)
        ob["home"] = list(ob.location)

    on(627, 1037, 97, 542, 0.12, "module", -0.12)
    on(742, 917, 54, 127, 0.1, "chip")
    on(742, 917, 127, 267, 0.25, "steel2", metal=0.4)
    on(772, 890, 432, 547, 0.32, "steel", metal=0.5)
    on(635, 675, 452, 502, 0.15, "chip")
    on(993, 1030, 452, 502, 0.15, "chip")
    for k in range(9):
        for u in (645, 679, 983, 1016):
            on(u - 8, u + 8, 111 + 34 * k, 127 + 34 * k, 0.06, "brass")
    for u in (662, 1000):
        on(u - 14, u + 14, 105, 395, 0.55, "steel2", -0.67)
    # Printed words that matter for this test.
    f = "Archivo-Bold"
    lx, ly = px(250, 474)
    text(g, "+ MAIN", (lx, ly, t + 0.01), 0.27, "paper", font=f)
    lx, ly = px(1215, 470)
    text(g, "GND", (lx, ly, t + 0.01), 0.27, "paper", font=f)
    lx, ly = px(660, 588)
    text(g, "VEXT", (lx, ly, t + 0.01), 0.2, "paper", font=f)
    for k in range(4):
        lx, ly = px(741 + 67 * k, 216)
        text(g, f"LED{4 - k}", (lx, ly, t + 0.01), 0.2, "paper", (0, 0, math.pi), f)
    return px


# ---------------------------------------------------------------- the strip

def ribbon(group, path, width, color, z0, thick=0.1, normal_out=0.0):
    """A band standing on edge that follows a path on the bench."""
    v, f = [], []
    n = len(path)
    for i, (x, y) in enumerate(path):
        a = path[max(i - 1, 0)]
        b = path[min(i + 1, n - 1)]
        d = Vector((b[0] - a[0], b[1] - a[1])).normalized()
        nx, ny = -d.y, d.x
        for off in (normal_out - thick / 2, normal_out + thick / 2):
            for z in (z0, z0 + width):
                v.append((x + nx * off, y + ny * off, z))
    for i in range(n - 1):
        a, b = 4 * i, 4 * (i + 1)
        f += [(a, b, b + 1, a + 1), (a + 2, a + 3, b + 3, b + 2), (a + 1, b + 1, b + 3, a + 3), (a, a + 2, b + 2, b)]
    f += [(0, 1, 3, 2), (4 * n - 4, 4 * n - 2, 4 * n - 1, 4 * n - 3)]
    me = bpy.data.meshes.new("rib")
    me.from_pydata(v, [], f)
    return add(bpy.data.objects.new("rib", me), group, mat(color))


def coil_path():
    """About five metres, wound loosely, input end outside and nearest you."""
    pts, th, length = [], -math.pi / 2, 0.0
    r, last = 13.5, None
    while length < 500 and r > 6.2:
        rr = r + 0.25 * math.sin(3 * th)
        p = (W.COIL[0] + rr * math.cos(th), W.COIL[1] + rr * math.sin(th))
        if last:
            length += math.dist(p, last)
        pts.append(p)
        last = p
        th -= 0.05
        r -= 0.05 * 0.92 / (2 * math.pi)
    return pts, length


def build_strip():
    p, length = coil_path()
    ribbon("strip", p, 1.5, "strip", 0.05)
    # The coil turns clockwise, so the side that faces out is on the left of its path.
    ribbon("cob", p, 0.42, "cob", 0.59, thick=0.05, normal_out=0.08)
    return length


def build_plug():
    """The mated plug on the bench: reel wires in the seller's colours, pigtail in gray."""
    x, y = W.JST
    p, _ = coil_path()
    ex, ey = p[0]
    for i, (_, reel, _) in enumerate(W.SLOTS):
        dy = 0.45 - 0.3 * i
        wire("jst", [(ex + 0.2, ey, 0.4 + 0.25 * (3 - i)), (ex + 3, ey - 0.6 + dy, 0.5), (x - 3, y + dy, 0.35), (x - 0.9, y + dy, 0.35)], reel, 0.1, 1.5)
    box("jst", (1.7, 1.5, 0.7), (x, y, 0.36), "chip", 0.05)
    box("jst", (1.3, 1.2, 0.6), (x + 1.3, y, 0.36), "termblack", 0.05)
    # Some reels carry a spare power pair at this end. Both ends are capped.
    for c, yy, tipx in (("red", -12.2, -30.0), ("white", -13.6, -31.0)):
        wire("loose", [(ex + 0.1, ey, 0.3), (ex - 0.5, ey - 1.5, 0.3), (ex + 1, yy, 0.2), (tipx + 4, yy, 0.2)], c, 0.1, 1.5)
        cyl("loosecap", 0.24, 1.4, (tipx + 4.4, yy, 0.25), "yellow", "x", n=20)


def nut_port(ref):
    name, port = ref.split(":")
    x, y = W.NUTS[name]
    k = int(port)
    # Port 0 opens to the right (supply side). Ports 1 and 2 open to the left (reel side).
    return (x + 0.75, y, 0.4) if k == 0 else (x - 0.75, y + (0.32 if k == 1 else -0.32), 0.4)


def build_nuts():
    for name, (x, y) in W.NUTS.items():
        box(name, (1.9, 1.85, 0.8), (x, y, 0.42), "module", 0.08, alpha=0.45)
        for k in range(3):
            box(name, (1.1, 0.5, 0.18), (x + 0.1, y - 0.6 + 0.6 * k, 0.92), "lever", 0.05)
        box(name, (0.25, 1.6, 0.4), (x, y, 0.4), "screw", 0.02, metal=0.5)


def build_fuse(group, x, y, amps):
    color = {3: "violet", 4: "pink"}[amps]
    box(group, (3.6, 1.7, 1.1), (x, y, 0.58), "termblack", 0.15)
    box(group, (2.0, 0.55, 1.0), (x, y, 1.6), color, 0.08)
    text(group, str(amps), (x, y, 2.115), 0.62, "paper" if amps == 3 else "ink", font="Archivo-Bold")
    box(group, (2.9, 1.35, 1.25), (x, y, 1.75), "white", 0.15, alpha=0.18)


FUSES = {"fuse3": (9.0, -9.0, 3), "fuse4": (2.0, -12.5, 4)}


def wire_paths():
    st, bt = W.supply_terminal, W.board_terminal
    low = 0.22
    p = {}

    def drop(name, y):
        x, ty, z = st(name)
        return [(x, ty + 0.1, 1.3), (x, ty - 1.0, 1.25), (x, ty - 1.9, low + 0.5), (x, y, low)]

    x, y, z = bt("MAIN-")
    # Crosses over the two red wires on the way out, so lift it there.
    s = drop("-V1", -6.9)
    p["board_minus"] = s[:-1] + [(s[-1][0], -6.9, 1.0), (22.6, -6.9, 1.1), (20.2, -6.9, 1.0), (18, -6.5, low), (x + 1.5, -5.0, low), (x, -3.0, 0.5), (x, y - 1.2, z - 0.1), (x, y + 0.2, z)]
    x, y, z = bt("MAIN+")
    fx, fy, _ = FUSES["fuse3"]
    # Hops over the other red wire.
    s = drop("+V2", fy)
    p["board_plus"] = s[:-1] + [(s[-1][0], -7.5, low), (s[-1][0], fy, 0.95), (19.9, fy, 0.95), (17.8, fy, low)] + [(fx + 1.8, fy, 0.5), (fx - 1.8, fy, 0.5), (x + 1.0, fy, low), (x, -5.5, low), (x, -3.0, 0.5), (x, y - 1.2, z - 0.1), (x, y + 0.2, z)]
    fx, fy, _ = FUSES["fuse4"]
    a = nut_port("nut24:0")
    p["strip_plus"] = drop("+V1", fy) + [(fx + 1.8, fy, 0.5), (fx - 1.8, fy, 0.5), (-6, fy, low), (-9, a[1], low), (a[0] + 1.2, a[1], 0.35), a]
    a = nut_port("nutG:0")
    p["strip_minus"] = drop("-V2", -16.2) + [(-7, -16.2, low), (-9.5, a[1], low), (a[0] + 1.2, a[1], 0.35), a]
    x, y, z = bt("LED1")
    a = nut_port("nutD:0")
    p["strip_data"] = [(x, y - 0.35, z), (x, y + 0.9, z), (x, y + 2.6, 0.3), (-7.6, y + 2.6, low), (-9.2, a[1] + 1.5, low), (-10.4, a[1], 0.3), a]
    for i, tag in enumerate(W.PIGTAIL):
        b = nut_port(W.WIRES["pig_" + tag][1])
        sx, sy = W.JST[0] + 1.9, W.JST[1] + 0.45 - 0.3 * i
        p["pig_" + tag] = [(sx, sy, 0.35), (sx + 1.6, sy, 0.3), (b[0] - 1.6, b[1], 0.32), b]
    return p


CORD_JOIN = Vector((36.0, -11.0, 0.45))


def build_wires():
    p = wire_paths()
    for n, pts in p.items():
        color = W.WIRES[n][2]
        thin = n.startswith("pig_")
        wire("wire:" + n, pts, color, 0.1 if thin else 0.16, 1.0)
    for k, n in (("L", "cord_L"), ("N", "cord_N"), ("FG", "cord_G")):
        x, y, z = W.supply_terminal(k)
        dy = {"L": 0.3, "N": 0.0, "FG": -0.3}[k]
        # Grow from the cord to the screw.
        front = {"L": -7.4, "N": -8.2, "FG": -9.0}[k]
        pts = [tuple(CORD_JOIN + Vector((0, dy, 0))), (x + 3.2, front + dy - 0.6, 0.4), (x, front + 0.9, 0.7), (x, y - 1.1, 1.25), (x, y + 0.1, 1.3)]
        wire("wire:" + n, pts, W.WIRES[n][2], 0.17, 1.0)
    wire("cord", [(0, 0, 0), (1, 0, 0)], "chip", 0.36, 4.0)
    # The plug, built at the origin with its blades pointing along +y.
    for ob in (
        box("plug", (2.7, 3.0, 2.4), (0, 0, 0), "chip", 0.4),
        box("plug", (0.15, 1.9, 0.75), (-0.62, 2.3, 0.3), "brass", 0.02, metal=0.7),
        box("plug", (0.15, 1.9, 0.62), (0.62, 2.3, 0.3), "brass", 0.02, metal=0.7),
        cyl("plug", 0.24, 2.1, (0, 2.4, -0.62), "brass", "y", n=20, metal=0.7),
        cyl("plug", 0.55, 1.6, (0, -2.1, 0), "chip", "y", n=24),
    ):
        ob["home"] = list(ob.location)


# ---------------------------------------------------------------- tools

METER = (36.0, -20.5)


def build_tools():
    x, y = METER
    box("meter", (8.2, 15, 3.0), (x, y, 1.5), "meter", 0.6)
    box("meter", (7.0, 13.8, 0.2), (x, y, 3.0), "chip", 0.3)
    box("meter", (6.0, 3.6, 0.15), (x, y + 4.5, 3.12), "lcd", 0.1)
    groups["lcd"] = [text("meter", "", (x + 2.6, y + 4.4, 3.22), 2.3, "ink", font="IBMPlexMono-Medium", align="RIGHT")]
    groups["meter"].pop()
    cyl("meter", 2.1, 0.5, (x, y - 0.8, 3.3), "steel2")
    box("meter", (0.4, 1.8, 0.3), (x - 0.4, y - 0.3, 3.6), "paper", 0.05, rot=0.5)
    for dx, c in ((-1.6, "chip"), (1.6, "red")):
        cyl("meter", 0.55, 0.5, (x + dx, y - 5.4, 3.2), c, n=24)
    # Screwdriver, wire stripper and phone, for the parts picture.
    tx, ty = 8.0, -23.0
    cyl("tools", 0.95, 8, (tx - 4, ty, 0.95), "handle", "x", rough=0.4)
    cyl("tools", 0.28, 9, (tx + 4.5, ty, 0.95), "steel2", "x", metal=0.6)
    box("tools", (1.6, 0.6, 0.12), (tx + 9.6, ty, 0.95), "steel2", 0.02, metal=0.6)
    sx, sy = -12.0, -23.0
    for s in (1, -1):
        wire("tools", [(sx + 1, sy, 0.5), (sx - 3, sy + 1.1 * s, 0.5), (sx - 10, sy + 2.0 * s, 0.5)], "blue", 0.55, 3)
        wire("tools", [(sx, sy, 0.6), (sx + 2, sy + 0.55 * s, 0.6), (sx + 6, sy + 0.18 * s, 0.6)], "steel2", 0.42, 1)
    cyl("tools", 0.8, 1.0, (sx + 0.4, sy, 0.7), "screw", metal=0.6)
    build_phone("tools", 24.0, -20.5)
    for hx, c in ((-41.0, "red"), (-34.0, "black")):
        pts = [(hx + (2.6 + 0.12 * math.sin(k)) * math.cos(k * 0.3), -20 + (2.6 + 0.12 * math.sin(k)) * math.sin(k * 0.3), 0.2 + 0.004 * k) for k in range(130)]
        wire("hanks", pts + [(hx + 4.2, -22.5, 0.2)], c, 0.16, 0.05)


def build_phone(g, x, y):
    box(g, (7.2, 14.8, 0.8), (x, y, 0.42), "chip", 0.35)
    box(g, (6.6, 14.0, 0.05), (x, y, 0.84), "lcd", 0.02)


def probe(group, color):
    """A meter probe with its tip at the origin, leaning back toward you."""
    for ob in (
        cyl(group, 0.1, 1.6, (0, 0, 0.8), "steel2", n=16, r2=0.12, metal=0.6),
        cyl(group, 0.42, 6.5, (0, 0, 4.7), color, n=24, r2=0.5, rough=0.4),
        cyl(group, 0.72, 0.3, (0, 0, 2.0), color, n=24),
    ):
        ob["home"] = list(ob.location)


def place_probe(group, tip, lean=(-0.75, 0.0)):
    from mathutils import Euler, Matrix
    m = Matrix.Translation(tip) @ Euler((lean[0] * -1, lean[1], 0)).to_matrix().to_4x4()
    for ob in groups[group]:
        ob.matrix_world = m @ Matrix.Translation(ob["home"])


# ---------------------------------------------------------------- close-up of the plug

CU = (0.0, 200.0)       # a separate bench far behind the first
CUS = 3.0               # drawn three times life size


def build_closeup():
    X, Y = CU
    s = CUS
    box("cu_bench", (400, 160, 2), (X, Y, -1), "wood", 0.2)
    g = "cu_strip"
    L = 8.4 * s
    x0 = X - 16.0       # left edge of the strip: the input end
    w = 1.5 * s
    box(g, (L + 30, w, 0.12), (x0 + (L + 30) / 2, Y, 0.07), "strip", 0.02)
    box(g, (L + 28.6, 0.42 * s, 0.35), (x0 + 1.4 + (L + 28.6) / 2, Y, 0.25), "cob", 0.12)
    rows = [0.62 * s, 0.38 * s, -0.38 * s, -0.62 * s]
    for (pad, reel, pig), dy in zip(W.SLOTS, rows):
        box(g, (1.5, 0.42, 0.06), (x0 + 0.75, Y + dy, 0.16), "copper", 0.02, metal=0.4)
        cyl(g, 0.24, 0.3, (x0 + 0.45, Y + dy, 0.2), "steel", n=20, metal=0.6)
        text(g, pad, (x0 + 1.8, Y + dy, 0.2), 0.52, "ink", font="Archivo-Bold", align="LEFT")
    ax, ay = x0 + 13, Y + rows[0] - 0.2
    box(g, (2.4, 0.16, 0.05), (ax, ay, 0.17), "ink", 0)
    me = bpy.data.meshes.new("arrow")
    me.from_pydata([(ax + 1, ay + 0.42, 0.2), (ax + 1, ay - 0.42, 0.2), (ax + 2.1, ay, 0.2)], [], [(0, 1, 2)])
    add(bpy.data.objects.new("arrow", me), g, mat("ink"))
    box(g, (2.6, 1.15, 0.5), (x0 + 13, Y + rows[2] - 0.3, 0.4), "chip", 0.05)
    # Reel tail: four wires into the socket half.
    jx = X - 26.5
    slot = [1.5 - k for k in range(4)]
    for (pad, reel, pig), dy, sy in zip(W.SLOTS, rows, slot):
        wire("cu_reel", [(x0 + 0.5, Y + dy, 0.3), (x0 - 2.0, Y + dy, 0.6), (jx + 5.0, Y + sy * 1.05, 0.7), (jx + 2.2, Y + sy * 1.05, 0.7)], reel, 0.3, 1.5)
    box("cu_reel", (4.4, 4.9, 1.5), (jx, Y, 0.8), "chip", 0.15)
    for sy in (2.75, -2.75):
        box("cu_reel", (2.4, 0.5, 0.9), (jx - 0.2, Y + sy, 0.8), "chip", 0.15)
    # Pigtail half: pins, latch and four wires. It slides in from the left.
    px = jx - 4.2
    for ob in (box("cu_pig", (4.4, 5.3, 1.9), (px, Y, 0.95), "termblack", 0.15), box("cu_pig", (3.4, 1.5, 0.25), (px + 0.2, Y, 2.0), "chip", 0.05)):
        ob["x0"] = ob.location.x
    for kind in ("color", "gray"):
        for (pad, reel, pig), sy in zip(W.SLOTS, slot):
            c = pig if kind == "color" else "gray"
            yy = sy * 2.6
            ob = wire("cu_pig_" + kind, [(px - 2.0, Y + sy * 1.05, 0.7), (px - 4.5, Y + sy * 1.05, 0.7), (px - 8.5, Y + yy, 0.5), (px - 15, Y + yy, 0.5)], c, 0.3, 2)
            ob["x0"] = 0.0
            ob = cyl("cu_pig_" + kind, 0.16, 1.4, (px - 15.6, Y + yy, 0.5), "steel", "x", n=16, metal=0.6)
            ob["x0"] = ob.location.x


def cu_point(kind, pad):
    k = [s[0] for s in W.SLOTS].index(pad)
    X, Y = CU
    if kind == "pad":
        return (X - 16.0 + 0.95, Y + [0.62, 0.38, -0.38, -0.62][k] * CUS, 0.2)
    slot = 1.5 - k
    if kind == "bare":
        return (X - 26.5 - 4.2 - 15.8, Y + slot * 2.6, 0.62)
    if kind == "reelwire":
        return (X - 26.5 + 4.2, Y + slot * 1.05, 0.9)
    if kind == "pigwire":
        return (X - 26.5 - 4.2 - 5.0, Y + slot * 1.4, 0.8)


# ---------------------------------------------------------------- set-up and state

def setup(width, height):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = "BLENDER_WORKBENCH"
    s.render.resolution_x, s.render.resolution_y = width, height
    s.render.image_settings.file_format = "PNG"
    s.render.image_settings.compression = 10
    s.view_settings.view_transform = "Standard"
    s.view_settings.exposure = 1.0
    s.world = bpy.data.worlds.new("w")
    s.world.color = rgb("wall")
    d = s.display
    d.render_aa = "5"
    sh = d.shading
    sh.light, sh.color_type = "STUDIO", "MATERIAL"
    sh.show_shadows, sh.shadow_intensity = True, 0.28
    sh.show_cavity, sh.cavity_type = True, "BOTH"
    sh.cavity_ridge_factor, sh.cavity_valley_factor = 0.6, 1.0
    sh.show_object_outline = True
    sh.object_outline_color = rgb("#4a4640")
    sh.show_specular_highlight = True
    d.light_direction = (0.35, 0.45, 0.82)
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
    bpy.context.collection.objects.link(cam)
    cam.data.sensor_width = 36
    cam.data.clip_end = 1000
    s.camera = cam
    build_bench()
    build_supply()
    build_board()
    length = build_strip()
    build_plug()
    build_nuts()
    for n, (x, y, a) in FUSES.items():
        build_fuse(n, x, y, a)
    build_wires()
    build_tools()
    probe("probe_red", "red")
    probe("probe_black", "chip")
    for c in ("red", "black"):
        wire("lead_" + c, [(0, 0, 0), (1, 0, 0)], "red" if c == "red" else "chip", 0.18, 3)
    build_closeup()
    return length


def look(cam, pos, target, lens):
    cam.location = pos
    cam.rotation_euler = (Vector(target) - Vector(pos)).to_track_quat("-Z", "Y").to_euler()
    cam.data.lens = lens


ALWAYS = {"bench"}


def apply(state):
    """Move everything to match one state. Anything the state leaves out is hidden."""
    show = ALWAYS | set(state["show"])
    wires = state.get("wires", {})
    for g, obs in groups.items():
        if g.startswith("wire:"):
            k = wires.get(g[5:], 0.0)
            vis = k > 0.001
            for o in obs:
                o.data.bevel_factor_end = k
        else:
            vis = g in show
        for o in obs:
            o.hide_render = not vis
    plug = state.get("plug", 0.0)
    if "plug" in show:
        k = plug
        pos = PLUG_OUT.lerp(PLUG_IN, k) + Vector((0, -6, 9)) * math.sin(math.pi * k)
        for o in groups["plug"]:
            o.location = pos + Vector(o["home"])
        tail = pos + Vector((0, -2.8, 0))
        mid = tail + Vector((-1.0, -4.0, 0))
        mid.z = max(0.4, tail.z * 0.35 if k > 0.5 else 0.4)
        sag = [tail, mid, Vector((40.5, -16.0 + 4 * k, 0.4)), CORD_JOIN + Vector((2.6, -0.8, 0)), CORD_JOIN]
        set_path(groups["cord"][0], sag, 3.0)
    # The ESP32 board lifts straight up first, then rests beside the Dig-Quad.
    k = state.get("lift", 0.0)
    rise, aside = min(1.0, k / 0.45), max(0.0, (k - 0.45) / 0.55)
    for o in groups["module"]:
        o.location = Vector(o["home"]) + Vector((9.6 * aside, 0.5 * aside, 3.2 * rise - 4.0 * aside ** 2))
    sw = state.get("switch", 1.0)
    for o in groups["switch"]:
        o.location.y = o["y0"] + 0.95 - 1.9 * sw
    on = state.get("psu_led", False)
    groups["psu_led"][0].data.materials[0] = mat("led_on" if on else "led_off")
    groups["lcd"][0].data.body = state.get("lcd", "")
    groups["lcd"][0].hide_render = "meter" not in show
    for c, key in (("red", "probe_red"), ("black", "probe_black")):
        tip = state.get(key)
        vis = tip is not None
        for o in groups[key] + groups["lead_" + c]:
            o.hide_render = not vis
        if vis:
            lean = state.get("lean", (-0.75, 0.0))
            place_probe(key, Vector(tip), lean)
            end = Vector(tip) + Vector((0, -math.sin(-lean[0]) * 8, math.cos(lean[0]) * 8))
            if state.get("lead_to_meter", True):
                m = Vector((METER[0] + (1.6 if c == "red" else -1.6), METER[1] - 5.4, 3.6))
                set_path(groups["lead_" + c][0], [end, end + Vector((0.5, -2.5, 0.5)), Vector((end.x + 3, METER[1] + 2 - (3 if c == "red" else 0), 0.5)), Vector((METER[0] - 6, METER[1] - 7, 0.5)), m + Vector((0, -2.5, 0)), m], 3)
            else:
                set_path(groups["lead_" + c][0], [end, end + Vector((0, -6, 1)), end + Vector((0, -40, -6))], 3)
    slide = state.get("cu_slide", 1.0)
    for g in ("cu_pig", "cu_pig_color", "cu_pig_gray"):
        for o in groups[g]:
            o.location.x = o["x0"] - 5.0 * (1 - slide)
    look(bpy.context.scene.camera, *state["cam"])
    bpy.context.view_layer.update()


def project(p):
    s = bpy.context.scene
    v = world_to_camera_view(s, s.camera, Vector(p))
    return v.x * s.render.resolution_x, (1 - v.y) * s.render.resolution_y, v.z


def render(path):
    bpy.context.scene.render.filepath = path
    bpy.ops.render.render(write_still=True)


def render_mask(path, group):
    """White where the group shows, black elsewhere. Used to light the strip in 2D."""
    s = bpy.context.scene
    sh = s.display.shading
    old = (sh.light, sh.color_type, sh.show_shadows, sh.show_cavity, sh.show_object_outline, sh.show_specular_highlight, tuple(s.world.color))
    colors = {}
    for o in bpy.data.objects:
        if o.type in {"MESH", "CURVE", "FONT"}:
            colors[o.name] = tuple(o.color)
            o.color = (0, 0, 0, 1)
    for o in groups[group]:
        o.color = (1, 1, 1, 1)
    sh.light, sh.color_type = "FLAT", "OBJECT"
    sh.show_shadows = sh.show_cavity = sh.show_object_outline = sh.show_specular_highlight = False
    s.world.color = (0, 0, 0)
    render(path)
    for n, c in colors.items():
        bpy.data.objects[n].color = c
    sh.light, sh.color_type, sh.show_shadows, sh.show_cavity, sh.show_object_outline, sh.show_specular_highlight = old[:6]
    s.world.color = old[6]
