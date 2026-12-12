#!/usr/bin/env python3
"""Build the GreenPals static site.

    python3 src/build.py

Reads src/layout.html and src/pages/*.html, expands a few macros, and writes
finished HTML pages to the site root. Also writes the pal illustrations,
assets/js/pals-data.js, sitemap.xml, robots.txt and site.webmanifest.

Page files start with a JSON comment holding their settings:
    <!--{"title": "...", "description": "...", "nav": "shop"}-->

Macros:
    {{icon:name}}        an icon from assets/icons/icons.svg
    {{pal_cards:launch}} pal cards for the launch pals ({{pal_cards:all}} for every pal)
    {{pal_picks}}        the pal picker on the starter kit page
    {{pal_profiles}}     the profiles on the meet the pals page
"""
import json
import os
import re
import sys
from datetime import date

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "src")
sys.path.insert(0, SRC)
import art  # noqa: E402

SITE = "https://greenpals.in/"
# Where the site is served from. GitHub Pages project sites live under /<repo>/;
# change to "/" once greenpals.in points at the site. Only the 404 page uses it.
BASE_PATH = "/GreenPals/"
# Keep search engines out until launch (design filings first). Set True to go live.
ALLOW_INDEXING = False
PALS = json.load(open(os.path.join(SRC, "pals.json")))
NAV = [
    ("shop", "shop.html", "Shop"),
    ("how", "how-it-works.html", "How it works"),
    ("pals", "pals.html", "Meet the pals"),
    ("gifting", "gifting.html", "Gifting"),
    ("mypal", "my-pal.html", "Find your pal"),
]
ANNOUNCE = (
    '<div class="announce" data-id="batch1"><div class="wrap">'
    '<span>Our first batch of pals is open for pre-order. <a href="adopt.html">Adopt yours</a></span>'
    '<button type="button" aria-label="Hide this message">{{icon:close}}</button></div></div>'
)
ORG = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "GreenPals",
    "url": SITE,
    "logo": SITE + "assets/logo/greenpals-logo-horizontal.svg",
    "email": "hello@greenpals.in",
    "address": {"@type": "PostalAddress", "addressLocality": "Ahmedabad", "addressRegion": "Gujarat", "addressCountry": "IN"},
}


def icon(name, cls=""):
    c = f"icon {cls}".strip()
    return f'<svg class="{c}" aria-hidden="true"><use href="assets/icons/icons.svg#{name}"/></svg>'


def pal_card(p, link=True):
    tag = "" if p["launch"] else '<span class="tag tag--soon">Later batch</span>'
    inner = (
        f'{tag}<div class="pal-card__art"><img src="assets/img/pals/{p["id"]}.svg" alt="{p["alt"]}" width="240" height="300" loading="lazy"></div>'
        f'<h3>{p["archetype"]}</h3><p class="meta">{p["crop"]} hair &middot; {p["taste"]}</p>'
        f'<p class="catch">&ldquo;{p["catchphrase"]}&rdquo;</p>'
    )
    if link and p["launch"]:
        return f'<a class="pal-card reveal" href="adopt.html#{p["id"]}" aria-label="{p["archetype"]}: adopt this pal">{inner}</a>'
    return f'<div class="pal-card reveal">{inner}</div>'


def pal_cards(which):
    items = [p for p in PALS if (which == "all" or p["launch"])]
    return "".join(pal_card(p) for p in items)


def pal_picks():
    out = []
    for i, p in enumerate([p for p in PALS if p["launch"]]):
        checked = " checked" if i == 0 else ""
        out.append(
            f'<label class="pick"><input type="radio" name="pal" value="{p["id"]}"{checked}>'
            f'<span><img src="assets/img/pals/{p["id"]}.svg" alt="" width="72" height="90"><b>{p["archetype"]}</b>{p["crop"]}</span></label>'
        )
    out.append(
        '<label class="pick"><input type="radio" name="pal" value="surprise">'
        '<span><img src="assets/img/pals/secret.svg" alt="" width="72" height="90"><b>Surprise me</b>We pick</span></label>'
    )
    return "".join(out)


def pal_profiles():
    out = []
    for p in PALS:
        cta = (
            f'<a class="btn btn--primary" href="adopt.html#{p["id"]}">Adopt {p["archetype"].replace("The ", "the ")}</a>'
            if p["launch"]
            else '<span class="tag tag--soon">Coming in a later batch</span>'
        )
        out.append(
            f'<article class="profile" id="{p["id"]}"><div class="profile__art reveal"><img src="assets/img/pals/{p["id"]}.svg" alt="{p["alt"]}" width="240" height="300" loading="lazy"></div>'
            f'<div><p class="eyebrow">{p["crop"]}</p><h2 class="h2">{p["archetype"]}</h2><p class="lead">{p["about"]}</p>'
            f'<p class="quote">&ldquo;{p["catchphrase"]}&rdquo;</p>'
            f'<dl><dt>Hair</dt><dd>{p["hair"]}</dd><dt>Tastes</dt><dd>{p["taste"]}</dd><dt>Grows</dt><dd>{p["pace"]}</dd><dt>Care quirk</dt><dd>{p["quirk"]}</dd></dl>'
            f"{cta}</div></article>"
        )
    return "".join(out)


def expand(html):
    html = re.sub(r"\{\{icon:([a-z-]+)\}\}", lambda m: icon(m.group(1)), html)
    html = re.sub(r"\{\{pal_cards:(launch|all)\}\}", lambda m: pal_cards(m.group(1)), html)
    html = html.replace("{{pal_picks}}", pal_picks()).replace("{{pal_profiles}}", pal_profiles())
    return html


def nav_html(active, mobile=False):
    out = []
    for key, href, label in NAV:
        cur = ' aria-current="page"' if key == active else ""
        out.append(f'<a href="{href}"{cur}>{label}</a>')
    return "".join(out)


def jsonld(meta, name):
    blocks = [ORG]
    if meta.get("product"):
        pr = meta["product"]
        blocks.append({
            "@context": "https://schema.org", "@type": "Product", "name": pr["name"], "description": meta["description"],
            "brand": {"@type": "Brand", "name": "GreenPals"}, "image": SITE + pr["image"],
            "offers": {"@type": "Offer", "priceCurrency": "INR", "price": str(pr["price"]),
                       "availability": "https://schema.org/PreOrder", "url": SITE + name},
        })
    return "".join(f'<script type="application/ld+json">{json.dumps(b, ensure_ascii=False)}</script>' for b in blocks)


def build_pages():
    layout = open(os.path.join(SRC, "layout.html")).read()
    pages_dir = os.path.join(SRC, "pages")
    names = []
    for fn in sorted(os.listdir(pages_dir)):
        if not fn.endswith(".html"):
            continue
        raw = open(os.path.join(pages_dir, fn)).read()
        m = re.match(r"\s*<!--(\{.*?\})-->\s*", raw, re.S)
        meta = json.loads(m.group(1))
        body = raw[m.end():]
        extra = ""
        if "<!--EXTRA-->" in body:
            body, extra = body.split("<!--EXTRA-->", 1)
        canonical = "" if fn == "index.html" else fn
        page = (layout.replace("{{title}}", meta["title"])
                .replace("{{search}}", meta.get("search", meta["description"]))
                .replace("{{description}}", meta["description"])
                .replace("{{canonical}}", canonical)
                .replace("{{body_class}}", meta.get("body", ""))
                .replace("{{announce}}", "" if meta.get("no_announce") else ANNOUNCE)
                .replace("{{nav}}", nav_html(meta.get("nav")))
                .replace("{{mnav}}", nav_html(meta.get("nav"), True))
                .replace("{{jsonld}}", jsonld(meta, canonical))
                .replace("{{content}}", body.strip())
                .replace("{{extra}}", extra.strip()))
        page = expand(page)
        if meta.get("noindex") or not ALLOW_INDEXING:
            page = page.replace('<meta name="description"', '<meta name="robots" content="noindex">\n<meta name="description"', 1)
        if fn == "404.html":  # hosts serve this at any path, so links must start from the site root
            page = re.sub(r'(href|src)="(?!https?:|#|mailto:|/)([^"]+)"', lambda m: f'{m.group(1)}="{BASE_PATH}{m.group(2)}"', page)
        open(os.path.join(ROOT, fn), "w").write(page)
        names.append((fn, meta))
    return names


def build_assets(pages):
    os.makedirs(os.path.join(ROOT, "assets/img/pals"), exist_ok=True)
    for p in PALS:
        open(os.path.join(ROOT, f"assets/img/pals/{p['id']}.svg"), "w").write(art.pal_svg(p))
    open(os.path.join(ROOT, "assets/img/refill.svg"), "w").write(art.refill_svg())
    open(os.path.join(ROOT, "assets/img/box.svg"), "w").write(art.box_svg())
    keep = ["id", "archetype", "crop", "launch", "hair", "taste", "pace", "catchphrase", "quirk", "about", "alt"]
    data = [{k: p[k] for k in keep} for p in PALS]
    open(os.path.join(ROOT, "assets/js/pals-data.js"), "w").write(
        "/* Generated by src/build.py from src/pals.json. Edit pals.json, then rebuild. */\nwindow.GP_PALS = "
        + json.dumps(data, ensure_ascii=False, indent=1) + ";\n")
    today = date.today().isoformat()
    urls = "".join(
        f"<url><loc>{SITE}{'' if fn == 'index.html' else fn}</loc><lastmod>{today}</lastmod></url>"
        for fn, meta in pages if not meta.get("noindex"))
    open(os.path.join(ROOT, "sitemap.xml"), "w").write(
        f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{urls}</urlset>\n')
    robots = f"User-agent: *\nAllow: /\nSitemap: {SITE}sitemap.xml\n" if ALLOW_INDEXING else "User-agent: *\nDisallow: /\n"
    open(os.path.join(ROOT, "robots.txt"), "w").write(robots)
    open(os.path.join(ROOT, "site.webmanifest"), "w").write(json.dumps({
        "name": "GreenPals", "short_name": "GreenPals", "start_url": "/", "display": "standalone",
        "background_color": "#EAEDE4", "theme_color": "#EAEDE4",
        "icons": [{"src": "assets/img/icon-192.png", "sizes": "192x192", "type": "image/png"},
                  {"src": "assets/img/icon-512.png", "sizes": "512x512", "type": "image/png"}]}, indent=1))


if __name__ == "__main__":
    pages = build_pages()
    build_assets(pages)
    print("Built", len(pages), "pages:", ", ".join(fn for fn, _ in pages))
