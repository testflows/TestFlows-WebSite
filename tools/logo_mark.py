"""Draw the TestFlows mark, a golden-ratio swirl in a chamfered double frame, and
write it as every file the site uses:

    python3 tools/logo_mark.py

- themes/testflows/source/img/logo-mark-black.svg and logo-mark-white.svg, for
  the mark drawn large
- logo-mark-bold-black.svg and logo-mark-bold-white.svg beside them, with the
  frame's stroke a golden step heavier, for the mark drawn small: beside the
  wordmark and as the favicons
- logo-mark-bold-black.png, 512px, which js/mark-text.js draws in text: Firefox
  draws an SVG on a canvas at the wrong width
- the favicons, in FAVICON_GREEN, which reads on a light tab bar and a dark one:
  - themes/testflows/source/img/favicon.svg
  - source/favicon.ico: 16, 32, 48 and 64px, for browsers and crawlers that ask
    for /favicon.ico; 32 and 64 are 16 and 32 on a retina display
  - themes/testflows/source/img/favicon-192.png and favicon-512.png, for a
    phone's home screen and a high-density tab where SVG is not taken
- source/apple-touch-icon.png: 180px, white on the site's dark ground

The swirl's two lobes meet at C, which splits the diagonal from A to B by the
golden ratio: A to C is 1 / (1 + phi) of it. Each lobe keeps its curve by
scaling about its fixed end. The frame's stroke is 54 / phi, and 54 in the
bold mark.
"""

import io
import math
import os
import pathlib
import subprocess
import tempfile

from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
IMG = ROOT / "themes/testflows/source/img"
CHROMIUM = os.environ.get("CHROMIUM", "chromium")

PHI = (1 + math.sqrt(5)) / 2
A = (196, 604)
B = (604, 196)
DIAGONAL = 408
STROKE = 54 / PHI
# A golden step heavier, so the frame holds at 16px.
BOLD_STROKE = 54
ICO_SIZES = [16, 32, 48, 64]
PNG_SIZES = [192, 512]
TOUCH_SIZE = 180
# The touch icon's mark fills 1 / phi of it, centred on the site's dark ground.
TOUCH_GROUND = (15, 19, 17)
RASTER_SIZE = 512
# The site's green, --tf-cta #3dd6a0, at the lightness where it is about 4:1
# against both a white and a dark tab bar (#202124): a tab's colour scheme need
# not be the system's, so one colour must read on either.
FAVICON_GREEN = "#1e8f67"


def scale(point, origin, factor):
    return tuple(o + (v - o) * factor for v, o in zip(point, origin))


def xy(point):
    return " ".join(f"{v:.6f}" for v in point)


def swirl_path():
    f = 1 / (1 + PHI)
    c = (A[0] + DIAGONAL * f, A[1] - DIAGONAL * f)
    low = DIAGONAL * f / 170
    high = DIAGONAL * (1 - f) / 238
    p = scale((232.3351, 509.2904), A, low)
    q = scale((262.3862, 467.7305), A, low)
    r = scale((477.3936, 397.7369), B, high)
    s = scale((541.16, 493.9049), B, high)
    return f"M196 604 C{xy(p)} {xy(q)} {xy(c)} Z M{xy(c)} C{xy(r)} {xy(s)} 604 196 Z"


def mark_svg(color, stroke=STROKE):
    # The outer frame's square corners reach half the stroke past its points,
    # 60 and 740, so the view box ends there and the mark has no margin.
    low = 60 - stroke / 2
    size = 740 - 60 + stroke
    box = f"{low:.3f} {low:.3f} {size:.3f} {size:.3f}"
    return (
        # A width and height as the view box's, so a browser that draws the file as an image
        # gives it its square shape, not a default 300x150.
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{size:.0f}" height="{size:.0f}" viewBox="{box}">'
        f'<g fill="none" stroke="{color}" stroke-width="{stroke:.6f}" stroke-linejoin="miter">'
        '<polygon points="60,220 220,60 740,60 740,580 580,740 60,740"/>'
        '<polygon points="196,292 292,196 604,196 604,508 508,604 196,604"/></g>'
        f'<path d="{swirl_path()}" fill="{color}"/></svg>\n'
    )


def raster(svg, size, workdir):
    """The mark at size x size on a transparent ground, by Chromium."""
    page = workdir / "mark.html"
    shot = workdir / "mark.png"
    page.write_text(
        "<!doctype html><style>html,body{margin:0;background:transparent}"
        f"svg{{display:block;width:{size}px;height:{size}px}}</style>{svg}"
    )
    result = subprocess.run([
        CHROMIUM, "--headless", "--disable-gpu", "--hide-scrollbars",
        "--default-background-color=00000000",
        f"--window-size={size},{size}", f"--screenshot={shot}", page.as_uri(),
    ], capture_output=True, text=True)
    if result.returncode != 0 or not shot.exists():
        raise SystemExit(f"Chromium did not render the mark:\n{result.stderr}")
    return Image.open(io.BytesIO(shot.read_bytes())).convert("RGBA")


def touch_icon(white):
    icon = Image.new("RGBA", (TOUCH_SIZE, TOUCH_SIZE), TOUCH_GROUND + (255,))
    side = round(TOUCH_SIZE / PHI)
    mark = white.resize((side, side), Image.LANCZOS)
    corner = (TOUCH_SIZE - side) // 2
    icon.alpha_composite(mark, (corner, corner))
    return icon.convert("RGB")


def main():
    (IMG / "logo-mark-black.svg").write_text(mark_svg("#000"))
    (IMG / "logo-mark-white.svg").write_text(mark_svg("#fff"))
    (IMG / "logo-mark-bold-black.svg").write_text(mark_svg("#000", BOLD_STROKE))
    (IMG / "logo-mark-bold-white.svg").write_text(mark_svg("#fff", BOLD_STROKE))
    (IMG / "favicon.svg").write_text(mark_svg(FAVICON_GREEN, BOLD_STROKE))
    # A snap's Chromium writes neither to /tmp nor to a hidden directory.
    workdir = pathlib.Path(tempfile.mkdtemp(prefix="logo-mark-", dir=pathlib.Path.home()))
    try:
        green = raster(mark_svg(FAVICON_GREEN, BOLD_STROKE), RASTER_SIZE, workdir)
        white = raster(mark_svg("#fff", BOLD_STROKE), RASTER_SIZE, workdir)
        black = raster(mark_svg("#000", BOLD_STROKE), RASTER_SIZE, workdir)
    finally:
        for f in workdir.iterdir():
            f.unlink()
        workdir.rmdir()
    green.save(ROOT / "source/favicon.ico", sizes=[(s, s) for s in ICO_SIZES])
    for size in PNG_SIZES:
        green.resize((size, size), Image.LANCZOS).save(IMG / f"favicon-{size}.png", optimize=True)
    touch_icon(white).save(ROOT / "source/apple-touch-icon.png", optimize=True)
    black.save(IMG / "logo-mark-bold-black.png", optimize=True)
    print("Wrote the mark, its PNG, favicon.svg, favicon.ico, the PNG icons and apple-touch-icon.png")


if __name__ == "__main__":
    main()
