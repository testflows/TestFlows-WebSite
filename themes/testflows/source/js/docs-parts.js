// Lay out the docs page's parts ahead of the reader. Each part is skipped until it nears the
// screen (content-visibility in content.css), which makes a long page open fast. Left to the
// browser, a part is laid out only just before it shows, and a quick scroll in Firefox looked at
// blank space. So a part is laid out, and kept laid out, once it comes within AHEAD of the
// screen: a scroll lays out a few small parts at a time, well before they show. Laying out every
// part in the background after the page opened made Firefox stall while the reader scrolled.
(function () {
    var AHEAD = "300% 0px";
    var parts = document.querySelectorAll(".handbook-part");
    if (!parts.length || !("IntersectionObserver" in window)) return;

    var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-ready");
            observer.unobserve(entry.target);
        });
    }, { rootMargin: AHEAD });

    parts.forEach(function (part) { observer.observe(part); });
})();
