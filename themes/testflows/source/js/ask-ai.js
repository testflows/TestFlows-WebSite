// "Ask your AI", in the top bar: a prompt to give a coding agent, which reads the site in
// Markdown and answers questions from it. The prompt names agents.md, the site's guide for
// agents, and this page's own Markdown version, from its <link rel="alternate">, so the agent
// starts where the reader is. A docs page starts from its product's docs index.
(function () {
    var SITE = "https://testflows.com";
    var GUIDE = SITE + "/agents.md";
    var DOCS = { "/docs/machine/": SITE + "/docs/machine.md", "/docs/framework/": SITE + "/docs/framework.md" };

    var toggle = document.getElementById("ask-ai-toggle");
    var panel = document.getElementById("ask-ai-panel");
    var text = document.getElementById("ask-ai-text");
    var copy = document.getElementById("ask-ai-copy");
    if (!toggle || !panel || !text) return;

    function pageMarkdown() {
        var path = location.pathname;
        for (var prefix in DOCS) {
            if (path.indexOf(prefix) === 0) return DOCS[prefix];
        }
        var link = document.querySelector('link[rel="alternate"][type="text/markdown"]');
        return link ? link.href : null;
    }

    function prompt() {
        var page = pageMarkdown();
        var start = page && page !== GUIDE
            ? "Read " + GUIDE + ", the guide for AI agents to testflows.com, and this page in Markdown, " + page + ". "
            : "Read " + GUIDE + ", the guide for AI agents to testflows.com. ";
        return start + "Then answer my questions about TestFlows from the site, following the guide to other pages as you need them. Name the page each answer comes from, and say so when the site does not cover something.";
    }

    function setOpen(open) {
        if (open) text.textContent = prompt();
        panel.hidden = !open;
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
    }

    toggle.addEventListener("click", function (event) {
        event.stopPropagation();
        setOpen(panel.hidden);
    });
    panel.addEventListener("click", function (event) { event.stopPropagation(); });
    document.addEventListener("click", function () { if (!panel.hidden) setOpen(false); });
    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && !panel.hidden) { setOpen(false); toggle.focus(); }
    });

    if (copy && navigator.clipboard) {
        copy.addEventListener("click", function () {
            navigator.clipboard.writeText(text.textContent).then(function () {
                copy.classList.add("copied");
                setTimeout(function () { copy.classList.remove("copied"); }, 1600);
            });
        });
    }
})();
