// Search in the docs page. A docs page is one product's whole manual, so its text is all here:
// the search reads the page itself, needs no index file and sends nothing anywhere.
//
// Each passage of the article, a paragraph, list item, table row, quote or code block, is
// filed under the section heading above it. A query matches the passages and section headings
// that contain every word of it, a heading ahead of the passages, and a result jumps to its
// passage and marks it for a moment. "/" focuses the box, the arrows move through the results,
// Enter opens one and Escape clears the query.
(function () {
    var MAX_RESULTS = 30;
    var SNIPPET_BEFORE = 60, SNIPPET_LENGTH = 180;
    var MARK_MS = 2000;
    var PASSAGES = "p, li, tr, blockquote, pre, dt, dd";

    var input = document.getElementById("docs-search-input");
    var list = document.getElementById("docs-search-results");
    var status = document.getElementById("docs-search-status");
    var article = document.querySelector(".handbook-article");
    var sidebar = document.getElementById("sidebar");
    var toc = sidebar && sidebar.querySelector(".handbook-toc-body");
    if (!input || !list || !article) return;

    var entries = null;
    var active = -1;

    function clean(text) {
        return text.replace(/\s+/g, " ").trim();
    }

    function escapeHtml(text) {
        return text.replace(/[&<>"]/g, function (c) {
            return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
        });
    }

    // The passages, built on the first search: each with the section it is in. A passage
    // inside another one, a paragraph in a list item, is left to the outer one.
    function build() {
        entries = [];
        var section = null;
        var walker = document.createTreeWalker(article, NodeFilter.SHOW_ELEMENT);
        for (var el = walker.currentNode; el; el = walker.nextNode()) {
            if (/^H[1-6]$/.test(el.tagName) && el.id) {
                section = { id: el.id, title: clean(el.textContent) };
                entries.push({ el: el, section: section, text: section.title, heading: true });
            } else if (section && el.matches(PASSAGES) && !el.parentElement.closest(PASSAGES)) {
                var text = clean(el.textContent);
                if (text) entries.push({ el: el, section: section, text: text, heading: false });
            }
        }
    }

    function terms(query) {
        return clean(query.toLowerCase()).split(" ").filter(Boolean);
    }

    function snippet(text, words) {
        var lower = text.toLowerCase();
        var at = lower.indexOf(words[0]);
        var start = Math.max(0, at - SNIPPET_BEFORE);
        var piece = text.slice(start, start + SNIPPET_LENGTH);
        var html = escapeHtml(piece);
        words.forEach(function (word) {
            var pattern = new RegExp("(" + escapeHtml(word).replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "gi");
            html = html.replace(pattern, "<mark>$1</mark>");
        });
        return (start > 0 ? "… " : "") + html + (start + SNIPPET_LENGTH < text.length ? " …" : "");
    }

    function search(query) {
        if (!entries) build();
        var words = terms(query);
        if (!words.length) return [];
        var found = entries.filter(function (entry) {
            var lower = entry.text.toLowerCase();
            return words.every(function (word) { return lower.indexOf(word) !== -1; });
        });
        var headings = found.filter(function (e) { return e.heading; });
        var passages = found.filter(function (e) { return !e.heading; });
        return { words: words, total: found.length, shown: headings.concat(passages).slice(0, MAX_RESULTS) };
    }

    function render() {
        var query = input.value;
        list.innerHTML = "";
        active = -1;
        if (!terms(query).length) {
            list.hidden = true;
            status.textContent = "";
            if (toc) toc.hidden = false;
            return;
        }
        var result = search(query);
        result.shown.forEach(function (entry, index) {
            var item = document.createElement("li");
            var link = document.createElement("a");
            link.href = "#" + encodeURIComponent(entry.section.id);
            link.className = "docs-search-result";
            link.id = "docs-search-result-" + index;
            link.innerHTML = '<span class="docs-search-section">' + snippet(entry.section.title, result.words) + "</span>"
                + (entry.heading ? "" : '<span class="docs-search-snippet">' + snippet(entry.text, result.words) + "</span>");
            link.addEventListener("click", function (event) {
                event.preventDefault();
                open(entry);
            });
            item.appendChild(link);
            list.appendChild(item);
        });
        list.hidden = result.shown.length === 0;
        if (toc) toc.hidden = result.shown.length > 0;
        status.textContent = result.total === 0 ? "No matches"
            : result.total > result.shown.length ? "First " + result.shown.length + " of " + result.total + " matches"
            : result.total + (result.total === 1 ? " match" : " matches");
    }

    // Where a result lands: a section title at the top, under the fixed navigation, and a passage
    // in the middle of the screen. The parts of the page off screen are laid out only when they
    // near it (content-visibility in content.css), so the parts passed on the way take their
    // real height after the jump and move the target. The jump is made again each frame until
    // the target has held still for STILL_FRAMES frames, for at most SETTLE_FRAMES frames. A link
    // to a heading, from the Contents or an address with #id, is settled the same way.
    var SETTLE_FRAMES = 30, STILL_FRAMES = 3, SETTLE_PX = 2, BELOW_NAV_PX = 16;

    function topOfView() {
        var nav = document.getElementById("main-nav");
        return (nav ? nav.getBoundingClientRect().bottom : 0) + BELOW_NAV_PX;
    }

    // A heading is placed by its title, the top of its text: the docs give a heading 2em of
    // padding above it, and placing its box put the title 67 px lower, below the line at which
    // the Contents take a section as the one being read, so they marked the one before.
    function place(el, atTop) {
        var box = el.getBoundingClientRect();
        var top = atTop ? box.top + parseFloat(getComputedStyle(el).paddingTop || 0) : box.top;
        var want = atTop ? topOfView() : Math.max(topOfView(), (window.innerHeight - box.height) / 2);
        var move = top - want;
        if (Math.abs(move) <= SETTLE_PX) return false;
        window.scrollBy(0, move);
        return true;
    }

    function settle(el, atTop) {
        var frames = SETTLE_FRAMES, still = 0;
        place(el, atTop);
        (function next() {
            requestAnimationFrame(function () {
                still = place(el, atTop) ? 0 : still + 1;
                if (still < STILL_FRAMES && --frames > 0) next();
            });
        })();
    }

    // Go to a result, mark it for a moment, and give the address its section, so the page can
    // be shared at that place.
    function open(entry) {
        settle(entry.el, entry.heading);
        entry.el.classList.add("docs-search-hit");
        setTimeout(function () { entry.el.classList.remove("docs-search-hit"); }, MARK_MS);
        history.replaceState(null, "", "#" + encodeURIComponent(entry.section.id));
        if (sidebar && window.matchMedia("(max-width: 991.98px)").matches) {
            sidebar.classList.remove("is-open");
        }
    }

    function settleHash() {
        var id = decodeURIComponent(location.hash.slice(1));
        var el = id && document.getElementById(id);
        if (el && article.contains(el)) settle(el, true);
    }

    window.addEventListener("hashchange", settleHash);
    if (location.hash) window.addEventListener("load", settleHash);

    function select(index) {
        var links = list.querySelectorAll(".docs-search-result");
        if (!links.length) return;
        active = (index + links.length) % links.length;
        links.forEach(function (link, i) { link.classList.toggle("is-active", i === active); });
        links[active].scrollIntoView({ block: "nearest" });
        input.setAttribute("aria-activedescendant", links[active].id);
    }

    input.addEventListener("input", render);
    input.addEventListener("keydown", function (event) {
        if (event.key === "ArrowDown") { event.preventDefault(); select(active + 1); }
        else if (event.key === "ArrowUp") { event.preventDefault(); select(active - 1); }
        else if (event.key === "Enter") {
            var links = list.querySelectorAll(".docs-search-result");
            if (links.length) { event.preventDefault(); links[Math.max(active, 0)].click(); }
        } else if (event.key === "Escape") {
            input.value = "";
            render();
        }
    });

    document.addEventListener("keydown", function (event) {
        var target = event.target;
        var typing = target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName);
        if (event.key === "/" && !typing && !event.ctrlKey && !event.metaKey && !event.altKey) {
            event.preventDefault();
            input.focus();
            input.select();
        }
    });
})();
