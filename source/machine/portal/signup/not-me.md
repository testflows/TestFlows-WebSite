---
title: This wasn't me
description: Stop signup emails from TestFlows Machine to your address
fullwidth: true
noindex: true
permalink: machine/portal/signup/not-me/index.html
---

<section class="portal-page">
    <div class="container portal-page-inner">
        <header class="portal-page-header">
            <h1>This wasn't me</h1>
            <p>Someone entered your email address on our signup page. No account was created.</p>
        </header>
        <div class="portal-card">
            <div id="portal-not-me-status" class="portal-status" hidden></div>
            <div id="portal-not-me-stop">
                <p class="portal-hint">Stop signup emails to this address. We will not send it another, whoever asks.</p>
                <div class="portal-actions">
                    <button type="button" class="btn btn-primary" id="portal-not-me-submit">Stop signup emails</button>
                </div>
            </div>
            <div id="portal-not-me-done" hidden>
                <p class="portal-hint">Changed your mind? Allow signup emails to this address again, then sign up.</p>
                <div class="portal-actions">
                    <button type="button" class="btn btn-secondary" id="portal-not-me-allow">Allow signup emails</button>
                </div>
            </div>
        </div>
        <p class="portal-legal">
            Questions? Write to <a href="mailto:support@testflows.com">support@testflows.com</a>.
        </p>
    </div>
</section>
<script type="module" src="/js/portal/signup-not-me.js"></script>
