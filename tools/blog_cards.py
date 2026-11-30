"""Render each blog post's card: the one image a post has, on the blog and in
a link preview on social sites.

    python3 tools/blog_cards.py [post.md ...]

A post takes a card when its front matter names its art:

    card_art: _card_art/so-we-did-write-a-deterministic-hypervisor.png

The card's headline is the post's title, set smaller when it is long, and its
topic is the post's first tag. card_art is a square painting with no text,
1256x1256 or near it, under source/_card_art, which the site does not publish:
only the card is.

The card is tools/blog_card.html at 1200x628, rendered by headless Chromium
at twice that, 2400x1256, and written as source/images/<post>-card.jpg. A card
newer than its post and its art is not rendered again. With no arguments,
every post under source/_posts/blog that names a card is rendered.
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
TEMPLATE = "tools/blog_card.html"
CARD_SIZE = (2400, 1256)
CSS_SIZE = (CARD_SIZE[0] // 2, CARD_SIZE[1] // 2)
SCALE = 2
JPEG_QUALITY = 88
CHROMIUM = os.environ.get("CHROMIUM", "chromium")
# Fonts and the art load from the local server; this is long enough for both.
RENDER_BUDGET_MS = 5000


def post_front_matter(path):
    text = path.read_text()
    if not text.startswith("---"):
        return {}
    return yaml.safe_load(text.split("---", 2)[1]) or {}


def post_card(path):
    """The card a post names, or None: its title, topic, art and output."""
    meta = post_front_matter(path)
    if not meta.get("card_art"):
        return None
    tags = meta.get("tags") or []
    return {
        "post": path,
        "title": str(meta["title"]),
        "topic": str(tags[0]) if tags else "",
        "art": ROOT / "source" / meta["card_art"],
        "out": IMAGES / f"{path.stem}-card.jpg",
    }


def card_is_current(card):
    out = card["out"]
    if not out.exists():
        return False
    newest_input = max(card["post"].stat().st_mtime, card["art"].stat().st_mtime)
    return out.stat().st_mtime >= newest_input


def server_start():
    """Serve the repository, so the template loads the theme's fonts and the art."""
    handler = functools.partial(QuietHandler, directory=str(ROOT))
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def card_url(server, card):
    query = urllib.parse.urlencode({
        "title": card["title"],
        "topic": card["topic"],
        "art": "/" + str(card["art"].relative_to(ROOT)),
    })
    return f"http://127.0.0.1:{server.server_port}/{TEMPLATE}?{query}"


def card_render(server, card, workdir):
    """Screenshot the template, then write it as the post's JPEG card."""
    shot = workdir / "card.png"
    result = subprocess.run([
        CHROMIUM, "--headless", "--disable-gpu", "--hide-scrollbars",
        f"--force-device-scale-factor={SCALE}",
        f"--window-size={CSS_SIZE[0]},{CSS_SIZE[1]}",
        f"--virtual-time-budget={RENDER_BUDGET_MS}",
        f"--screenshot={shot}", card_url(server, card),
    ], capture_output=True, text=True)
    if result.returncode != 0 or not shot.exists():
        raise SystemExit(f"Chromium did not render {card['post'].name}:\n{result.stderr}")
    image = Image.open(shot).convert("RGB")
    if image.size != CARD_SIZE:
        raise SystemExit(f"{card['post'].name}: rendered {image.size}, expected {CARD_SIZE}")
    image.save(card["out"], "JPEG", quality=JPEG_QUALITY, optimize=True, progressive=True)


def render_workdir():
    """A directory Chromium may write to. A snap's Chromium writes neither to /tmp
    nor to a hidden directory, so it is a plain directory in the user's home."""
    return pathlib.Path(tempfile.mkdtemp(prefix="blog-cards-", dir=pathlib.Path.home()))


def main(argv):
    paths = [pathlib.Path(p).resolve() for p in argv] or sorted(POSTS.glob("*.md"))
    cards = [c for c in map(post_card, paths) if c]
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
