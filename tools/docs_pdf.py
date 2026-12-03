"""Print each product's docs as a PDF manual, from the one-page manual the build makes, and publish
them as files of the site repository's "docs" release:

    rm -f db.json && npx hexo generate
    python3 tools/docs_pdf.py              # print into pdf/, to look at
    python3 tools/docs_pdf.py --publish    # print, then replace the release's files

The manual at /docs/<product>/manual/ is the whole text on one page (scripts/docs-chapters.js).
Headless Chromium prints it with the print styles in css/tf/docs.css: a cover, the Contents, a
running header, each chapter on a new page, code wrapped, on white.

The Contents' page numbers take two prints. The first marks each heading the Contents lists with
its id, in white, and pdftotext reads on which page each mark fell. The second print reads those
pages from pages.js beside the manual, which is deleted after.

Each manual carries the docs' version on its cover, YYYYMMDD-HHMM as the Machine client's, from
the last commit that changed them (scripts/docs-chapters.js). Publishing writes the versions into
the release's notes.

The PDFs are not kept in the repository: each print would add its megabytes to the history. They
are files of a GitHub release, replaced in place by --publish, at the address the docs link to:
https://github.com/testflows/TestFlows-WebSite/releases/download/docs/<file>. Publish again after
the docs change.

The cover prints on its own, as a page without margins (?print&cover), so its painting reaches the
paper's edges: Chromium clips a page with margins to its text area, and a first page without them
lays the whole manual out at its width. Ghostscript joins the cover and the manual, and writes every
stream compressed, at half the size Chromium leaves them, with the links and the outline kept. The
pages are numbered from the Contents, as a book's are from after its cover.

Chromium is the snap, which writes only under the home folder, so it prints to a temporary folder
there and the file is moved.
"""

import argparse
import functools
import http.server
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import threading

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = os.path.join(ROOT, "docs")
OUT = os.path.join(ROOT, "pdf")
PRODUCTS = ("machine", "framework")
REPOSITORY = "testflows/TestFlows-WebSite"
RELEASE = "docs"
RELEASE_TITLE = "Docs PDFs"
RELEASE_NOTES = (
    "The TestFlows Machine and Framework manuals as PDF, printed from https://testflows.com/docs/. "
    "The files are replaced when the docs change."
)
# The version on the manual's cover, YYYYMMDD-HHMM (scripts/docs-chapters.js)
VERSION = re.compile(r'data-version="(\d{8}-\d{4})"')
CHROMIUM = shutil.which("chromium") or shutil.which("chromium-browser") or shutil.which("google-chrome")
GHOSTSCRIPT = shutil.which("gs")
# Time for the page's scripts and fonts, in milliseconds of the page's own clock
BUDGET_MS = "20000"
# The marks the first print puts at each heading: @@<id>@@
MARK = re.compile(r"@@(.+?)@@")


def pdf_name(product):
    return f"testflows-{product}-manual.pdf"


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def serve(directory):
    handler = functools.partial(QuietHandler, directory=directory)
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server


def chromium_print(url, target, tmp):
    command = [
        CHROMIUM, "--headless", "--disable-gpu", "--no-pdf-header-footer",
        "--generate-pdf-document-outline", f"--virtual-time-budget={BUDGET_MS}",
        f"--user-data-dir={os.path.join(tmp, 'profile')}",
        # This site alone: the page's analytics beacon is not sent from a print
        "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1",
        f"--print-to-pdf={target}", url,
    ]
    result = subprocess.run(command, capture_output=True, text=True)
    if result.returncode != 0 or not os.path.exists(target):
        sys.exit(f"Chromium did not print {url}:\n{result.stderr.strip()}")


def heading_pages(pdf):
    """The page each marked heading fell on, by its id, from the first print."""
    result = subprocess.run(["pdftotext", "-q", pdf, "-"], capture_output=True, text=True)
    if result.returncode != 0:
        sys.exit(f"pdftotext could not read {pdf}:\n{result.stderr.strip()}")
    pages = {}
    for number, text in enumerate(result.stdout.split("\f"), start=1):
        for mark in MARK.findall(text.replace("\n", "")):
            pages.setdefault(mark, number)
    return pages


def contents_numbered(pdf):
    """Whether the Contents, the manual's first page, ends its lines with page numbers."""
    result = subprocess.run(["pdftotext", "-q", "-f", "1", "-l", "1", "-layout", pdf, "-"], capture_output=True, text=True)
    return len(re.findall(r"\. +\d+ *$", result.stdout, re.M)) > 0


def join(cover, manual, out):
    """The cover and the manual as one PDF, every stream compressed."""
    command = [
        GHOSTSCRIPT, "-q", "-dNOPAUSE", "-dBATCH", "-dSAFER", "-sDEVICE=pdfwrite",
        "-dCompatibilityLevel=1.7", "-dPDFSETTINGS=/prepress", f"-sOutputFile={out}", cover, manual,
    ]
    result = subprocess.run(command, capture_output=True, text=True)
    if result.returncode != 0 or not os.path.exists(out):
        sys.exit(f"Ghostscript could not join the cover and the manual:\n{result.stderr.strip()}")


def manual_version(product):
    with open(os.path.join(SITE, "docs", product, "manual", "index.html")) as f:
        found = VERSION.search(f.read())
    if not found:
        sys.exit(f"The {product} manual carries no version: is it built with docs-chapters.js?")
    return found.group(1)


def print_manual(product, port, out):
    manual = os.path.join(SITE, "docs", product, "manual")
    if not os.path.exists(os.path.join(manual, "index.html")):
        sys.exit(f"No one-page manual at {manual}. Build the site first: npx hexo generate")
    url = f"http://127.0.0.1:{port}/docs/{product}/manual/?print"
    pages_file = os.path.join(manual, "pages.js")
    with tempfile.TemporaryDirectory(dir=os.path.expanduser("~")) as tmp:
        first = os.path.join(tmp, "first.pdf")
        chromium_print(url, first, tmp)
        pages = heading_pages(first)
        if not pages:
            sys.exit(f"The first print of {product} carries no heading marks: is the manual built with docs-chapters.js?")
        try:
            with open(pages_file, "w") as f:
                f.write("window.DOCS_PRINT_PAGES = " + json.dumps(pages) + ";\n")
            final = os.path.join(tmp, "final.pdf")
            chromium_print(url, final, tmp)
        finally:
            os.remove(pages_file)
        if heading_pages(final):
            sys.exit(f"The second print of {product} still carries heading marks: pages.js was not read")
        if not contents_numbered(final):
            sys.exit(f"The second print of {product} has a Contents without page numbers")
        cover = os.path.join(tmp, "cover.pdf")
        chromium_print(url + "&cover", cover, tmp)
        joined = os.path.join(tmp, "joined.pdf")
        join(cover, final, joined)
        shutil.move(joined, out)
    return len(pages)


def publish(files, versions):
    if not shutil.which("gh"):
        sys.exit("The GitHub CLI, gh, is needed to publish")
    notes = RELEASE_NOTES + "\n\n" + "\n".join(
        f"- {os.path.basename(f)}: version {versions[f]}" for f in files)
    exists = subprocess.run(["gh", "release", "view", RELEASE, "-R", REPOSITORY], capture_output=True, text=True)
    if exists.returncode != 0:
        subprocess.run(["gh", "release", "create", RELEASE, "-R", REPOSITORY, "--title", RELEASE_TITLE,
                        "--notes", notes, "--latest=false"], check=True)
    else:
        subprocess.run(["gh", "release", "edit", RELEASE, "-R", REPOSITORY, "--notes", notes], check=True)
    subprocess.run(["gh", "release", "upload", RELEASE, "-R", REPOSITORY, "--clobber", *files], check=True)
    for f in files:
        print(f"Published https://github.com/{REPOSITORY}/releases/download/{RELEASE}/{os.path.basename(f)}")


def main():
    parser = argparse.ArgumentParser(description="Print the docs as PDF manuals, and publish them")
    parser.add_argument("--publish", action="store_true", help="Replace the files of the docs release")
    args = parser.parse_args()
    if not CHROMIUM:
        sys.exit("Chromium is not installed")
    if not GHOSTSCRIPT:
        sys.exit("Ghostscript, gs, is needed to join the cover and the manual")
    if not shutil.which("pdftotext"):
        sys.exit("pdftotext, from poppler-utils, is needed for the Contents' page numbers")
    os.makedirs(OUT, exist_ok=True)
    server = serve(SITE)
    files = []
    versions = {}
    try:
        for product in PRODUCTS:
            out = os.path.join(OUT, pdf_name(product))
            headings = print_manual(product, server.server_port, out)
            files.append(out)
            versions[out] = manual_version(product)
            print(f"{os.path.relpath(out, ROOT)}: version {versions[out]}, {os.path.getsize(out) // 1024} KB, "
                  f"{headings} headings in the Contents")
    finally:
        server.shutdown()
    if args.publish:
        publish(files, versions)


if __name__ == "__main__":
    main()
