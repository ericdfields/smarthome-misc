#!/usr/bin/env python3
"""Checks that the pictures cannot teach a wrong connection.

  python -m unittest test_video.py       (from this folder)

The script checks need Pillow only. The scene checks also need bpy, and are skipped without it.
"""
import math
import unittest

import make as M
import script as SC
import wiring as W

try:
    import bpy  # noqa: F401
    import scene
except ImportError:
    scene = None

BEATS = [(s, b, i, at) for s, b, i, at in M.beats()]
# Parts that conduct straight through: a fuse holder is a wire here, and the reel's plug carries its tags.
FINAL = [n for n in W.WIRES]


def samples(beat, n=12):
    end = M.seconds(beat)
    return [end * k / n for k in range(n)] + [end - 1e-3]


def wires(state):
    return {n for n, k in state["wires"].items() if k > 0.001}


class Netlist(unittest.TestCase):
    def net(self, point, names=FINAL):
        return next(g for g in W.nets(names) if point in g)

    def test_24v_reaches_only_the_24v_pad(self):
        n = self.net("pigtail:24V+")
        self.assertIn("supply:+V1", n)
        self.assertFalse(n & {"pigtail:DIN", "pigtail:FDIN", "pigtail:GND", "supply:-V2"})

    def test_ground_and_backup_data_share_minus_v(self):
        n = self.net("pigtail:GND")
        self.assertLessEqual({"pigtail:FDIN", "supply:-V2"}, n)

    def test_data_comes_from_led1_alone(self):
        self.assertEqual(self.net("pigtail:DIN") - {"nutD"}, {"pigtail:DIN", "board:LED1"})

    def test_board_feed_polarity(self):
        self.assertEqual(self.net("board:MAIN+"), {"board:MAIN+", "supply:+V2"})
        self.assertEqual(self.net("board:MAIN-"), {"board:MAIN-", "supply:-V1"})

    def test_mains_touches_nothing_else(self):
        for a, b in (("cord:L", "supply:L"), ("cord:N", "supply:N"), ("cord:G", "supply:FG")):
            self.assertEqual(self.net(a), {a, b})

    def test_every_plus_feed_has_its_fuse(self):
        fused = {n: w[4] for n, w in W.WIRES.items() if w[0].startswith("supply:+V")}
        self.assertEqual(fused, {"board_plus": 3, "strip_plus": 4})

    def test_no_terminal_or_port_is_used_twice(self):
        ends = [e for w in W.WIRES.values() for e in w[:2]]
        self.assertEqual(len(ends), len(set(ends)))

    def test_colours(self):
        for n, (a, _, c, _, _) in W.WIRES.items():
            if a.startswith("supply:+V"):
                self.assertEqual(c, "red", n)
            if a.startswith("supply:-V"):
                self.assertEqual(c, "black", n)

    def test_maker_terminal_order(self):
        self.assertEqual(W.SUPPLY_ORDER, ["+V1", "+V2", "+V3", "-V1", "-V2", "-V3", "FG", "N", "L"])
        xs = [W.board_terminal(n)[0] for n in ("MAIN+", "LED4", "LED3", "LED2", "LED1", "MAIN-")]
        self.assertEqual(xs, sorted(xs))

    def test_no_slot_of_the_plug_keeps_its_colour(self):
        self.assertTrue(all(reel != pig for _, reel, pig in W.SLOTS))


class Script(unittest.TestCase):
    def test_wires_and_parts_change_only_when_unplugged(self):
        for step, beat, i, at in BEATS:
            first = at(0)
            moving = set(beat.get("to", {})) & {"wires", "switch", "lift", "cu_slide"}
            for t in samples(beat):
                s = at(t)
                if s["plug"] > 0:
                    self.assertEqual(wires(s), wires(first), f"step {step['n']}: {beat['cap']}")
                    self.assertFalse(moving, f"step {step['n']}: {beat['cap']}")

    def test_switch_is_at_115_whenever_live(self):
        for _, beat, _, at in BEATS:
            for t in samples(beat):
                s = at(t)
                if s["plug"] > 0:
                    self.assertEqual(s["switch"], 1.0, beat["cap"])

    def test_strip_wires_wait_for_the_limit(self):
        limit = next(i for _, b, i, _ in BEATS if "3000 mA" in b["cap"])
        for _, beat, i, at in BEATS:
            if beat.get("title_card") or i > limit:
                continue
            for t in samples(beat):
                self.assertFalse(wires(at(t)) & {"strip_plus", "strip_minus", "strip_data"}, beat["cap"])

    def test_strip_lights_only_when_live_and_fully_wired(self):
        for _, beat, _, at in BEATS:
            for t in samples(beat):
                s = at(t)
                if s["glow"] and s["glow"][1] > 0.35:
                    self.assertTrue(M.is_live(s), beat["cap"])
                    self.assertEqual(wires(s), set(W.WIRES), beat["cap"])

    def test_first_live_test_is_the_supply_alone(self):
        live = next(at(M.seconds(b)) for _, b, _, at in BEATS if not b.get("title_card") and M.is_live(at(M.seconds(b) - 1e-3)))
        self.assertEqual(wires(live), {"cord_L", "cord_N", "cord_G"})

    def test_esp32_board_is_seated_whenever_live(self):
        for _, beat, _, at in BEATS:
            for t in samples(beat):
                s = at(t)
                if s["plug"] > 0:
                    self.assertEqual(s["lift"], 0.0, beat["cap"])

    def test_ends_unplugged(self):
        _, beat, _, at = BEATS[-1]
        self.assertEqual(at(M.seconds(beat))["plug"], 0.0)

    def test_captions_leave_time_to_read(self):
        seen = None
        for _, beat, _, _ in BEATS:
            if beat["cap"] != seen:
                same = [b for _, b, _, _ in BEATS if b["cap"] == beat["cap"]]
                rate = len(beat["cap"]) / sum(M.seconds(b) for b in same)
                self.assertLess(rate, 19, beat["cap"])
            seen = beat["cap"]


@unittest.skipUnless(scene, "needs bpy")
class Scene(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.length = scene.setup(192, 86)

    def test_reel_is_about_five_metres(self):
        self.assertAlmostEqual(self.length, 500, delta=15)

    def test_every_drawn_wire_ends_on_its_terminals(self):
        def where(ref):
            kind, name = ref.split(":")
            if kind == "supply":
                return W.supply_terminal(name)
            if kind == "board":
                return W.board_terminal(name)
            if kind.startswith("nut"):
                return scene.nut_port(ref)
            if kind == "pigtail":
                return (W.JST[0] + 1.9, W.JST[1] + 0.45 - 0.3 * W.PIGTAIL.index(name), 0.35)
            return tuple(scene.CORD_JOIN)

        for n, (a, b, _, _, _) in W.WIRES.items():
            pts = [p.co for p in scene.groups["wire:" + n][0].data.splines[0].points]
            for ref, p in ((a, pts[0]), (b, pts[-1])):
                q = where(ref)
                self.assertLess(math.dist(q[:2], p[:2]), 0.45, f"{n} misses {ref}")

    def test_drawn_wire_colours_match_the_list(self):
        for n, w in W.WIRES.items():
            got = scene.groups["wire:" + n][0].data.materials[0].diffuse_color[:3]
            for x, y in zip(got, scene.rgb(w[2])):
                self.assertAlmostEqual(x, y, places=4)

    def test_no_two_wires_touch_where_they_cross(self):
        paths = {n: [tuple(p.co[:3]) for p in scene.groups["wire:" + n][0].data.splines[0].points] for n in W.WIRES if not n.startswith(("pig_", "cord_"))}

        def dense(pts):
            out = []
            for a, b in zip(pts, pts[1:]):
                k = max(1, int(math.dist(a, b) / 0.15))
                out += [tuple(x + (y - x) * j / k for x, y in zip(a, b)) for j in range(k)]
            return out

        d = {n: dense(p) for n, p in paths.items()}
        names = list(d)
        for i, a in enumerate(names):
            for b in names[i + 1:]:
                gap = min(math.dist(p, q) for p in d[a] for q in d[b])
                self.assertGreater(gap, 0.32, f"{a} and {b} are drawn touching")


if __name__ == "__main__":
    unittest.main()
