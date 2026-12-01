---
title: Contact
description: "Talk to the TestFlows team about Machine, the deterministic hypervisor, and the TestFlows Framework: plans, dedicated machines, partnerships and support."
date: 2019-11-23 10:41:21
fullwidth: true
---

<section class="contact-page">
    <div class="container contact-page-inner">
        <header class="contact-page-header">
            <h1>Talk to our team</h1>
            <p>Questions about Framework or Machine, support, or partnerships.</p>
            <div class="contact-visual-links">
                <a class="contact-visual-link" href="mailto:contact@testflows.com">
                    <span class="fas fa-envelope" aria-hidden="true"></span>
                    contact@testflows.com
                </a>
                <a class="contact-visual-link" href="https://github.com/testflows">
                    <span class="fab fa-github" aria-hidden="true"></span>
                    github.com/testflows
                </a>
            </div>
        </header>
        <aside class="contact-community">
            <p class="contact-community-title"><span class="fab fa-github" aria-hidden="true"></span> Machine on GitHub</p>
            <p>Report a bug or ask the community in the public <a href="https://github.com/testflows/Machine">testflows/Machine</a> repository.</p>
            <div class="contact-community-actions">
                <a class="section-cta cta-free" href="https://github.com/testflows/Machine/issues">Report an issue</a>
                <a class="section-cta section-cta-ghost" href="https://github.com/testflows/Machine/discussions">Join discussions</a>
            </div>
        </aside>
        <div class="contact-form-col">
            <form class="needs-validation contact-us" novalidate>
                <div class="form-fields">
                    <div class="contact-step contact-step-1">
                        <div class="contact-field">
                            <label for="email">Your email</label>
                            <input type="email" class="form-control" id="email" required autocomplete="email" placeholder="you@company.com">
                            <div class="invalid-feedback">Please enter a valid email</div>
                        </div>
                        <div class="contact-field">
                            <label for="subject">Topic</label>
                            <select class="form-control contact-topic" id="subject" required>
                                <option value="" selected disabled>What's on your mind?</option>
                                <optgroup label="Framework">
                                    <option value="General question">General question</option>
                                    <option value="Framework support">Framework support</option>
                                </optgroup>
                                <optgroup label="Machine">
                                    <option value="Machine product question">Product question</option>
                                    <option value="Machine feedback">Feedback</option>
                                </optgroup>
                                <optgroup label="Either">
                                    <option value="Partnership">Partnership</option>
                                    <option value="Licensing or pricing">Licensing or pricing</option>
                                    <option value="Something else">Something else</option>
                                </optgroup>
                            </select>
                            <div class="invalid-feedback">Please choose a topic</div>
                        </div>
                        <button class="btn contact-submit contact-continue" id="contact-continue" type="button">
                            Continue <i class="fas fa-arrow-right" aria-hidden="true"></i>
                        </button>
                    </div>
                    <div class="contact-step contact-step-2" id="contact-step-2" hidden>
                        <div class="contact-field">
                            <label for="company">Company</label>
                            <input type="text" class="form-control" id="company" autocomplete="organization" maxlength="100" disabled>
                            <div class="invalid-feedback">Please enter your company</div>
                        </div>
                        <div class="contact-field">
                            <label for="usecase">How can we help?</label>
                            <textarea class="form-control" id="usecase" rows="6" maxlength="4000" disabled placeholder="A few details about your project or question…"></textarea>
                            <div class="invalid-feedback">Please tell us briefly how we can help</div>
                        </div>
                        <div class="contact-field d-none" aria-hidden="true">
                            <label for="contact-trap">Leave this field empty</label>
                            <input type="text" class="form-control" id="contact-trap" tabindex="-1" autocomplete="off">
                        </div>
                        <p class="contact-privacy">By clicking Submit, you acknowledge that Katteli Inc. will process your personal information in accordance with our <a id="contact-privacy-link" href="/legal/privacy-policy/">privacy policy</a>.</p>
                        <p class="contact-error failed-submission d-none"><span role="error-message">Something went wrong while submitting.</span> Try again, or write us at <strong>contact@testflows.com</strong>.</p>
                        <button class="btn contact-submit" id="submit" type="submit" disabled>
                            <span role="submit">Submit <i class="fas fa-arrow-right" aria-hidden="true"></i></span>
                            <span role="processing" class="d-none"><span class="spinner-border text-light" style="width: 1.1em; height: 1.1em;" role="status"></span> Sending…</span>
                        </button>
                    </div>
                </div>
                <div class="contact-success successful-submission d-none">
                    <div class="contact-success-icon" aria-hidden="true"><span class="fas fa-check"></span></div>
                    <h3>Message sent</h3>
                    <p>Thanks — we received your note for <span role="contact-email"></span> and will be in touch shortly. You can also follow up at <strong>contact@testflows.com</strong>.</p>
                </div>
            </form>
        </div>
    </div>
</section>

<script type="module" src="/js/portal/contact.js"></script>
