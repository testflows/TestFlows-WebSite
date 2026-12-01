// The chapter and section being read, followed as the reader scrolls. A docs page is one
// product's whole manual, and each top-level heading is a chapter. In the Contents on the left
// the chapter at the top of the screen is opened, the section being read is marked, and the
// list scrolls to keep it in view. On the right, "In this section" lists the chapter's sections,
// numbered as a blog post's contents are, the one being read marked.
(function () {
    var article = document.querySelector(".handbook-article");
    var panel = document.querySelector(".docs-onpage");
    var list = panel && panel.querySelector(".docs-onpage-list");
    var toc = document.querySelector(".handbook-toc-body");
    if (!article || !panel || !list) return;

    var BELOW_NAV_PX = 24;

    // The chapters: each h1 with the h2 sections after it, up to the next h1.
    var chapters = [];
    [].forEach.call(article.querySelectorAll("h1[id], h2[id]"), function (heading) {
        if (heading.tagName === "H1") chapters.push({ heading: heading, sections: [] });
        else if (chapters.length) chapters[chapters.length - 1].sections.push(heading);
    });
    if (!chapters.length) return;

    function topOfView() {
        var nav = document.getElementById("main-nav");
        return (nav ? nav.getBoundingClientRect().bottom : 0) + BELOW_NAV_PX;
    }

    // Where a heading's title is: the top of its text, below the padding the docs give a heading
    // above it, 2em, which put the top of its box 50 to 70 px above the title. Measured from the
    // box, a section became the one being read while its title was still well down the screen.
    function titleTop(heading) {
        return heading.getBoundingClientRect().top + parseFloat(getComputedStyle(heading).paddingTop || 0);
    }

    // The last of the headings whose title has reached the top of the screen, or the first.
    function current(headings) {
        var line = topOfView(), found = 0;
        for (var i = 0; i < headings.length; i++) {
            if (titleTop(headings[i]) <= line) found = i; else break;
        }
        return found;
    }

    function tocLink(heading) {
        if (!toc) return null;
        return toc.querySelector('.toc-link[href="#' + CSS.escape(encodeURI(heading.id)) + '"]')
            || toc.querySelector('.toc-link[href="#' + CSS.escape(heading.id) + '"]');
    }

    function tocItem(heading) {
        var link = tocLink(heading);
        return link ? link.closest(".toc-level-1") : null;
    }

    // Mark a heading's entry in the Contents and scroll the Contents, not the page, to show it.
    var markedLink = null;
    function markInToc(heading) {
        var link = tocLink(heading);
        if (link === markedLink) return;
        if (markedLink) markedLink.classList.remove("is-reading");
        markedLink = link;
        if (!link) return;
        link.classList.add("is-reading");
        var pane = link.closest("#sidebar");
        if (!pane || pane.scrollHeight <= pane.clientHeight) return;
        var box = link.getBoundingClientRect(), view = pane.getBoundingClientRect();
        var margin = view.height / 4;
        if (box.top < view.top + margin || box.bottom > view.bottom - margin) {
            pane.scrollTop += box.top - view.top - view.height / 2;
        }
    }

    function setOpen(item, open) {
        if (!item) return;
        item.classList.toggle("is-collapsed", !open);
        item.classList.toggle("is-current", open);
        var toggle = item.querySelector(":scope > .toc-toggle");
        if (toggle) toggle.setAttribute("aria-expanded", open ? "true" : "false");
    }

    function showChapter(chapter) {
        list.innerHTML = "";
        chapter.sections.forEach(function (section) {
            var item = document.createElement("li");
            var link = document.createElement("a");
            link.href = "#" + encodeURIComponent(section.id);
            link.textContent = section.textContent.trim();
            item.appendChild(link);
            list.appendChild(item);
        });
        panel.hidden = chapter.sections.length === 0;
    }

    var shownChapter = -1, shownSection = -1;

    // A heading the reader has just gone to by a link holds the mark for HOLD_MS, while the page
    // settles on it: on the way there the page passes or briefly shows the sections before it,
    // and marking those made the Contents flicker to the entry above the one clicked.
    var HOLD_MS = 700;
    var held = null, heldUntil = 0;

    function placeOf(heading) {
        for (var c = 0; c < chapters.length; c++) {
            if (chapters[c].heading === heading) return { c: c, s: -1 };
            var s = chapters[c].sections.indexOf(heading);
            if (s >= 0) return { c: c, s: s };
        }
        return null;
    }

    function update() {
        var hold = held && Date.now() < heldUntil ? placeOf(held) : null;
        var c = hold ? hold.c : current(chapters.map(function (ch) { return ch.heading; }));
        var newChapter = c !== shownChapter;
        if (newChapter) {
            if (shownChapter >= 0) setOpen(tocItem(chapters[shownChapter].heading), false);
            setOpen(tocItem(chapters[c].heading), true);
            showChapter(chapters[c]);
            shownChapter = c;
            shownSection = -1;
        }
        var sections = chapters[c].sections;
        var s = hold ? hold.s : sections.length && titleTop(sections[0]) <= topOfView() ? current(sections) : -1;
        if (newChapter || s !== shownSection) {
            [].forEach.call(list.querySelectorAll("a"), function (link, i) {
                link.classList.toggle("is-active", i === s);
            });
            shownSection = s;
            // With "In this section" showing, the Contents list chapters alone, so they mark the
            // chapter; without it, the section.
            var railShown = getComputedStyle(panel).display !== "none";
            markInToc(s >= 0 && !railShown ? sections[s] : chapters[c].heading);
        }
    }

    // On the next frame, and again SETTLE_MS after the last call: parts laid out just after a
    // scroll move the page once more, and that move does not always fire an event.
    var SETTLE_MS = 200;
    var queued = false, settleTimer = 0;
    function schedule() {
        clearTimeout(settleTimer);
        settleTimer = setTimeout(update, SETTLE_MS);
        if (queued) return;
        queued = true;
        requestAnimationFrame(function () { queued = false; update(); });
    }
    window.addEventListener("scroll", schedule, { passive: true });

    // A link to a heading in the page, from the Contents or "In this section": the page goes there
    // in one move (js/docs-search.js settles the hash change), not the browser's jump and then a
    // correction, the address takes the heading for Back and sharing, and the mark holds on it.
    document.addEventListener("click", function (event) {
        var link = event.target.closest && event.target.closest('#sidebar a.toc-link[href^="#"], .docs-onpage-list a[href^="#"]');
        if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        var heading = document.getElementById(decodeURIComponent(link.getAttribute("href").slice(1)));
        if (!heading || !article.contains(heading)) return;
        event.preventDefault();
        held = heading;
        heldUntil = Date.now() + HOLD_MS;
        update();
        history.pushState(null, "", "#" + encodeURIComponent(heading.id));
        window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
    window.addEventListener("resize", schedule);
    // Parts are laid out as the reader nears them (js/docs-parts.js) and take their real height
    // then, which moves the page under the reader without a scroll: follow that too.
    if ("ResizeObserver" in window) new ResizeObserver(schedule).observe(article);
    if (document.readyState === "complete") update(); else window.addEventListener("load", update);
})();
