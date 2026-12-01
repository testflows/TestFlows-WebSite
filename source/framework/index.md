---
title: Framework
seo_title: "Python Framework for Writing Test Programs"
description: "An open source Python library for writing test programs, not just tests: structured steps, parallel tests, combinatorial testing and behavior models."
layout: index
fullwidth: true
permalink: framework/index.html
---

<div class="container-fluid p-0">
<div class="banner landing">
<div class="container banner-inner">

<div class="banner-text">
<p class="landing-eyebrow">Written for humans. Loved by the <a href="/framework.md" title="Guide for AI agents">AI agents</a>.</p>
<h1>Not a <em>typical</em> framework.</h1>
<p class="landing-lead">A Python library for <strong>testing as code</strong>.<br>Write full test programs with dynamic control, structured steps and parallel execution.</p>
<div class="banner-actions">
<a class="btn banner-cta" href="https://pypi.org/project/testflows/">pip3 install testflows</a>
<a class="btn banner-cta banner-cta-ghost" href="/docs/framework/">Read handbook</a>
</div>
</div>

<div class="banner-visual">
<div class="banner-sphere-frame framework-hero-frame">
<svg class="framework-hero-states" viewBox="0 -25 1110 540" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
<defs>
<linearGradient id="fhs-fade" x1="0" y1="250" x2="0" y2="490" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.35" stop-color="#fff" stop-opacity="0.55"/><stop offset="1" stop-color="#fff"/></linearGradient>
<mask id="fhs-floor"><rect x="0" y="250" width="1110" height="300" fill="url(#fhs-fade)"/></mask>
<linearGradient id="fhs-fade-up" x1="0" y1="250" x2="0" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.35" stop-color="#fff" stop-opacity="0.55"/><stop offset="1" stop-color="#fff"/></linearGradient>
<mask id="fhs-ceiling"><rect x="0" y="-60" width="1110" height="310" fill="url(#fhs-fade-up)"/></mask>
</defs>
<line class="fhs-horizon" x1="0" y1="250" x2="1110" y2="250"/>
<path class="fhs-grid" mask="url(#fhs-ceiling)" d="M0 238H1110M0 220H1110M0 194H1110M0 158H1110M0 110H1110M0 48H1110M0 -30H1110M555 250L-2351.25 -60M555 250L-2157.5 -60M555 250L-1963.75 -60M555 250L-1770 -60M555 250L-1576.25 -60M555 250L-1382.5 -60M555 250L-1188.75 -60M555 250L-995 -60M555 250L-801.25 -60M555 250L-607.5 -60M555 250L-413.75 -60M555 250L-220 -60M555 250L-26.25 -60M555 250L167.5 -60M555 250L361.25 -60M555 250L555 -60M555 250L748.75 -60M555 250L942.5 -60M555 250L1136.25 -60M555 250L1330 -60M555 250L1523.75 -60M555 250L1717.5 -60M555 250L1911.25 -60M555 250L2105 -60M555 250L2298.75 -60M555 250L2492.5 -60M555 250L2686.25 -60M555 250L2880 -60M555 250L3073.75 -60M555 250L3267.5 -60M555 250L3461.25 -60"/>
<g class="fhs-state">
<circle cx="30" cy="220" r="1.3"/><circle cx="123.75" cy="220" r="1.3"/><circle cx="986.25" cy="220" r="1.3"/>
<circle cx="65" cy="194" r="1.6"/><circle cx="1080" cy="194" r="1.6"/><circle cx="1015" cy="158" r="2"/>
</g>
<g class="fhs-lit">
<circle cx="86.25" cy="220" r="1.6"/><circle cx="1042.5" cy="220" r="1.6"/><circle cx="1098.75" cy="220" r="1.6"/>
<circle cx="30" cy="194" r="2"/><circle cx="975" cy="194" r="2"/><circle cx="37.5" cy="158" r="2.4"/>
<circle cx="30" cy="110" r="2.8"/><circle cx="992.5" cy="110" r="2.8"/>
</g>
<path class="fhs-path" d="M1010 194L1045 194L1072.5 158L1080 110L1060 48L1081 -60"/>
<g class="fhs-visited">
<circle cx="1010" cy="194" r="2.2"/><circle cx="1045" cy="194" r="2.2"/><circle cx="1072.5" cy="158" r="2.6"/><circle cx="1080" cy="110" r="3"/><circle cx="1060" cy="48" r="3.4"/>
</g>
<path class="fhs-branch" d="M100 194L95 158L117.5 110L50 48"/>
<g class="fhs-branch-state">
<circle cx="100" cy="194" r="2"/><circle cx="95" cy="158" r="2.4"/><circle cx="117.5" cy="110" r="2.8"/><circle cx="50" cy="48" r="3.2"/>
</g>
<path class="fhs-grid" mask="url(#fhs-floor)" d="M0 262H1110M0 280H1110M0 306H1110M0 342H1110M0 390H1110M0 452H1110M0 530H1110M555 250L-2257.5 550M555 250L-2070 550M555 250L-1882.5 550M555 250L-1695 550M555 250L-1507.5 550M555 250L-1320 550M555 250L-1132.5 550M555 250L-945 550M555 250L-757.5 550M555 250L-570 550M555 250L-382.5 550M555 250L-195 550M555 250L-7.5 550M555 250L180 550M555 250L367.5 550M555 250L555 550M555 250L742.5 550M555 250L930 550M555 250L1117.5 550M555 250L1305 550M555 250L1492.5 550M555 250L1680 550M555 250L1867.5 550M555 250L2055 550M555 250L2242.5 550M555 250L2430 550M555 250L2617.5 550M555 250L2805 550M555 250L2992.5 550M555 250L3180 550M555 250L3367.5 550"/>
<g class="fhs-state">
<circle cx="30" cy="280" r="1.3"/><circle cx="986.25" cy="280" r="1.3"/><circle cx="1098.75" cy="280" r="1.3"/>
<circle cx="37.5" cy="342" r="2"/><circle cx="117.5" cy="390" r="2.3"/>
<circle cx="1010" cy="306" r="1.6"/><circle cx="1045" cy="306" r="1.6"/>
</g>
<g class="fhs-lit">
<circle cx="86.25" cy="280" r="1.6"/><circle cx="123.75" cy="280" r="1.6"/><circle cx="1042.5" cy="280" r="1.6"/>
<circle cx="30" cy="306" r="2"/><circle cx="65" cy="306" r="2"/><circle cx="1080" cy="306" r="2"/>
<circle cx="1072.5" cy="342" r="2.4"/><circle cx="1080" cy="390" r="2.8"/>
</g>
<path class="fhs-path" d="M140 306L100 306L95 342L30 390L50 452L15 550"/>
<g class="fhs-visited">
<circle cx="135" cy="306" r="2.2"/><circle cx="100" cy="306" r="2.2"/><circle cx="95" cy="342" r="2.6"/><circle cx="30" cy="390" r="3"/><circle cx="50" cy="452" r="3.4"/>
</g>
<path class="fhs-branch" d="M970 306L975 306L1015 342L992.5 390L1060 452"/>
<g class="fhs-branch-state">
<circle cx="975" cy="306" r="2"/><circle cx="1015" cy="342" r="2.4"/><circle cx="992.5" cy="390" r="2.8"/>
</g>
<circle class="fhs-fail-halo" cx="1060" cy="452" r="12"/>
<circle class="fhs-fail" cx="1060" cy="452" r="4"/>
</svg>
{% hello_world_window %}
</div>
</div>

<div class="banner-links">
<a href="https://pypi.org/project/testflows/" aria-label="PyPI"><span class="fab fa-python"></span></a>
<a href="https://www.linkedin.com/company/testflows-com-open-source-testing-framework/" aria-label="LinkedIn"><span class="fab fa-linkedin"></span></a>
<a href="https://x.com/TestFlowsOSTF" aria-label="X"><span class="fab fa-x-twitter"></span></a>
<a href="https://github.com/testflows" aria-label="GitHub"><span class="fab fa-github"></span></a>
</div>

</div>
</div>
</div>

<section class="index-why">
    <div class="container">
        <h2 class="index-block-title">Why TestFlows</h2>
        <p class="index-block-lead">One library for writing test programs. Not just collecting tests for a runner.</p>
        <div class="row index-why-grid">
            <div class="col-md-4 index-why-col">
                <div class="index-why-card">
                    <div class="index-why-card-title">
                        <span class="index-why-icon index-why-icon--document" aria-hidden="true"></span>
                        <h3>Test programs</h3>
                    </div>
                    <p>Control is yours. Branch, loop, and compose scenarios in Python. No plugin maze for basic dynamics. Your tests read like the program you meant to write.</p>
                </div>
            </div>
            <div class="col-md-4 index-why-col">
                <div class="index-why-card">
                    <div class="index-why-card-title">
                        <span class="index-why-icon index-why-icon--shoe" aria-hidden="true"></span>
                        <h3>Steps</h3>
                    </div>
                    <p>Break behavior into named steps with clear results. Readable runs, easier debugging, reusable building blocks. Failures point to the step that broke, not a wall of assert noise.</p>
                </div>
            </div>
            <div class="col-md-4 index-why-col">
                <div class="index-why-card">
                    <div class="index-why-card-title">
                        <span class="index-why-icon index-why-icon--puzzle" aria-hidden="true"></span>
                        <h3>Combinatorial</h3>
                    </div>
                    <p>Cover combinations systematically. Explore parameter space without hand-writing every case. Pairwise and beyond, driven from the same test program model.</p>
                </div>
            </div>
        </div>
        <div class="row index-why-grid index-why-grid-more">
            <div class="col-md-4 index-why-col">
                <div class="index-why-card">
                    <div class="index-why-card-title">
                        <span class="index-why-icon index-why-icon--gears" aria-hidden="true"></span>
                        <h3>Parallel &amp; Async</h3>
                    </div>
                    <p>Scale out across processes for throughput, or go concurrent with async and await. Same scenario style either way. Keep the test program model when the suite grows.</p>
                </div>
            </div>
            <div class="col-md-4 index-why-col">
                <div class="index-why-card">
                    <div class="index-why-card-title">
                        <span class="index-why-icon index-why-icon--checklist" aria-hidden="true"></span>
                        <h3>Requirements</h3>
                    </div>
                    <p>Treat requirements like code. Author them in Markdown, link them to tests, and produce coverage reports from the same workflow you already run.</p>
                </div>
            </div>
            <div class="col-md-4 index-why-col">
                <div class="index-why-card">
                    <div class="index-why-card-title">
                        <span class="index-why-icon index-why-icon--grid" aria-hidden="true"></span>
                        <h3>Covering Arrays</h3>
                    </div>
                    <p>Cut huge combination spaces down to pairwise or n-wise sets. Get strong coverage with far fewer cases than exhaustive enumeration.</p>
                </div>
            </div>
        </div>
        <div class="row index-why-grid index-why-grid-more">
            <div class="col-md-12 index-why-col">
                <div class="index-why-card index-why-card-more">
                    <h3>And More...</h3>
                    <p>Manual testing, documentation as code, professional reports, analytics, protocol modules, and the rest of the toolkit. Built for teams that outgrow checklist frameworks.</p>
                    <div class="index-why-card-cta">
                        <a class="section-cta" href="/docs/framework/">Read handbook</a>
                    </div>
                </div>
            </div>
        </div>
    </div>
</section>

<div class="index-start">
<div class="container">
<h2 class="index-block-title">Everything is code</h2>
<div class="index-block-lead"><p>No scaffolding. Just Python.</p></div>
<div class="row index-start-steps">
<div class="col-md-6 index-start-step">
<h3>Write</h3>
<div class="index-start-step-story"><p>A test is just a Python program. Open a file and define a scenario. No special runner config, no scaffolding.</p></div>
<div class="index-start-step-file"><p>test.py</p></div>

{% codeblock lang:python line_number:true highlight:true %}
from testflows.core import Scenario

with Scenario("Hello TestFlows"):
    pass
{% endcodeblock %}
</div>
<div class="col-md-6 index-start-step">
<h3>Run</h3>
<div class="index-start-step-story"><p>Execute it like any other script. You get a clear pass, a scenario count, and a time. Then keep building.</p></div>
<div class="index-start-step-file"><p>terminal</p></div>

{% codeblock lang:shell line_number:false highlight:true %}
$ python3 ./test.py
✔ [ OK ] /Hello TestFlows

1 scenario (1 ok)
Total time 2ms
{% endcodeblock %}
</div>
</div>
</div>
</div>

<section class="index-steps">
<div class="container">
<h2 class="index-block-title">Using test steps</h2>
<p class="index-block-lead">Break the procedure into steps. Each step is a named result - easier to read, debug, and reuse.</p>
<div class="index-start-step index-steps-window">
<div class="index-panel-chrome">
<div class="index-start-step-file"><p>test.py</p></div>

{% codeblock lang:python line_number:true highlight:true %}
from testflows.core import *

@TestScenario
def my_scenario(self):
    with Given("I setup something"):
        pass

    with When("I do something"):
        pass

    with Then("I expect something"):
        pass
{% endcodeblock %}
<div class="index-start-step-file index-steps-divider"><p>terminal</p></div>
<div class="index-steps-result" aria-hidden="true">
<pre class="index-steps-result-pre"><span class="index-steps-line index-steps-line--cmd" style="--i:0"><span class="index-term-dollar">$</span> python3 ./test.py</span><span class="index-steps-line" style="--i:1">Nov 12,2021 10:56:17   ⟥  Scenario my scenario</span><span class="index-steps-line" style="--i:2">Nov 12,2021 10:56:17     ⟥  Given I setup something, flags:MANDATORY</span><span class="index-steps-line index-steps-line--ok" style="--i:3">               305us     ⟥⟤ OK I setup something, /my scenario/I setup something</span><span class="index-steps-line" style="--i:4">Nov 12,2021 10:56:17     ⟥  When I do something</span><span class="index-steps-line index-steps-line--ok" style="--i:5">               165us     ⟥⟤ OK I do something, /my scenario/I do something</span><span class="index-steps-line" style="--i:6">Nov 12,2021 10:56:17     ⟥  Then I expect something</span><span class="index-steps-line index-steps-line--ok" style="--i:7">               225us     ⟥⟤ OK I expect something, /my scenario/I expect something</span><span class="index-steps-line index-steps-line--ok" style="--i:8">                 7ms   ⟥⟤ OK my scenario, /my scenario</span></pre>
</div>
</div>
<p class="visually-hidden">Example output: Scenario my scenario with Given, When, and Then steps each reporting OK.</p>
<div class="index-start-step-story index-steps-caption"><p>Test output shows each step executing and its result.</p></div>
</div>
<div class="row index-steps-points">
<div class="col-12 col-md-4 index-steps-point">
<h3>Structure</h3>
<p>Improves how the procedure is written</p>
</div>
<div class="col-12 col-md-4 index-steps-point">
<h3>Debug</h3>
<p>Failures show which step broke</p>
</div>
<div class="col-12 col-md-4 index-steps-point">
<h3>Document</h3>
<p>Step names become the specification</p>
</div>
</div>
<div class="index-steps-cta">
<a class="section-cta" href="/docs/framework/#using-test-steps">How to use test steps</a>
<a class="section-cta section-cta-ghost" href="/blog/how-to-break-your-tests-into-steps/"><span class="fas fa-file-lines" aria-hidden="true"></span> Making your tests better</a>
</div>
</div>
</section>

<section class="home-section repo" id="github">
<div class="container">
<div class="repo-panel repo-panel-stacked">
<div class="repo-intro">
<h2 class="home-section-title home-section-title-left">Check our public repositories.</h2>
<p class="home-section-lead home-section-lead-left">The Framework is open source on GitHub: the <a href="https://github.com/testflows/TestFlows">TestFlows</a> package and the modules it is built from, each its own repository, and the examples. Install it with pip, clone an example, and report issues or request features in the module they concern.</p>
<div class="repo-actions">
<a class="section-cta" href="https://pypi.org/project/testflows/"><span class="fab fa-python" aria-hidden="true"></span> pip3 install testflows</a>
<div class="repo-textlinks">
<a class="repo-textlink" href="https://github.com/testflows">All repositories</a>
<a class="repo-textlink" href="https://github.com/testflows/TestFlows-Core/issues/new">Report an issue</a>
<a class="repo-textlink" href="https://github.com/testflows/TestFlows-Core/issues/new?labels=enhancement">Request a feature</a>
</div>
</div>
</div>
<div class="repo-links repo-links-grid">
<a class="repo-link repo-link-wide" href="https://github.com/testflows/Examples">
<span class="repo-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="6" rx="7" ry="2.5"/><path d="M5 6v12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V6"/><path d="M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5"/></svg></span>
<span class="repo-text"><span class="repo-name">Examples</span><span class="repo-desc">The Super Mario behavior model and its tests, from the blog series</span></span>
<span class="repo-arrow" aria-hidden="true">&rarr;</span>
</a>
<a class="repo-link" href="https://github.com/testflows/TestFlows">
<span class="repo-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 4 7v10l8 4 8-4V7l-8-4z"/><path d="m4 7 8 4 8-4"/><path d="M12 11v10"/><path d="m8 5 8 4"/></svg></span>
<span class="repo-text"><span class="repo-name">TestFlows</span><span class="repo-desc">The package you install: pip3 install testflows</span></span>
<span class="repo-license" title="Licensed under the Apache License 2.0">Apache 2.0</span>
<span class="repo-arrow" aria-hidden="true">&rarr;</span>
</a>
<a class="repo-link" href="https://github.com/testflows/TestFlows-Core">
<span class="repo-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 4 7v10l8 4 8-4V7l-8-4z"/><path d="m4 7 8 4 8-4"/><path d="M12 11v10"/><path d="m8 5 8 4"/></svg></span>
<span class="repo-text"><span class="repo-name">Core</span><span class="repo-desc">Tests, steps, results and combinatorial testing</span></span>
<span class="repo-license" title="Licensed under the Apache License 2.0">Apache 2.0</span>
<span class="repo-arrow" aria-hidden="true">&rarr;</span>
</a>
<a class="repo-link" href="https://github.com/testflows/TestFlows-Asserts">
<span class="repo-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 4 7v10l8 4 8-4V7l-8-4z"/><path d="m4 7 8 4 8-4"/><path d="M12 11v10"/><path d="m8 5 8 4"/></svg></span>
<span class="repo-text"><span class="repo-name">Asserts</span><span class="repo-desc">Assertions with descriptive error messages</span></span>
<span class="repo-license" title="Licensed under the Apache License 2.0">Apache 2.0</span>
<span class="repo-arrow" aria-hidden="true">&rarr;</span>
</a>
<a class="repo-link" href="https://github.com/testflows/TestFlows-Snapshots">
<span class="repo-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 4 7v10l8 4 8-4V7l-8-4z"/><path d="m4 7 8 4 8-4"/><path d="M12 11v10"/><path d="m8 5 8 4"/></svg></span>
<span class="repo-text"><span class="repo-name">Snapshots</span><span class="repo-desc">Record output and compare it on the next run</span></span>
<span class="repo-license" title="Licensed under the Apache License 2.0">Apache 2.0</span>
<span class="repo-arrow" aria-hidden="true">&rarr;</span>
</a>
<a class="repo-link" href="https://github.com/testflows/TestFlows-Texts">
<span class="repo-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 4 7v10l8 4 8-4V7l-8-4z"/><path d="m4 7 8 4 8-4"/><path d="M12 11v10"/><path d="m8 5 8 4"/></svg></span>
<span class="repo-text"><span class="repo-name">Texts</span><span class="repo-desc">Auto verified documentation written in Markdown</span></span>
<span class="repo-license" title="Licensed under the Apache License 2.0">Apache 2.0</span>
<span class="repo-arrow" aria-hidden="true">&rarr;</span>
</a>
<a class="repo-link" href="https://github.com/testflows/TestFlows-Stash">
<span class="repo-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 4 7v10l8 4 8-4V7l-8-4z"/><path d="m4 7 8 4 8-4"/><path d="M12 11v10"/><path d="m8 5 8 4"/></svg></span>
<span class="repo-text"><span class="repo-name">Stash</span><span class="repo-desc">Keep values and files from one run for the next</span></span>
<span class="repo-license" title="Licensed under the Apache License 2.0">Apache 2.0</span>
<span class="repo-arrow" aria-hidden="true">&rarr;</span>
</a>
</div>
</div>
</div>
</section>

<section class="home-section repo" id="github-runners">
<div class="container">
<div class="repo-panel">
<div class="repo-intro">
<p class="post-eyebrow">Open source project</p>
<h2 class="home-section-title home-section-title-left">GitHub Actions runners on Hetzner Cloud.</h2>
<p class="home-section-lead home-section-lead-left"><a href="https://github.com/testflows/TestFlows-GitHub-Hetzner-Runners">TestFlows GitHub Hetzner Runners</a> autoscales self-hosted runners for your GitHub Actions jobs. When a job is queued, it starts a Hetzner Cloud server for it, and deletes the server when the job is done. No webhooks, no AWS Lambda and no GitHub App to set up. Licensed under the Apache License 2.0.</p>
<div class="repo-actions">
<a class="section-cta" href="https://github.com/testflows/TestFlows-GitHub-Hetzner-Runners"><span class="fab fa-github" aria-hidden="true"></span> TestFlows-GitHub-Hetzner-Runners</a>
<div class="repo-textlinks">
<a class="repo-textlink" href="https://github.com/testflows/TestFlows-GitHub-Hetzner-Runners/wiki">Documentation</a>
<a class="repo-textlink" href="https://pypi.org/project/testflows.github.hetzner.runners/">PyPI</a>
<a class="repo-textlink" href="https://github.com/testflows/TestFlows-GitHub-Hetzner-Runners/issues/new">Report an issue</a>
<a class="repo-textlink" href="https://github.com/testflows/TestFlows-GitHub-Hetzner-Runners/issues/new?labels=enhancement">Request a feature</a>
</div>
</div>
<div class="repo-reads">
<p class="repo-reads-title">Read how Altinity uses it for ClickHouse&reg;</p>
<ul>
<li><a href="https://altinity.com/blog/ci-cd-bills-using-hetzner-cloud-github-runners-for-clickhouse-builds">Slash CI/CD Bills, Part 1: Using Hetzner Cloud GitHub Runners for ClickHouse Builds</a></li>
<li><a href="https://altinity.com/blog/slash-ci-cd-bills-part-2-using-hetzner-cloud-github-runners-for-your-repository">Slash CI/CD Bills, Part 2: Using Hetzner Cloud GitHub Runners for Your Repository</a></li>
</ul>
</div>
</div>
<div class="repo-links">
<div class="repo-link repo-feature">
<span class="repo-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="6" rx="1.5"/><rect x="4" y="14" width="16" height="6" rx="1.5"/><path d="M7.5 7h.01M7.5 17h.01"/></svg></span>
<span class="repo-text"><span class="repo-name">Real servers with root access</span><span class="repo-desc">Each job gets its own Hetzner Cloud server, of any server type, image and location</span></span>
</div>
<div class="repo-link repo-feature">
<span class="repo-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h15a3 3 0 0 0 3-3"/><path d="M3 12c0 4 3.5 7 8 7 5 0 8-3 9-7"/><rect x="5" y="8" width="3" height="3"/><rect x="8.5" y="8" width="3" height="3"/><rect x="12" y="8" width="3" height="3"/><rect x="8.5" y="4.5" width="3" height="3"/></svg></span>
<span class="repo-text"><span class="repo-name">Docker that just works</span><span class="repo-desc">Runners with Docker installed, and no tricks to run it</span></span>
</div>
<div class="repo-link repo-feature">
<span class="repo-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="7" width="10" height="10" rx="1.5"/><path d="M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4"/></svg></span>
<span class="repo-text"><span class="repo-name">x64 and arm64</span><span class="repo-desc">Both architectures, IPv6-only runners, and fallback server types and locations</span></span>
</div>
<div class="repo-link repo-feature">
<span class="repo-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18"/><path d="M16.5 7.5C16 6 14.3 5 12 5c-2.8 0-4.5 1.4-4.5 3.3 0 4.4 9 2.6 9 7 0 1.9-1.8 3.2-4.5 3.2-2.4 0-4.2-1-4.8-2.7"/></svg></span>
<span class="repo-text"><span class="repo-name">Up to 33&times; cheaper</span><span class="repo-desc">Than GitHub-hosted runners, with servers recycled to cut costs further</span></span>
</div>
</div>
</div>
</div>
</section>

<section class="home-section usedby" id="used-by">
<div class="container">
<h2 class="home-section-title">Testing real software.</h2>
<p class="home-section-lead">These open source projects test with TestFlows. Their test programs are on GitHub: read them to see how a large suite is written, from the regression tests for ClickHouse&reg; to its Kubernetes operator, Grafana plugin and backup tool.</p>
<div class="usedby-grid">
<a class="usedby-item" href="https://github.com/Altinity/clickhouse-regression">
<span class="usedby-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M7 8.5h6M7 12h10M7 15.5h4"/><path d="m14.5 16 1.5 1.5 3-3"/></svg></span>
<span class="usedby-name">Regression tests for ClickHouse&reg;</span>
<span class="usedby-desc">Altinity's suite for ClickHouse: SQL functions, data types, storage, security, Kafka and Iceberg</span>
<span class="usedby-more">See the tests &#8599;</span>
</a>
<a class="usedby-item" href="https://github.com/Altinity/clickhouse-backup/tree/master/test/testflows">
<span class="usedby-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="12" cy="5.5" rx="7" ry="2.5"/><path d="M5 5.5v13c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-13"/><path d="M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5"/><path d="m10 17.5 2 1.5 2-1.5"/></svg></span>
<span class="usedby-name">Backup for ClickHouse&reg;</span>
<span class="usedby-desc">Altinity's tool that backs up ClickHouse to object storage and restores it</span>
<span class="usedby-more">See the tests &#8599;</span>
</a>
<a class="usedby-item" href="https://github.com/Altinity/clickhouse-operator/tree/master/tests">
<span class="usedby-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.5 4 6.5v11l8 4 8-4v-11l-8-4z"/><path d="m4 6.5 8 4 8-4"/><path d="M12 10.5v11"/><circle cx="12" cy="10.5" r="1.6"/></svg></span>
<span class="usedby-name">Kubernetes Operator for ClickHouse&reg;</span>
<span class="usedby-desc">End-to-end tests of Altinity's operator that runs ClickHouse clusters on Kubernetes</span>
<span class="usedby-more">See the tests &#8599;</span>
</a>
<a class="usedby-item" href="https://github.com/Altinity/clickhouse-grafana/tree/master/tests/testflows">
<span class="usedby-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="14" rx="2"/><path d="m6.5 14 3.5-4 3 2.5 4.5-5"/><path d="M8 21h8M12 18v3"/></svg></span>
<span class="usedby-name">Grafana plugin for ClickHouse&reg;</span>
<span class="usedby-desc">Altinity's Grafana data source plugin for querying ClickHouse</span>
<span class="usedby-more">See the tests &#8599;</span>
</a>
</div>
</div>
</section>

<section class="index-journal">
    <div class="container">
        <div class="index-journal-heading">
            <h2 class="index-block-title">Always learning</h2>
            <p class="index-block-lead">From the TestFlows blog.</p>
        </div>
        <div class="index-journal-layout">
            <div class="index-journal-main">
                {% index_latest_post tag:behavior-models,combinatorial-testing,test-design,formal-methods %}
                {% index_recent_posts 3 tag:behavior-models,combinatorial-testing,test-design,formal-methods %}
            </div>
            <aside class="index-journal-side">
                <h3 class="index-journal-side-title">More posts</h3>
                {% index_post_titles 6 4 tag:behavior-models,combinatorial-testing,test-design,formal-methods %}
                <h3 class="index-journal-side-title">Topics</h3>
                {% index_topics tag:behavior-models,combinatorial-testing,test-design,formal-methods %}
                <a class="section-cta" href="/blog/">Read all posts</a>
            </aside>
        </div>
    </div>
</section>

<section class="close-try">
    <div class="container">
        <div class="close-logo" aria-hidden="true">
            <pre class="close-mark" data-src="/img/logo-mark-bold-black.svg" data-cols="44" data-rows="24" data-frame></pre>
            <pre class="close-mark close-word" data-src="/img/logo-simple-modern.png" data-crop="0,44,740,80" data-cols="154" data-rows="9"></pre>
        </div>
        <h2>Start testing <em>today</em>.</h2>
        <p class="close-sub">Test programs in Python, not just tests. Open source under Apache 2.0.</p>
        <div class="close-cmd">
            <span class="close-cmd-prompt" aria-hidden="true">$</span><code>pip3 install testflows</code>
            <button class="close-cmd-copy" type="button" aria-label="Copy the install command"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/><path class="close-cmd-check" d="m10.5 14 2 2 4-4"/></svg></button>
        </div>
    </div>
</section>
<script src="/js/mark-text.js" defer></script>
