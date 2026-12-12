"""GreenPals pal illustrations.

Draws each pal as a flat SVG: the shared signature pot body, a face for its
personality and microgreen hair shaped by its crop. Brand palette first, the
character's one accent second (only radish and amaranth stems use Radish).

These are placeholder character drawings for the website until the final
character art is drawn and filed (design registration comes before launch).
"""
import math
import random

FOREST = "#132B20"
F700 = "#1F3D2F"
F600 = "#2A4B3B"
LEAF = "#7FA84C"
MOSS = "#4A6A2F"
SAGE = "#D4DEC6"
MIST = "#F5F7F1"
PAPER = "#EAEDE4"
LINE = "#C3CDB9"
RADISH = "#B0406A"
WHITE = "#FFFFFF"

W, H = 240, 300
BASE_Y = 152  # where stems start, hidden behind the rim


def _r(n):
    return f"{n:.1f}".rstrip("0").rstrip(".")


def leaf_pair(x, y, size, angle, colors, shape="oval"):
    """Two seed leaves (cotyledons) at a stem tip."""
    out = []
    rx, ry = size, size * (0.52 if shape == "oval" else 0.75)
    for i, side in enumerate((-1, 1)):
        a = angle + side * (38 if shape != "round" else 48)
        rad = math.radians(a - 90)
        cx = x + math.cos(rad) * rx * 0.82
        cy = y + math.sin(rad) * rx * 0.82
        fill = colors[i % len(colors)]
        out.append(
            f'<ellipse cx="{_r(cx)}" cy="{_r(cy)}" rx="{_r(rx)}" ry="{_r(ry)}" '
            f'transform="rotate({_r(a - 90)} {_r(cx)} {_r(cy)})" fill="{fill}"/>'
        )
    return "".join(out)


def stem(x0, x1, h, bend, width, color):
    y1 = BASE_Y - h
    cx = (x0 + x1) / 2 + bend
    cy = BASE_Y - h * 0.55
    return (
        f'<path d="M{_r(x0)} {BASE_Y} Q{_r(cx)} {_r(cy)} {_r(x1)} {_r(y1)}" '
        f'stroke="{color}" stroke-width="{_r(width)}" stroke-linecap="round" fill="none"/>'
    ), (x1, y1)


def tendril(x, y, size, color, flip=1):
    """A small curl for pea shoots."""
    s = size
    d = (
        f"M{_r(x)} {_r(y)} c{_r(flip*s*0.2)} {_r(-s*0.6)} {_r(flip*s*0.9)} {_r(-s*0.9)} "
        f"{_r(flip*s*1.1)} {_r(-s*0.4)} c{_r(flip*s*0.2)} {_r(s*0.4)} {_r(-flip*s*0.3)} {_r(s*0.6)} "
        f"{_r(-flip*s*0.45)} {_r(s*0.2)}"
    )
    return f'<path d="{d}" stroke="{color}" stroke-width="2.2" stroke-linecap="round" fill="none"/>'


HAIR = {
    # crop: count, height range, lean (quiff), stem width, leaf size, shape, stem colours, leaf colours
    "sunflower": dict(n=16, h=(70, 112), lean=22, w=4.0, leaf=14, shape="oval",
                      stems=(LEAF, "#93B865"), leaves=((MOSS, LEAF), (LEAF, MOSS))),
    "radish": dict(n=21, h=(60, 92), lean=0, jitter=16, w=2.8, leaf=11, shape="heart",
                   stems=(RADISH, "#C25D84"), leaves=((MOSS, LEAF), (LEAF, MOSS))),
    "fenugreek": dict(n=27, h=(50, 58), lean=0, jitter=3, w=2.4, leaf=8.5, shape="round",
                      stems=(LEAF, "#93B865"), leaves=((LEAF, MOSS), (MOSS, LEAF))),
    "pea": dict(n=13, h=(78, 112), lean=-6, jitter=12, w=3.2, leaf=11, shape="oval",
                stems=(LEAF, "#93B865"), leaves=((LEAF, MOSS), (MOSS, LEAF)), tendrils=True),
    "mustard": dict(n=36, h=(30, 40), lean=4, jitter=4, w=2.4, leaf=8.5, shape="round",
                    stems=(LEAF, "#93B865"), leaves=((MOSS, LEAF), (LEAF, MOSS))),
    "amaranth": dict(n=22, h=(56, 94), lean=-28, jitter=8, w=2.4, leaf=10.5, shape="oval",
                     stems=(RADISH, "#C25D84"), leaves=((RADISH, "#8E2F55"), ("#8E2F55", RADISH))),
    "broccoli": dict(n=24, h=(44, 66), lean=0, jitter=10, w=1.9, leaf=9.5, shape="heart",
                     stems=("#93B865", LEAF), leaves=((LEAF, MOSS), (MOSS, LEAF)), droop=True),
}


def hair(crop, seed):
    p = HAIR[crop]
    rnd = random.Random(seed)
    back, front = [], []
    n = p["n"]
    x_min, x_max = 58, 182
    for i in range(n):
        t = i / (n - 1)
        x0 = x_min + t * (x_max - x_min) + rnd.uniform(-3, 3)
        # taller in the middle so the head reads as a hairstyle
        mid = 1 - abs(t - 0.5) * 2
        h = p["h"][0] + (p["h"][1] - p["h"][0]) * (0.35 + 0.65 * mid) * rnd.uniform(0.85, 1.05)
        if crop == "amaranth":  # side swoop
            h = p["h"][0] + (p["h"][1] - p["h"][0]) * (0.25 + 0.75 * (1 - t)) * rnd.uniform(0.9, 1.05)
        lean = p["lean"] * (0.4 + 0.6 * (h / p["h"][1]))
        x1 = x0 + lean + rnd.uniform(-p.get("jitter", 4), p.get("jitter", 4)) * 0.6
        bend = lean * 0.3 + rnd.uniform(-5, 5)
        layer = back if i % 2 == 0 else front
        sc = p["stems"][0] if layer is front else p["stems"][1]
        lc = p["leaves"][0] if layer is front else p["leaves"][1]
        if layer is back:
            h *= 1.06
            x1 += 2
        s, (tx, ty) = stem(x0, x1, h, bend, p["w"], sc)
        ang = math.degrees(math.atan2(tx - x0, BASE_Y - ty)) * 0.8
        if p.get("droop"):
            ang += rnd.choice((-1, 1)) * rnd.uniform(14, 24)
        else:
            ang += rnd.uniform(-10, 10)
        sz = p["leaf"] * rnd.uniform(0.85, 1.12)
        layer.append(s + leaf_pair(tx, ty, sz, ang, lc, p["shape"]))
        if p.get("tendrils") and i % 2 == 1:
            layer.append(tendril(tx, ty - 2, 14, LEAF, flip=rnd.choice((-1, 1))))
    return "".join(back) + "".join(front)


def face(kind, ink=FOREST):
    e = 'stroke="{c}" stroke-width="4" stroke-linecap="round" fill="none"'.format(c=ink)
    eyes = f'<circle cx="98" cy="210" r="5.6" fill="{ink}"/><circle cx="142" cy="210" r="5.6" fill="{ink}"/>'
    if kind == "hype":
        return (f'<path d="M91 212 Q98 202 105 212" {e}/><path d="M135 212 Q142 202 149 212" {e}/>'
                f'<path d="M106 224 Q120 242 134 224 Z" fill="{ink}"/>')
    if kind == "savage":
        return (eyes + f'<path d="M90 198 L106 201" {e}/><path d="M134 196 L150 191" {e}/>'
                f'<path d="M110 228 Q124 232 134 222" {e}/>')
    if kind == "mom":
        return (f'<path d="M91 209 Q98 216 105 209" {e}/><path d="M135 209 Q142 216 149 209" {e}/>'
                f'<path d="M108 225 Q120 235 132 225" {e}/>')
    if kind == "romantic":
        return (f'<circle cx="98" cy="211" r="6.4" fill="{ink}"/><circle cx="142" cy="211" r="6.4" fill="{ink}"/>'
                f'<circle cx="100" cy="208.6" r="2" fill="{WHITE}"/><circle cx="144" cy="208.6" r="2" fill="{WHITE}"/>'
                f'<path d="M111 226 Q120 233 129 226" {e}/>')
    if kind == "hustler":
        return (eyes + f'<path d="M89 199 L106 203" {e}/><path d="M151 199 L134 203" {e}/>'
                f'<path d="M110 227 Q120 231 131 226" {e}/>')
    if kind == "diva":
        return (f'<path d="M91 210 Q98 216 105 210" {e}/><path d="M135 210 Q142 216 149 210" {e}/>'
                f'<path d="M91 210 L87 206 M105 210 L109 206 M135 210 L131 206 M149 210 L153 206" stroke="{ink}" stroke-width="3" stroke-linecap="round"/>'
                f'<path d="M110 226 Q121 236 132 224" {e}/>')
    if kind == "overthinker":
        return (eyes + f'<path d="M90 200 L104 196" {e}/><path d="M150 200 L136 196" {e}/>'
                f'<path d="M110 228 q5 -4 10 0 t10 0" {e}/>')
    if kind == "secret":
        return (f'<circle cx="98" cy="210" r="5.6" fill="{ink}"/><circle cx="142" cy="210" r="5.6" fill="{ink}"/>'
                f'<path d="M112 227 Q120 231 128 227" {e}/>')
    return eyes


def pot(body, rim, speckles=None):
    out = [
        f'<ellipse cx="120" cy="287" rx="80" ry="8" fill="{FOREST}" opacity=".09"/>',
        f'<path d="M48 160 H192 C192 160 191 202 185 238 C180 268 160 283 132 283 H108 C80 283 60 268 55 238 C49 202 48 160 48 160 Z" '
        f'fill="{body}" stroke="{FOREST}" stroke-width="2.4" stroke-linejoin="round"/>',
        f'<path d="M66 176 C64 200 66 226 74 246" stroke="{WHITE}" stroke-width="7" stroke-linecap="round" fill="none" opacity=".45"/>',
    ]
    if speckles:
        rnd = random.Random(7)
        for _ in range(26):
            x, y = rnd.uniform(62, 178), rnd.uniform(172, 268)
            if (x - 120) ** 2 / 70 ** 2 + (y - 220) ** 2 / 58 ** 2 < 1 and not (86 < x < 156 and 196 < y < 236):
                out.append(f'<circle cx="{_r(x)}" cy="{_r(y)}" r="{_r(rnd.uniform(1.4, 2.6))}" fill="{speckles}"/>')
    out.append(f'<rect x="38" y="140" width="164" height="24" rx="12" fill="{rim}" stroke="{FOREST}" stroke-width="2.4"/>')
    return "".join(out)


def pal_svg(pal, title=True):
    body, rim = pal["glaze"]
    style = (
        "<style>.hair{transform-origin:120px 152px;animation:sway 5.5s ease-in-out infinite alternate}"
        "@keyframes sway{from{transform:rotate(-1.6deg)}to{transform:rotate(1.6deg)}}"
        "@media (prefers-reduced-motion:reduce){.hair{animation:none}}</style>"
    )
    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" role="img" aria-label="{pal["alt"]}">',
        style,
    ]
    if pal["id"] == "secret":
        # a hidden head of hair: a soft silhouette and a question mark
        parts.append(
            f'<g class="hair"><path d="M60 152 C58 100 92 70 120 70 C150 70 182 100 180 152 Z" fill="{F600}"/>'
            f'<text x="120" y="134" text-anchor="middle" font-family="Georgia,serif" font-size="58" font-weight="700" fill="{LEAF}">?</text></g>'
        )
        parts.append(pot(body, rim, speckles=LEAF))
        parts.append(face("secret", ink=PAPER))
    else:
        parts.append(f'<g class="hair">{hair(pal["crop_key"], pal["seed"])}</g>')
        parts.append(pot(body, rim))
        parts.append(face(pal["face"]))
    parts.append("</svg>")
    return "".join(parts)


def _logo_paths():
    import os, re
    here = os.path.dirname(os.path.abspath(__file__))
    svg = open(os.path.join(here, "..", "assets", "logo", "greenpals-logo-horizontal.svg")).read()
    paths = re.findall(r'<path d="([^"]+)" fill="(#[0-9A-F]+)"', svg)
    return paths[0][0], paths[1][0]  # light leaf, forest (arc + dark leaf)


def mark_group(x, y, width, leaf=LEAF, ink=FOREST):
    """The GreenPals mark from the official logo file, placed at x, y with the given width."""
    lp, fp = _logo_paths()
    s = width / 459.0
    return (f'<g transform="translate({_r(x)},{_r(y)}) scale({s:.5f}) translate(-794,-669)">'
            f'<path d="{lp}" fill="{leaf}" fill-rule="evenodd"/><path d="{fp}" fill="{ink}" fill-rule="evenodd"/></g>')


def refill_svg():
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 300" width="240" height="300" role="img" aria-label="A GreenPals refill pack">'
        f'<ellipse cx="120" cy="288" rx="78" ry="7" fill="{FOREST}" opacity=".09"/>'
        f'<path d="M56 44 H184 L192 270 Q192 282 180 282 H60 Q48 282 48 270 Z" fill="{MIST}" stroke="{FOREST}" stroke-width="2.4" stroke-linejoin="round"/>'
        f'<path d="M56 44 l8 -10 l8 10 l8 -10 l8 10 l8 -10 l8 10 l8 -10 l8 10 l8 -10 l8 10 l8 -10 l8 10 l8 -10 l8 10 l8 -10 l8 10" fill="none" stroke="{FOREST}" stroke-width="2.4" stroke-linejoin="round"/>'
        f'<rect x="56" y="60" width="128" height="6" rx="3" fill="{SAGE}"/>'
        f'<rect x="70" y="98" width="100" height="132" rx="10" fill="{FOREST}"/>'
        + mark_group(96, 116, 48, leaf=LEAF, ink=PAPER) +
        f'<rect x="88" y="178" width="64" height="7" rx="3.5" fill="{PAPER}"/><rect x="98" y="194" width="44" height="5" rx="2.5" fill="{F600}"/><rect x="104" y="207" width="32" height="5" rx="2.5" fill="{F600}"/>'
        f'<rect x="48" y="250" width="144" height="10" fill="{LEAF}"/>'
        '</svg>'
    )


def box_svg():
    hair_markup = hair("sunflower", 11)
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 300" width="360" height="300" role="img" aria-label="The GreenPals pet carrier box with a pal\'s hair peeking out of the top">'
        "<style>.hair{transform-origin:120px 152px;animation:sway 5.5s ease-in-out infinite alternate}@keyframes sway{from{transform:rotate(-1.6deg)}to{transform:rotate(1.6deg)}}@media (prefers-reduced-motion:reduce){.hair{animation:none}}</style>"
        f'<ellipse cx="180" cy="286" rx="150" ry="9" fill="#000" opacity=".18"/>'
        f'<g transform="translate(60,4)"><g class="hair">{hair_markup}</g></g>'
        f'<path d="M40 150 H320 V270 Q320 282 308 282 H52 Q40 282 40 270 Z" fill="{PAPER}" stroke="{FOREST}" stroke-width="2.6"/>'
        f'<path d="M30 132 H330 Q336 132 336 138 V152 Q336 158 330 158 H30 Q24 158 24 152 V138 Q24 132 30 132 Z" fill="{SAGE}" stroke="{FOREST}" stroke-width="2.6"/>'
        f'<path d="M130 132 C130 92 230 92 230 132" fill="none" stroke="{FOREST}" stroke-width="10" stroke-linecap="round"/>'
        f'<path d="M130 132 C130 92 230 92 230 132" fill="none" stroke="{SAGE}" stroke-width="4" stroke-linecap="round"/>'
        + "".join(f'<circle cx="{x}" cy="176" r="5.5" fill="{FOREST}"/>' for x in (72, 96, 264, 288))
        + "".join(f'<circle cx="{x}" cy="198" r="5.5" fill="{FOREST}"/>' for x in (72, 96, 264, 288))
        + mark_group(150, 176, 60) +
        f'<rect x="138" y="246" width="84" height="8" rx="4" fill="{FOREST}" opacity=".85"/>'
        '</svg>'
    )
