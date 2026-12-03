"""Render each blog post's card: the one image a post has, on the blog and in
a link preview on social sites. Render the site's cards too: the image every
other page shows in a link preview, one for each section in
source/_data/site_cards.yml, written as source/images/site-card-<name>.jpg.
They are the posts' cards, with the headline and painting of their kind
(SITE_KINDS) and the section's topic and address: a card with its text across
the whole width lost it to Slack, which shows only the middle square.

    python3 tools/blog_cards.py [post.md ...]

A post takes a card when its front matter names its art:

    card_art: _card_art/so-we-did-write-a-deterministic-hypervisor.jpg
    card_art_x: 32%

The card's headline is the post's title, set smaller when it is long, and its
topic is the post's first tag. card_art is a square painting with no text,
1256x1256 or near it, under source/_card_art, which the site does not publish:
only the card is. card_art_x and card_art_y, 50% when left out, pick the
slice of the painting the card's left strip shows: 0% its left or top edge,
100% its right or bottom. card_art_zoom, 1 when left out, enlarges the
painting first, so the slice can leave out a part with text.

The card is tools/blog_card.html at 1200x628, rendered by headless Chromium
at twice that, 2400x1256, and written as source/images/<post>-card.jpg, for link
previews. A post's card is also written at 1200x628 as <post>-card-1200.jpg,
the copy the site's own pages show, at most about 620px wide. A card
newer than its post, its art and its template is not rendered again. With no
arguments, every post under source/_posts/blog that names a card is rendered,
and the site's cards.
"""

import functools
import http.server
import os
import pathlib
import shutil
import subprocess
import sys
import tempfile
import threading
import urllib.parse

import yaml
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
POSTS = ROOT / "source" / "_posts" / "blog"
IMAGES = ROOT / "source" / "images"
POST_TEMPLATE = ROOT / "tools" / "blog_card.html"
# The headline and painting of each kind of site card, and the slice of the painting it shows.
SITE_KINDS = {
    "machine": {
        "title": "Deterministic Hypervisor and Simulation Testing Environment",
        "art": "_card_art/introducing-testflows-machine-self-service-deterministic-simulation-testing-environment.jpg",
        "x": "74%",
    },
    "framework": {
        "title": "Not a typical framework. Test programs in Python.",
        "art": "_card_art/introducing-testflows-machine-self-service-deterministic-simulation-testing-environment.jpg",
        "x": "0%",
    },
}
SITE_CARDS = ROOT / "source" / "_data" / "site_cards.yml"
CARD_SIZE = (2400, 1256)
CSS_SIZE = (CARD_SIZE[0] // 2, CARD_SIZE[1] // 2)
SCALE = 2
JPEG_QUALITY = 88
# The site's copy of a post's card: half size, about 60KB, enough for a 2x screen at 620px
WEB_SIZE = (CARD_SIZE[0] // 2, CARD_SIZE[1] // 2)
WEB_JPEG_QUALITY = 82
CHROMIUM = os.environ.get("CHROMIUM", "chromium")
# Fonts and the art load from the local server; this is long enough for both.
RENDER_BUDGET_MS = 5000


def post_front_matter(path):
    text = path.read_text()
    if not text.startswith("---"):
        return {}
    return yaml.safe_load(text.split("---", 2)[1]) or {}


def site_path(path):
    """A file's path on the local server, which serves the repository."""
    return "/" + str(path.relative_to(ROOT))


def post_card(path):
    """The card a post names, or None: the page that draws it, what it is
    drawn from, and where it is written."""
    meta = post_front_matter(path)
    if not meta.get("card_art"):
        return None
    tags = meta.get("tags") or []
    art = ROOT / "source" / meta["card_art"]
    query = urllib.parse.urlencode({
        "title": str(meta["title"]),
        "topic": str(tags[0]) if tags else "",
        "art": site_path(art),
        "x": str(meta.get("card_art_x", "50%")),
        "y": str(meta.get("card_art_y", "50%")),
        "zoom": str(meta.get("card_art_zoom", 1)),
    })
    return {
        "name": path.name,
        "page": f"{site_path(POST_TEMPLATE)}?{query}",
        "inputs": [path, art, POST_TEMPLATE],
        "out": IMAGES / f"{path.stem}-card.jpg",
        "web": IMAGES / f"{path.stem}-card-1200.jpg",
    }


def site_cards():
    """The site's cards, one for each name in site_cards.yml: a section's
    rules may share a card."""
    cards = {}
    for rule in yaml.safe_load(SITE_CARDS.read_text()):
        kind = SITE_KINDS[rule["kind"]]
        art = ROOT / "source" / kind["art"]
        query = urllib.parse.urlencode({
            "title": kind["title"],
            "topic": rule["topic"],
            "site": rule["label"],
            "art": site_path(art),
            "x": kind["x"],
        })
        cards.setdefault(rule["name"], {
            "name": f"site card {rule['name']}",
            "page": f"{site_path(POST_TEMPLATE)}?{query}",
            "inputs": [POST_TEMPLATE, SITE_CARDS, art, pathlib.Path(__file__)],
            "out": IMAGES / f"site-card-{rule['name']}.jpg",
        })
    return list(cards.values())


def card_is_current(card):
    outs = [card["out"]] + ([card["web"]] if "web" in card else [])
    if not all(o.exists() for o in outs):
        return False
    newest_input = max(p.stat().st_mtime for p in card["inputs"])
    return all(o.stat().st_mtime >= newest_input for o in outs)


def server_start():
    """Serve the repository, so the template loads the theme's fonts and the art."""
    handler = functools.partial(QuietHandler, directory=str(ROOT))
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def card_render(server, card, workdir):
    """Screenshot the card's page, then write it as a JPEG."""
    shot = workdir / "card.png"
    result = subprocess.run([
        CHROMIUM, "--headless", "--disable-gpu", "--hide-scrollbars",
        f"--force-device-scale-factor={SCALE}",
        f"--window-size={CSS_SIZE[0]},{CSS_SIZE[1]}",
        f"--virtual-time-budget={RENDER_BUDGET_MS}",
        f"--screenshot={shot}", f"http://127.0.0.1:{server.server_port}{card['page']}",
    ], capture_output=True, text=True)
    if result.returncode != 0 or not shot.exists():
        raise SystemExit(f"Chromium did not render {card['name']}:\n{result.stderr}")
    image = Image.open(shot).convert("RGB")
    if image.size != CARD_SIZE:
        raise SystemExit(f"{card['name']}: rendered {image.size}, expected {CARD_SIZE}")
    image.save(card["out"], "JPEG", quality=JPEG_QUALITY, optimize=True, progressive=True)
    if "web" in card:
        image.resize(WEB_SIZE, Image.LANCZOS).save(
            card["web"], "JPEG", quality=WEB_JPEG_QUALITY, optimize=True, progressive=True)


def render_workdir():
    """A directory Chromium may write to. A snap's Chromium writes neither to /tmp
    nor to a hidden directory, so it is a plain directory in the user's home."""
    return pathlib.Path(tempfile.mkdtemp(prefix="blog-cards-", dir=pathlib.Path.home()))


def main(argv):
    paths = [pathlib.Path(p).resolve() for p in argv] or sorted(POSTS.glob("*.md"))
    cards = [c for c in map(post_card, paths) if c]
    if not argv:
        cards.extend(site_cards())
    stale = [c for c in cards if not card_is_current(c)]
    if not stale:
        print(f"Cards current: {len(cards)}")
        return
    server = server_start()
    workdir = render_workdir()
    try:
        for card in stale:
            card_render(server, card, workdir)
            print(f"Rendered {card['out'].relative_to(ROOT)}")
    finally:
        server.shutdown()
        shutil.rmtree(workdir)


if __name__ == "__main__":
    main(sys.argv[1:])
