#!/usr/bin/env python3
"""Render the bench test video.

  pip install bpy pillow              (bpy is Blender as a Python module)
  python make.py --storyboard         one picture per beat, in frames/
  python make.py                      the whole video, bench-test.mp4

Needs ffmpeg for the video. Frames that match the one before are not rendered twice.
"""
import argparse
import glob
import hashlib
import json
import math
import os
import subprocess
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter, ImageFont  # noqa: E402

import script as SC  # noqa: E402
import wiring as W  # noqa: E402

FPS = 24
MOVE_FPS, MOVE_SCALE = 12, 0.75     # moving frames render at half rate and three quarter size
FW, FH = 1920, 1080
VH = 860               # the 3D picture; the caption strip sits under it
PAPER, INK, RED, GREEN = "#f6f3ec", "#22211d", "#c22a10", "#1f7a45"
GLOW = {"red": (255, 40, 24), "green": (40, 255, 70), "blue": (50, 80, 255), "warm": (255, 190, 110),
        "cool": (205, 228, 255), "white": (255, 250, 240)}
SWATCH = {"red": "#c8281e", "green": "#1f8a4c", "blue": "#2b4fae", "white": "#ffffff", "black": "#1d1d1f"}
START = dict(show=[], wires={}, plug=0.0, switch=0.0, psu_led=False, cam=SC.ALL, lcd="", glow=None, cu_slide=1.0, lift=0.0,
             probe_red=None, probe_black=None, lean=(-0.75, 0.0), lead_to_meter=True, panel=None)


# ---------------------------------------------------------------- timeline

def lerp(a, b, k):
    if isinstance(b, dict):
        return {n: lerp((a or {}).get(n, 0.0), b.get(n, 0.0), k) for n in set(a or {}) | set(b)}
    if isinstance(b, (tuple, list)):
        return tuple(lerp(x, y, k) for x, y in zip(a, b))
    if isinstance(b, str) or b is None:
        return b
    return a + (b - a) * k


def ease(k):
    return k * k * (3 - 2 * k)


def beats():
    """Yield (step, beat, number) and the state function of each beat."""
    state = dict(START)
    i = 0
    for step in SC.STEPS:
        for beat in step["beats"]:
            state = {**state, **beat.get("set", {})}
            a = dict(state)
            b = {**state, **beat.get("to", {})}
            for key, path in beat.get("path", {}).items():
                b[key] = path[-1]
            end = {**b, **beat.get("end", {})}

            def at(t, a=a, b=b, end=end, beat=beat):
                m = beat.get("move", 0.0)
                if t >= m - 1e-6:
                    return dict(end) if m else {**a, **beat.get("end", {})}
                s = {**a}
                for key in beat.get("to", {}):
                    s[key] = lerp(a[key], b[key], ease(t / m))
                for key, path in beat.get("path", {}).items():
                    s[key] = ("path", path, t / m)
                return s

            yield step, beat, i, at
            state = end
            i += 1


def seconds(beat):
    return beat.get("move", 0.0) + beat["hold"]


def is_live(state):
    return state["plug"] > 0.6


# ---------------------------------------------------------------- drawing over the 3D picture

_f = {}


def font(name, size):
    if (name, size) not in _f:
        _f[name, size] = ImageFont.truetype(os.path.join(HERE, "fonts", name + ".ttf"), size)
    return _f[name, size]


BOLD, SEMI, REG, MONO = "Archivo-Bold", "SourceSans3-SemiBold", "SourceSans3-Regular", "IBMPlexMono-Medium"


def wrap(d, s, f, width):
    lines, line = [], ""
    for w in s.split():
        t = (line + " " + w).strip()
        if d.textlength(t, font=f) > width and line:
            lines.append(line)
            line = w
        else:
            line = t
    return lines + [line]


def halo(d, xy, s, f, fill=INK, anchor="mm", w=7):
    d.text(xy, s, font=f, fill=fill, anchor=anchor, stroke_width=w, stroke_fill=PAPER)


def leader(d, p, q, color=INK):
    d.line([p, q], fill=PAPER, width=9)
    d.line([p, q], fill=color, width=3)
    d.ellipse([p[0] - 8, p[1] - 8, p[0] + 8, p[1] + 8], fill=color, outline=PAPER, width=2)


def light(img, mask, glow, lit):
    """Light the strip: its own colour, a bloom around it, and a dimmer room."""
    name, k = glow
    if k <= 0.01:
        return img
    c = GLOW[name]
    img = ImageEnhance.Brightness(img).enhance(1 - 0.42 * k)
    m = mask.convert("L")
    out = img
    for r, a in ((70, 1.5), (24, 1.0), (7, 0.9)):
        small = m.resize((m.width // 4, m.height // 4)).filter(ImageFilter.GaussianBlur(r / 4))
        b = small.resize(m.size, Image.BILINEAR).point(lambda v, a=a: min(255, int(v * a * k)))
        out = ImageChops.screen(out, Image.merge("RGB", [b.point(lambda v, q=q: v * q // 255) for q in c]))
    core = tuple(int(255 - (255 - q) * 0.45) for q in c)
    solid = Image.new("RGB", m.size, core)
    return Image.composite(solid, out, m.point(lambda v: int(v * min(1, 0.35 + k))))


def plug_icon(d, x, y, live):
    c = RED if live else GREEN
    d.rounded_rectangle([x, y + 6, x + 44, y + 42], 9, fill=c)
    d.rectangle([x - 16, y + 21, x, y + 27], fill=c)
    gap = 0 if live else 14
    for dy in (13, 30):
        d.rectangle([x + 44 + gap * 0, y + dy, x + 62, y + dy + 6], fill=c)
    if live:
        d.rounded_rectangle([x + 58, y, x + 74, y + 48], 5, fill=c)
    else:
        d.rounded_rectangle([x + 82, y, x + 98, y + 48], 5, outline=c, width=4)


WLED = [
    ("LED & Hardware", None, 0),
    ("Enable automatic brightness limiter", "on", 2),
    ("Use per-output limiter", "on", 2),
    ("LED type", "WS2805 RGBCCT", 1),
    ("mA/LED", "Custom", 2),
    ("max. mA/LED", "77 mA", 2),
    ("PSU", "3000 mA", 2),
    ("Length", "70", 1),
    ("GPIO", "2  (LED1)", 1),
]


def panel(d, stage):
    x0, x1, y0, y1 = 1010, 1830, 130, 838
    d.rounded_rectangle([x0, y0, x1, y1], 34, fill="#fdfcf9", outline=INK, width=5)
    if stage == 0:
        d.text((x0 + 50, y0 + 60), "WLED", font=font(BOLD, 64), fill=INK)
        for k, s in enumerate(["1  Join QuinLED-AP", "2  Open the WLED page", "3  Tap Config", "4  Tap LED & Hardware"]):
            y = y0 + 190 + k * 112
            d.line([x0 + 50, y - 26, x1 - 50, y - 26], fill="#cfc8b8", width=2)
            d.text((x0 + 50, y), s, font=font(SEMI, 50), fill=INK)
        return
    y = y0 + 34
    for name, val, st in WLED:
        if val is None:
            d.text((x0 + 44, y), name, font=font(BOLD, 48), fill=INK)
            y += 84
            continue
        on = st == stage or stage == 3
        d.line([x0 + 44, y - 8, x1 - 44, y - 8], fill="#cfc8b8", width=2)
        c = INK if on else "#a39c8d"
        d.text((x0 + 44, y + 6), name, font=font(SEMI if on else REG, 40), fill=c)
        if val == "on":
            bx = x1 - 44 - 42
            d.rectangle([bx, y + 10, bx + 40, y + 50], outline=c, width=4)
            if on or stage > st:
                d.line([bx + 8, y + 30, bx + 17, y + 41, bx + 33, y + 18], fill=RED if on else c, width=6)
        elif on or stage > st:
            d.text((x1 - 44, y + 6), val, font=font(BOLD, 40), fill=RED if st == stage else c, anchor="ra")
        else:
            d.text((x1 - 44, y + 6), "\u2013", font=font(REG, 40), fill=c, anchor="ra")
        y += 74


def draw_overlay(img, step, beat, state, t, proj, idx):
    """Everything that is not 3D. proj maps a 3D point to picture pixels."""
    out = Image.new("RGB", (FW, FH), PAPER)
    out.paste(img, (0, 0))
    d = ImageDraw.Draw(out)
    moved = t >= beat.get("move", 0.0) * 0.55
    if not beat.get("after") or moved:
        for s, p, b, al in beat.get("labels", []):
            a = proj(p)[:2]
            if b is None:            # the words sit on the part itself
                halo(d, a, s, font(SEMI, 46))
                continue
            c = RED if beat.get("danger") else INK
            f = font(SEMI, 46)
            w = d.textlength(s, font=f)
            # The leader stops short of its words.
            dx, dy = a[0] - b[0], a[1] - b[1]
            half = 34
            k = 1.0
            cx = b[0] + (w / 2 if al == "l" else -w / 2 if al == "r" else 0)
            if abs(dy) > abs(dx) * 0.35 and al == "c":
                k = half / max(abs(dy), 1)
                e = (b[0] + dx * k, b[1] + dy * k)
            else:
                side = 1 if dx > 0 else -1
                e = (cx + side * (w / 2 + 14), b[1])
            leader(d, a, e, c)
            halo(d, (cx, b[1]), s, f, c)
    if beat.get("slots"):
        x0, y0 = 700, 468
        d.rectangle([x0, y0, x0 + 1080, y0 + 376], fill="#fdfcf9", outline=INK, width=3)
        cols = (x0 + 40, x0 + 300, x0 + 690)
        for x, s in zip(cols, ("Pad", "Reel wire", "Pigtail wire")):
            d.text((x, y0 + 44), s, font=font(REG, 40), fill=INK, anchor="lm")
        for k, (pad, reel, pig) in enumerate(W.SLOTS):
            y = y0 + 112 + 68 * k
            d.line([x0 + 30, y - 34, x0 + 1050, y - 34], fill="#cfc8b8", width=2)
            hot = beat.get("bad") and k < 2
            d.text((cols[0], y), pad, font=font(BOLD, 44), fill=INK, anchor="lm")
            for x, c in ((cols[1], reel), (cols[2], pig)):
                ring = hot and c == "red"
                d.ellipse([x, y - 19, x + 38, y + 19], fill=SWATCH[c], outline=INK, width=3)
                d.text((x + 56, y), c, font=font(SEMI, 46), fill=RED if ring else INK, anchor="lm")
                if ring:
                    w = d.textlength(c, font=font(SEMI, 46))
                    d.rounded_rectangle([x - 14, y - 32, x + 74 + w, y + 32], 14, outline=RED, width=5)
    tags = beat.get("tags", [])
    if tags:
        shown = tags
        if "path" in beat and t < beat["move"]:
            shown = tags[: int(t / beat["move"] * len(tags))] if len(tags) > 1 else []
            if len(tags) > 1:
                shown = tags[: max(1, int(t / beat["move"] * len(tags)) + 1)]
        for tag in shown:
            x, y, _ = proj(("cu", "tag", tag))
            f = font(BOLD, 34)
            w = d.textlength(tag, font=f)
            d.rounded_rectangle([x - w / 2 - 14, y - 25, x + w / 2 + 14, y + 25], 8, fill="#fdfcf9", outline=INK, width=3)
            d.text((x, y), tag, font=f, fill=INK, anchor="mm")
        if beat.get("beep") and t >= beat["move"]:
            x, y, _ = proj(("cu", "bare", beat["beep"]))
            for r in (26, 42, 58):
                d.arc([x - r, y - r, x + r, y + r], 150, 250, fill=RED, width=6)
            halo(d, (x - 20, y - 88), "beep", font(BOLD, 46), RED)
    if state.get("panel") is not None:
        panel(d, state["panel"])
    if "checks" in beat:
        n = min(len(beat["checks"]), int(t / 0.9) + 1)
        d.rectangle([0, 578, FW, VH], fill=PAPER)
        d.line([0, 578, FW, 578], fill=INK, width=3)
        for k, s in enumerate(beat["checks"]):
            x, y = 64 + 930 * (k // 3), 604 + 82 * (k % 3)
            c = INK if k < n else "#b8b1a2"
            d.rectangle([x, y, x + 46, y + 46], outline=c, width=4)
            if k < n:
                d.line([x + 9, y + 23, x + 20, y + 36, x + 38, y + 11], fill=GREEN, width=7)
            d.text((x + 74, y - 6), s, font=font(SEMI, 48), fill=c)
    if "chip" in beat:
        halo(d, (FW / 2, 790), beat["chip"], font(BOLD, 72))
    if "timer" in beat:
        a, b = beat["timer"]
        v = a + (b - a) * min(1, t / (seconds(beat) - 0.4))
        halo(d, (FW / 2, 780), f"{int(v) // 60}:{int(v) % 60:02d}", font(MONO, 110))
        if a != b:
            halo(d, (FW / 2 + 175, 796), "sped up", font(REG, 38), INK, "lm")
    # Step number and title.
    if step["n"]:
        d.text((48, 26), step["n"], font=font(BOLD, 150), fill=INK, stroke_width=8, stroke_fill=PAPER)
        x = 48 + d.textlength(step["n"], font=font(BOLD, 150)) + 34
        halo(d, (x, 78), step["title"], font(BOLD, 60), INK, "lm", 8)
    else:
        halo(d, (60, 104), step["title"], font(BOLD, 116), INK, "lm", 10)
    # Live or not.
    live = is_live(state)
    s = "LIVE" if live else "UNPLUGGED"
    f = font(BOLD, 46)
    w = d.textlength(s, font=f)
    pad = 126
    d.rectangle([FW - w - pad - 72, 0, FW, 100], fill=PAPER)
    d.text((FW - 40, 50), s, font=f, fill=RED if live else GREEN, anchor="rm")
    plug_icon(d, FW - w - pad - 34, 26, live)
    if live:
        d.rectangle([0, 0, FW - 1, VH - 1], outline=RED, width=8)
    # Caption strip.
    d.rectangle([0, VH, FW, FH], fill=PAPER)
    d.line([0, VH, FW, VH], fill=INK, width=3)
    f = font(SEMI, 58)
    lines = wrap(d, beat["cap"], f, FW - 130)
    if len(lines) > 2:
        f = font(SEMI, 52)
        lines = wrap(d, beat["cap"], f, FW - 130)
    assert len(lines) <= 2, beat["cap"]
    y = VH + 98 - (len(lines) - 1) * 34
    for line in lines:
        d.text((64, y), line, font=f, fill=INK, anchor="lm")
        y += 70
    return out


def progress(img, beat, idx, t):
    """A thin line along the bottom: how far along we are."""
    total = sum(len(s["beats"]) for s in SC.STEPS)
    ImageDraw.Draw(img).rectangle([0, FH - 9, FW * (idx + min(1, t / seconds(beat))) / total, FH], fill=INK)
    return img


# ---------------------------------------------------------------- rendering

class Renderer:
    def __init__(self, work, scale=1.0):
        import scene
        self.S, self.work, self.scale = scene, work, scale
        os.makedirs(work, exist_ok=True)
        with open(os.path.join(HERE, "scene.py"), "rb") as a, open(os.path.join(HERE, "wiring.py"), "rb") as b:
            self.salt = hashlib.sha1(a.read() + b.read()).hexdigest()
        self.full = scale
        self.strip_length = scene.setup(int(FW * scale), int(VH * scale))
        self.last = (None, None, None)
        self.held = (None, None)

    def point(self, p):
        S = self.S
        if p and p[0] == "path":
            _, path, k = p
            pts = [self.point(q) for q in path]
            n = len(pts)
            x = k * n
            i = min(n - 1, int(x))
            u = min(1.0, (x - i) / 0.35)      # move for a third, then rest on the point
            a = pts[max(0, i - 1)] if i else pts[0]
            b = pts[i]
            lift = 1.6 * math.sin(math.pi * u) if i else 0
            return tuple(q + (r - q) * ease(u) for q, r in zip(a, b))[:2] + (a[2] + (b[2] - a[2]) * u + lift,)
        if p and p[0] == "cu":
            if p[1] == "tag":
                x, y, z = S.cu_point("bare", p[2])
                return (x + 7.0, y, z + 0.3)
            return S.cu_point(p[1], p[2])
        return p

    def resize(self, scale):
        r = self.S.bpy.context.scene.render
        self.scale = scale
        r.resolution_x, r.resolution_y = int(FW * scale), int(VH * scale)

    def picture(self, state):
        S = self.S
        st = {k: v for k, v in state.items() if k not in ("glow", "panel")}
        for k in ("probe_red", "probe_black"):
            st[k] = self.point(st[k]) if st[k] else None
        lit = bool(state["glow"])
        key = hashlib.sha1((self.salt + str(self.scale) + repr(sorted((k, repr(sorted(v.items()) if isinstance(v, dict) else v)) for k, v in st.items()))).encode()).hexdigest()
        path = os.path.join(self.work, key + ".png")
        S.apply(st)
        if not os.path.exists(path):
            S.render(path + ".tmp.png")
            os.replace(path + ".tmp.png", path)
        mpath = os.path.join(self.work, key + ".mask.png")
        if lit and not os.path.exists(mpath):
            S.render_mask(mpath + ".tmp.png", "cob")
            os.replace(mpath + ".tmp.png", mpath)
        if self.last[0] != key or (lit and self.last[2] is None):
            img = Image.open(path).convert("RGB").resize((FW, VH), Image.LANCZOS)
            mask = Image.open(mpath).convert("L").resize((FW, VH), Image.LANCZOS) if lit else None
            self.last = (key, img, mask)
        return self.last[1], self.last[2]

    def frame(self, step, beat, i, at, t):
        moving = 0 < t < beat.get("move", 0.0)
        k = math.floor(t * MOVE_FPS + 1e-6) / MOVE_FPS if moving else t
        self.resize(self.full * MOVE_SCALE if moving and k > 0 else self.full)
        # A held picture changes only when a clock or a check mark does.
        tag = (i, "held" if t >= beat.get("move", 0.0) else k, int(t / 0.1) if "timer" in beat or "checks" in beat else 0)
        if self.held[0] == tag:
            return progress(self.held[1], beat, i, t)
        state = at(k)
        img, mask = self.picture(state)
        if state["glow"]:
            img = light(img, mask, state["glow"], True)

        def proj(p):
            x, y, z = self.S.project(self.point(p))
            return x / self.scale, y / self.scale, z

        self.held = (tag, draw_overlay(img, step, beat, state, t, proj, i))
        return progress(self.held[1], beat, i, t)


def name(step, k):
    return f"{int(step['n'] or 0):02d}{'abcdefghij'[k]}"


def storyboard(args):
    r = Renderer(args.work, args.scale)
    out = os.path.join(HERE, "frames")
    os.makedirs(out, exist_ok=True)
    count = {}
    for step, beat, i, at in beats():
        k = count[step["n"]] = count.get(step["n"], -1) + 1
        n = name(step, k)
        if args.only and not any(n.startswith(o) for o in args.only.split(",")):
            continue
        img = r.frame(step, beat, i, at, seconds(beat) - 0.05)
        img.resize((1280, 720), Image.LANCZOS).save(os.path.join(out, n + ".jpg"), quality=82, optimize=True)
        print(n, beat["cap"], flush=True)


def segment(args):
    """Render every nth beat to its own lossless-enough clip, so that several can run at once."""
    r = Renderer(args.work)
    k, n = (int(x) for x in args.part.split("/"))
    for step, beat, i, at in beats():
        if i % n != k:
            continue
        path = os.path.join(args.work, f"beat{i:03d}.mp4")
        if args.resume and os.path.exists(path):
            continue
        frames = round(seconds(beat) * FPS)
        ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{FW}x{FH}", "-r", str(FPS), "-i", "-",
                               "-c:v", "libx264", "-preset", "veryfast", "-crf", "8", "-pix_fmt", "yuv420p", path + ".tmp.mp4"], stdin=subprocess.PIPE)
        for f in range(frames):
            ff.stdin.write(r.frame(step, beat, i, at, f / FPS).tobytes())
        ff.stdin.close()
        if ff.wait():
            raise SystemExit("ffmpeg failed")
        os.replace(path + ".tmp.mp4", path)
        print("beat", i, frames, "frames", flush=True)


def stamp(s):
    return f"{int(s // 3600):02d}:{int(s // 60) % 60:02d}:{s % 60:06.3f}"


def write_pages():
    """The storyboard as a page GitHub can show, and the step list for index.html."""
    t, steps, count = 0.0, [], 0
    for step in SC.STEPS:
        row = dict(n=step["n"], title=step["title"], start=round(t, 3), beats=[])
        for k, beat in enumerate(step["beats"]):
            row["beats"].append(dict(cap=beat["cap"], frame=f"frames/{name(step, k)}.jpg", start=round(t, 3)))
            t += round(seconds(beat) * FPS) / FPS
            count += 1
        row["end"] = round(t, 3)
        steps.append(row)
    with open(os.path.join(HERE, "steps.js"), "w") as f:
        f.write("// Written by make.py from script.py.\nconst STEPS = " + json.dumps(steps, indent=1, ensure_ascii=False) + ";\n")
    md = ["# Storyboard", "", "Written by `make.py` from `script.py`. Each caption is the full text on screen, so this is the script too.",
          f"The video runs {int(t) // 60}:{int(t) % 60:02d} with {count} beats. It has no sound.", ""]
    for s in steps:
        head = f"## {s['n']}. {s['title']}" if s["n"] else f"## Opening: {s['title']}"
        md += [head, "", f"Starts at {int(s['start']) // 60}:{int(s['start']) % 60:02d}.", "", "| Picture | Caption |", "| --- | --- |"]
        md += [f"| <img src=\"{b['frame']}\" width=\"420\" alt=\"\"> | {b['cap']} |" for b in s["beats"]] + [""]
    with open(os.path.join(HERE, "STORYBOARD.md"), "w") as f:
        f.write("\n".join(md))


def join(args):
    """Join the clips, add chapters, and write the captions as a separate file too."""
    t, listing, vtt, meta, last = 0.0, [], ["WEBVTT", ""], [";FFMETADATA1", "title=Cove bench test"], None
    marks = []
    for step, beat, i, _ in beats():
        listing.append(f"file 'beat{i:03d}.mp4'")
        dur = round(seconds(beat) * FPS) / FPS
        if step is not last:
            marks.append((t, (step["n"] + ". " if step["n"] else "") + step["title"]))
            last = step
        vtt += [f"{stamp(t)} --> {stamp(t + dur)}", beat["cap"], ""]
        t += dur
    for (a, s), b in zip(marks, [m[0] for m in marks[1:]] + [t]):
        meta += ["[CHAPTER]", "TIMEBASE=1/1000", f"START={int(a * 1000)}", f"END={int(b * 1000)}", "title=" + s]
    for n, body in (("list.txt", listing), ("meta.txt", meta)):
        with open(os.path.join(args.work, n), "w") as f:
            f.write("\n".join(body) + "\n")
    with open(os.path.join(HERE, "bench-test.vtt"), "w") as f:
        f.write("\n".join(vtt))
    write_pages()
    subprocess.check_call(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", os.path.join(args.work, "list.txt"),
                           "-i", os.path.join(args.work, "meta.txt"), "-map", "0:v", "-map_metadata", "1", "-map_chapters", "1",
                           "-c:v", "libx264", "-preset", "slow", "-crf", "23", "-tune", "animation", "-profile:v", "high", "-level", "4.0",
                           "-pix_fmt", "yuv420p", "-movflags", "+faststart", os.path.join(HERE, "bench-test.mp4")])
    print(f"bench-test.mp4: {t:.1f} s, {os.path.getsize(os.path.join(HERE, 'bench-test.mp4')) / 1e6:.1f} MB")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--storyboard", action="store_true")
    ap.add_argument("--only", help="storyboard frames to draw, such as 07 or 03b")
    ap.add_argument("--scale", type=float, default=1.0)
    ap.add_argument("--part", help="render part k of n, such as 0/3")
    ap.add_argument("--join", action="store_true")
    ap.add_argument("--jobs", type=int, default=3)
    ap.add_argument("--resume", action="store_true", help="keep the clips that an interrupted run finished")
    ap.add_argument("--work", default=os.path.join(HERE, "work"))
    args = ap.parse_args()
    if args.storyboard:
        storyboard(args)
    elif args.part:
        segment(args)
    elif args.join:
        join(args)
    else:
        # Blender can crash after many renders on a machine with no graphics card. Finished
        # pictures and clips are kept, so a part that crashes starts again where it stopped.
        me = [sys.executable, os.path.abspath(__file__), "--work", args.work]
        if not args.resume:
            for f in glob.glob(os.path.join(args.work, "beat*.mp4")):
                os.remove(f)
        parts = {k: None for k in range(args.jobs)}
        tries = dict.fromkeys(parts, 0)
        while parts:
            for k, p in list(parts.items()):
                code = p.poll() if p else 1
                if code == 0:
                    del parts[k]
                elif code is not None:
                    tries[k] += 1
                    if tries[k] > 40:
                        raise SystemExit(f"part {k} keeps failing")
                    parts[k] = subprocess.Popen(me + ["--resume", "--part", f"{k}/{args.jobs}"])
            time.sleep(1)
        join(args)


if __name__ == "__main__":
    main()
