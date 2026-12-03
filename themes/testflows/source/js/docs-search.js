// Search in the docs. Each chapter is a page of its own, so the search reads the product's index,
// search.json beside its chapters (scripts/docs-chapters.js): every section and every passage, a
// paragraph, list item, table row, quote or code block, under the section heading above it. The
// index is fetched from this site the first time the reader searches, and nothing is sent anywhere.
//
// A query matches the passages and section headings that contain every word of it, a heading ahead
// of the passages. A result on this page jumps to its passage and marks it for a moment; a result
// in another chapter opens that chapter there. "/" focuses the box, the arrows move through the
// results, Enter opens one and Escape clears the query.
//
// An address with the id of a heading in another chapter, as a link to the one-page manual of
// before was, goes on to the chapter that has it.
(function () {
    var MAX_RESULTS = 30;
    var SNIPPET_BEFORE = 60, SNIPPET_LENGTH = 180;
    var MARK_MS = 2000;
    var PASSAGES = "p, li, tr, blockquote, pre, dt, dd";
    var HIT_KEY = "docs-search-hit";

    var input = document.getElementById("docs-search-input");
    var list = document.getElementById("docs-search-results");
    var status = document.getElementById("docs-search-status");
    var article = document.querySelector(".handbook-article");
    var sidebar = document.getElementById("sidebar");
    var toc = sidebar && sidebar.querySelector(".handbook-toc-body");
    if (!input || !list || !article) return;

    var indexUrl = input.getAttribute("data-index");
    var base = input.getAttribute("data-base");
    var entries = null;
    var loading = null;
    var active = -1;

    function clean(text) {
        return text.replace(/\s+/g, " ").trim();
    }

    function squeeze(text) {
        return text.replace(/\s+/g, "");
    }

    function escapeHtml(text) {
        return text.replace(/[&<>"]/g, function (c) {
            return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
        });
    }

    // The index, fetched once: { chapters: [[name, title]], sections: [[chapter, id, title]],
    // passages: [[section, text]] }, made into entries with the section and chapter of each.
    function load() {
        if (!loading) {
            loading = fetch(indexUrl).then(function (response) {
                if (!response.ok) throw new Error(response.status);
                return response.json();
            }).then(function (index) {
                var sections = index.sections.map(function (s) {
                    var chapter = index.chapters[s[0]];
                    return { name: chapter[0], chapter: chapter[1], id: s[1], title: s[2] };
                });
                entries = sections.map(function (section) {
                    return { section: section, text: section.title, heading: true };
                }).concat(index.passages.map(function (p) {
                    return { section: sections[p[0]], text: p[1], heading: false };
                }));
                return sections;
            });
        }
        return loading;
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
        var words = terms(query);
        var found = entries.filter(function (entry) {
            var lower = entry.text.toLowerCase();
            return words.every(function (word) { return lower.indexOf(word) !== -1; });
        });
        var headings = found.filter(function (e) { return e.heading; });
        var passages = found.filter(function (e) { return !e.heading; });
        return { words: words, total: found.length, shown: headings.concat(passages).slice(0, MAX_RESULTS) };
    }

    // A heading of this page, by id, or null when it is in another chapter.
    function here(id) {
        var el = document.getElementById(id);
        return el && article.contains(el) ? el : null;
    }

    function href(section) {
        var hash = "#" + encodeURIComponent(section.id);
        return here(section.id) ? hash : base + section.name + "/" + hash;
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
        if (!entries) {
            status.textContent = "Loading…";
            load().then(function () { if (input.value === query) render(); }, function () {
                status.textContent = "Search is unavailable. Reload the page to try again.";
            });
            return;
        }
        var result = search(query);
        result.shown.forEach(function (entry, index) {
            var item = document.createElement("li");
            var link = document.createElement("a");
            var section = entry.section;
            link.href = href(section);
            link.className = "docs-search-result";
            link.id = "docs-search-result-" + index;
            var where = section.chapter !== section.title
                ? '<span class="docs-search-chapter">' + escapeHtml(section.chapter) + "</span>" : "";
            link.innerHTML = '<span class="docs-search-section">' + where + snippet(section.title, result.words) + "</span>"
                + (entry.heading ? "" : '<span class="docs-search-snippet">' + snippet(entry.text, result.words) + "</span>");
            link.addEventListener("click", function (event) {
                if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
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

    // The passage of a section with the text the index has, the first after the section's heading.
    function passageAfter(heading, text) {
        var want = squeeze(text), after = false;
        var all = article.querySelectorAll(PASSAGES);
        for (var i = 0; i < all.length; i++) {
            var el = all[i];
            if (!after) {
                after = !!(heading.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING);
                if (!after) continue;
            }
            if (el.parentElement.closest(PASSAGES)) continue;
            if (squeeze(el.textContent) === want) return el;
        }
        return null;
    }

    function mark(el) {
        el.classList.add("docs-search-hit");
        setTimeout(function () { el.classList.remove("docs-search-hit"); }, MARK_MS);
    }

    // Go to a result and mark it for a moment, giving the address its section so the page can be
    // shared at that place. A result in another chapter opens that page, which marks it on load.
    function open(entry) {
        var heading = here(entry.section.id);
        if (!heading) {
            try { sessionStorage.setItem(HIT_KEY, JSON.stringify({ id: entry.section.id, text: entry.heading ? "" : entry.text })); } catch (e) { /* marked or not, the page opens */ }
            location.href = href(entry.section);
            return;
        }
        var target = entry.heading ? heading : passageAfter(heading, entry.text) || heading;
        settle(target, target === heading);
        mark(target);
        history.replaceState(null, "", "#" + encodeURIComponent(entry.section.id));
        if (sidebar && window.matchMedia("(max-width: 991.98px)").matches) {
            sidebar.classList.remove("is-open");
        }
    }

    // A result opened from another chapter: mark the passage it named.
    function markOpened() {
        var hit = null;
        try { hit = JSON.parse(sessionStorage.getItem(HIT_KEY) || "null"); sessionStorage.removeItem(HIT_KEY); } catch (e) { hit = null; }
        var heading = hit && here(hit.id);
        if (!heading || decodeURIComponent(location.hash.slice(1)) !== hit.id) return false;
        var target = hit.text ? passageAfter(heading, hit.text) || heading : heading;
        settle(target, target === heading);
        mark(target);
        return true;
    }

    function settleHash() {
        var id = decodeURIComponent(location.hash.slice(1));
        if (!id) return;
        var el = here(id);
        if (el) { settle(el, true); return; }
        // Not on this page: a heading of another chapter, as in a link to the one-page manual of before.
        load().then(function (sections) {
            for (var i = 0; i < sections.length; i++) {
                if (sections[i].id === id || sections[i].id.toLowerCase() === id.toLowerCase()) {
                    location.replace(base + sections[i].name + "/#" + encodeURIComponent(sections[i].id));
                    return;
                }
            }
        }, function () { /* the page stays as it is */ });
    }

    window.addEventListener("hashchange", settleHash);
    if (location.hash) {
        window.addEventListener("load", function () {
            if (!markOpened()) settleHash();
        });
    }

    function select(index) {
        var links = list.querySelectorAll(".docs-search-result");
        if (!links.length) return;
        active = (index + links.length) % links.length;
        links.forEach(function (link, i) { link.classList.toggle("is-active", i === active); });
        links[active].scrollIntoView({ block: "nearest" });
        input.setAttribute("aria-activedescendant", links[active].id);
    }

    input.addEventListener("focus", function () { load().catch(function () { /* said on search */ }); });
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
