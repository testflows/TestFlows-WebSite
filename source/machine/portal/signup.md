---
title: Sign up
description: "Create a free TestFlows Machine account and start deterministic simulation testing in 5 minutes, yourself or with your AI coding agent."
date: 2026-07-31 00:00:00
fullwidth: true
permalink: machine/portal/signup/index.html
---

<section class="portal-page">
    <div class="container portal-page-inner portal-page-inner--split">
        <header class="portal-page-header">
            <h1>Sign up</h1>
            <p>We'll email you an activation link.</p>
        </header>
        <div class="portal-split">
        <aside class="portal-split-aside">
        <p class="portal-banner portal-banner--warn" role="note"><strong>TestFlows Machine is in public beta.</strong> We're improving it quickly with feedback from users like you, shared on <a href="https://github.com/testflows/Machine">GitHub</a> or through our <a href="/contact.html?topic=Machine%20feedback">contact form</a>. Backward compatibility isn't guaranteed yet, and you may need to update the client and the SDK Core often.</p>
        </aside>
        <div class="portal-split-main">
        <div class="portal-card">
            <div id="portal-signup-status" class="portal-status" hidden></div>
            <form id="portal-signup-form" class="portal-form" novalidate>
                <div class="portal-field">
                    <label for="portal-signup-email">Your account email</label>
                    <input type="email" class="form-control" id="portal-signup-email" required autocomplete="email" placeholder="you@company.com" aria-describedby="portal-signup-email-hint">
                    <p class="portal-hint" id="portal-signup-email-hint">Use your work email or an address from an established email provider.</p>
                </div>
                <div class="portal-field portal-check">
                    <input type="checkbox" id="portal-signup-terms" required>
                    <label for="portal-signup-terms">I have read and accept the <a href="/machine/legal/terms-of-service/" target="_blank" rel="noopener">Terms of Service</a> and the <a href="/machine/legal/client-eula/" target="_blank" rel="noopener">Client EULA</a>, which licenses the Machine client and the SDK Core.</label>
                </div>
                <div class="portal-actions">
                    <button type="submit" class="btn btn-primary" id="portal-signup-submit">Send link</button>
                </div>
            </form>
            <div id="portal-signup-done" hidden>
                <p class="portal-hint">No email? You may already have an account.</p>
                <p class="portal-hint">If you once asked us for no signup emails, open the link in that email to allow them again, or write to <a href="mailto:support@testflows.com">support@testflows.com</a>.</p>
                <div class="portal-actions">
                    <a class="btn btn-primary" href="/machine/portal/login/">Sign in</a>
                </div>
            </div>
        </div>
        <p class="portal-foot">
            Next, <a href="/machine/download/">download the client</a>.
            <span id="portal-signup-foot">Already have an account? <a id="portal-signup-login-link" href="/machine/portal/login/">Sign in</a></span>
        </p>
        <p class="portal-legal">
            The <a href="/machine/legal/privacy-policy/">Privacy Policy</a>
            says how your data is handled.
        </p>
        </div>
        </div>
    </div>
</section>
<div class="portal-modal" id="portal-signup-modal" role="dialog" aria-modal="true" aria-labelledby="portal-signup-modal-title" hidden>
    <div class="portal-modal-backdrop"></div>
    <div class="portal-modal-card portal-signup-progress">
        <h2 id="portal-signup-modal-title">Sending your signup link</h2>
        <p class="portal-hint" id="portal-signup-modal-to"></p>
        <ol class="portal-steps" aria-live="polite">
            <li class="portal-step" data-step="check"><span class="portal-step-mark" aria-hidden="true"></span><span>Checking your browser</span></li>
            <li class="portal-step" data-step="work"><span class="portal-step-mark" aria-hidden="true"></span><span>Solving the anti-spam puzzle</span></li>
            <li class="portal-step" data-step="send"><span class="portal-step-mark" aria-hidden="true"></span><span>Sending the link</span></li>
        </ol>
        <div id="portal-signup-turnstile" class="portal-signup-turnstile" data-sitekey="0x4AAAAAAGdmIaVxjAKtCvee"></div>
        <p class="portal-hint" id="portal-signup-modal-note" hidden></p>
        <p class="portal-step-elapsed" id="portal-signup-modal-elapsed" aria-hidden="true"></p>
        <div class="portal-actions" id="portal-signup-modal-actions" hidden>
            <button type="button" class="btn btn-primary" id="portal-signup-modal-close">Close</button>
        </div>
    </div>
</div>
<script type="module" src="/js/portal/signup.js"></script>
