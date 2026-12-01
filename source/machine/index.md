---
title: Machine
seo_title: "Deterministic Hypervisor and Simulation Testing"
description: A deterministic simulation testing environment for developers and AI coding agents. Record, replay, branch and inject faults into your programs. Start free.
date: 2026-08-03 00:00:00
layout: index
fullwidth: true
permalink: machine/index.html
keywords: deterministic hypervisor, deterministic simulation testing, DST, AI coding agents, fault injection, data races, fuzzing, retroactive logging, time travel debugging, time compression, record and replay, deterministic replay
---

<div class="container-fluid p-0">
<div class="banner machine-banner landing">
<div class="container banner-inner">

<div class="banner-text machine-banner-text">
    <p class="landing-eyebrow">Free to start. Ready in 5 minutes.</p>
    <h1><em>Deterministic hypervisor</em> and <em>simulation testing</em> for developers and AI coding agents.</h1>
    <p class="landing-lead">Test and explore your programs in a deterministic machine.<br>Record, replay, branch and inject faults.</p>
    <div class="banner-actions">
        <a class="btn banner-cta" href="/machine/portal/signup/">Start for free</a>
        <a class="btn banner-cta banner-cta-ghost" href="/machine/pricing/">Pricing</a>
        <a class="btn banner-cta banner-cta-ghost" href="/docs/machine/">Read the docs</a>
    </div>
</div>

<div class="banner-visual machine-banner-visual">
<div class="banner-sphere-frame machine-hero-frame">
<img class="banner-sphere machine-hero-image" src="/images/machine-hero.jpg" alt="Sunlit tree and open field" width="1400" height="698">
<div class="machine-hero-term static-terminal" id="machine-hero-term" aria-label="Machine console" data-boot-log="RGVjb21wcmVzc2luZyBMaW51eC4uLiBQYXJzaW5nIEVMRi4uLiBObyByZWxvY2F0aW9uIG5lZWRlZC4uLiBkb25lLgpCb290aW5nIHRoZSBrZXJuZWwuCkxpbnV4IHZlcnNpb24gdGVzdGZsb3dzLW9zLXYxLjAgIzEgU01QIFBSRUVNUFRfRFlOQU1JQyAoVGVzdEZsb3dzIE9TIHYxLjApCkNvbW1hbmQgbGluZTogY29uc29sZT10dHlTMCByb290PS9kZXYvdmRhIHJ3IHJlY2xhaW1fcm5nX3NlZWQ9MApOWCAoRXhlY3V0ZSBEaXNhYmxlKSBwcm90ZWN0aW9uOiBhY3RpdmUKdHNjOiBEZXRlY3RlZCAxMDAwLjAwMCBNSHogcHJvY2Vzc29yClVzaW5nIEdCIHBhZ2VzIGZvciBkaXJlY3QgbWFwcGluZwpab25lIHJhbmdlczoKICBETUEgICAgICBbbWVtIDB4MDAwMDAwMDAwMDAwMTAwMC0weDAwMDAwMDAwMDBmZmZmZmZdCiAgRE1BMzIgICAgW21lbSAweDAwMDAwMDAwMDEwMDAwMDAtMHgwMDAwMDAwMDBmZmZmZmZmXQogIE5vcm1hbCAgIGVtcHR5Cm1lbSBhdXRvLWluaXQ6IHN0YWNrOmFsbCh6ZXJvKSwgaGVhcCBhbGxvYzpvZmYsIGhlYXAgZnJlZTpvZmYKZGV0ZXJtaW5pc3RpY19yZWNsYWltOiBzZWVkPTAsIDEgY3B1cyBpbml0aWFsaXplZApQb2tpbmcgS0FTTFIgdXNpbmcgUkRUU0MuLi4KRHluYW1pYyBQcmVlbXB0OiBub25lCnJjdTogUHJlZW1wdGlibGUgaGllcmFyY2hpY2FsIFJDVSBpbXBsZW1lbnRhdGlvbi4KQ29uc29sZTogY29sb3VyIENHQSA4MHgyNQpwcmludGs6IGxlZ2FjeSBjb25zb2xlIFt0dHlTMF0gZW5hYmxlZAp4ODYvY3B1OiBVc2VyIE1vZGUgSW5zdHJ1Y3Rpb24gUHJldmVudGlvbiAoVU1JUCkgYWN0aXZhdGVkCng4Ni9mcHU6IFN1cHBvcnRpbmcgWFNBVkUgZmVhdHVyZSAweDAwMTogJ3g4NyBmbG9hdGluZyBwb2ludCByZWdpc3RlcnMnCng4Ni9mcHU6IFN1cHBvcnRpbmcgWFNBVkUgZmVhdHVyZSAweDAwMjogJ1NTRSByZWdpc3RlcnMnCng4Ni9mcHU6IFN1cHBvcnRpbmcgWFNBVkUgZmVhdHVyZSAweDAwNDogJ0FWWCByZWdpc3RlcnMnCng4Ni9mcHU6IEVuYWJsZWQgeHN0YXRlIGZlYXR1cmVzIDB4NywgY29udGV4dCBzaXplIGlzIDgzMiBieXRlcywgdXNpbmcgJ2NvbXBhY3RlZCcgZm9ybWF0LgpzbXBib290OiBDUFUwOiBUZXN0Rmxvd3MgTWFjaGluZSB2MQpQZXJmb3JtYW5jZSBFdmVudHM6IFRlc3RGbG93cyBQTVUgZHJpdmVyLgpzbXA6IEJyaW5naW5nIHVwIHNlY29uZGFyeSBDUFVzIC4uLgpzbXA6IEJyb3VnaHQgdXAgMSBub2RlLCAxIENQVQpkZXZ0bXBmczogaW5pdGlhbGl6ZWQKY2xvY2tzb3VyY2U6IGppZmZpZXM6IG1hc2s6IDB4ZmZmZmZmZmYgbWF4X2lkbGVfbnM6IDc2NDUwNDE3ODUxMDAwMDAgbnMKTkVUOiBSZWdpc3RlcmVkIFBGX05FVExJTksvUEZfUk9VVEUgcHJvdG9jb2wgZmFtaWx5CmNwdWlkbGU6IHVzaW5nIGdvdmVybm9yIGxhZGRlcgpQQ0k6IFByb2JpbmcgUENJIGhhcmR3YXJlCk5FVDogUmVnaXN0ZXJlZCBQRl9JTkVUIHByb3RvY29sIGZhbWlseQpUQ1A6IEhhc2ggdGFibGVzIGNvbmZpZ3VyZWQgKGVzdGFibGlzaGVkIDIwNDggYmluZCAyMDQ4KQpORVQ6IFJlZ2lzdGVyZWQgUEZfVU5JWC9QRl9MT0NBTCBwcm90b2NvbCBmYW1pbHkKaW8gc2NoZWR1bGVyIG1xLWRlYWRsaW5lIHJlZ2lzdGVyZWQKaW8gc2NoZWR1bGVyIGt5YmVyIHJlZ2lzdGVyZWQKU2VyaWFsOiA4MjUwLzE2NTUwIGRyaXZlciwgNCBwb3J0cywgSVJRIHNoYXJpbmcgZGlzYWJsZWQKc2VyaWFsODI1MDogdHR5UzAgYXQgSS9PIDB4M2Y4IChpcnEgPSA0LCBiYXNlX2JhdWQgPSAxMTUyMDApIGlzIGEgMTY1NTBBCnZpcnRpb19ibGsgdmlydGlvMDogW3ZkYV0gMTMxMDcyIDUxMi1ieXRlIGxvZ2ljYWwgYmxvY2tzICg2Ny4xIE1CLzY0LjAgTWlCKQppbnB1dDogQVQgUmF3IFNldCAyIGtleWJvYXJkIGFzIC9kZXZpY2VzL3BsYXRmb3JtL2k4MDQyL3NlcmlvMC9pbnB1dC9pbnB1dDAKTkVUOiBSZWdpc3RlcmVkIFBGX0lORVQ2IHByb3RvY29sIGZhbWlseQpjbG9ja3NvdXJjZTogU3dpdGNoZWQgdG8gY2xvY2tzb3VyY2UgdHNjCkVYVDQtZnMgKHZkYSk6IG1vdW50ZWQgZmlsZXN5c3RlbSByL3cuIFF1b3RhIG1vZGU6IGRpc2FibGVkLgpWRlM6IE1vdW50ZWQgcm9vdCAoZXh0MiBmaWxlc3lzdGVtKSBvbiBkZXZpY2UgMjU0OjAuCmRldnRtcGZzOiBtb3VudGVkCkZyZWVpbmcgdW51c2VkIGtlcm5lbCBpbWFnZSAoaW5pdG1lbSkgbWVtb3J5OiAxMDcySwpXcml0ZSBwcm90ZWN0aW5nIHRoZSBrZXJuZWwgcmVhZC1vbmx5IGRhdGE6IDEyMjg4awpSdW4gL3NiaW4vaW5pdCBhcyBpbml0IHByb2Nlc3MKCiAgLS0tLSBvIG8gbyAtLS0tCiB8ICAgbyAgICAgICBvICAgfAogfCAxIG8gMTAwMTAgbyAwIHwKIHwgICBvICAgICAgIG8gICB8ICDwn5u4IFRlc3RGbG93cyBNYWNoaW5lIHYxLjAKICAtLS0gIG8gbyBveHggLS0KIC8gICAgICAgICAgIHh4ICAgXAovICBeXl4gICAgICAgIHh4ICAgXAogLS0tLS0tLS0tLS0tLS0tLS0tCgpTdGFydCBleHBsb3JpbmcuLi4K">
<div class="index-start-step-file"><p>ttyS0</p></div>
<div class="machine-hero-term-body">
<pre class="machine-hero-term-pre"></pre>
</div>
</div>
</div>
</div>

<p class="machine-banner-close">Simulate, fuzz and explore your software yourself or with AI coding agents.</p>

</div>
</div>
</div>

<section class="home-section home-problem">
<div class="container home-split">
<div class="home-split-text">
<h2 class="home-section-title home-section-title-left">Stop hoping the bug happens again.</h2>
<p class="home-section-lead home-section-lead-left">Race conditions, timing issues, and network failures show up once in a while, and almost never when you are looking for them. Machine runs your real, unmodified Linux x86_64 software, from a single binary to a Docker Compose project, in a machine that controls time, interrupts, random numbers and the thread schedule. Every run can be replayed exactly and branched from any point.</p>
<p class="home-section-lead home-section-lead-left">So instead of running a test thousands of times, you name the race and make it happen.</p>
<a class="home-step-more" href="/blog/introducing-testflows-machine-self-service-deterministic-simulation-testing-environment/#what-this-looks-like">See a missed wakeup forced and fixed <span aria-hidden="true">&rarr;</span></a>
</div>
<figure class="home-figure">
<svg viewBox="0 0 760 560" role="img" aria-labelledby="mw-title mw-desc" class="home-figure-svg">
<title id="mw-title">The missed wakeup in missed-wakeup.c</title>
<desc id="mw-desc">The waiter checks done under the lock, sees 0, and drops the lock at line 75. While Machine holds it before line 76, the signaler takes the lock, sets done to 1, signals and unlocks. The signal wakes nobody. The waiter then retakes the lock, waits at line 86, and times out after 50 ms with done already 1.</desc>
<style>
.mw-box{fill:var(--tf-card-bg);stroke:currentColor;stroke-opacity:.35;stroke-width:1.2}
.mw-life{stroke:currentColor;stroke-opacity:.35;stroke-width:1.5}
.mw-arrow{stroke:currentColor;stroke-width:1.6;fill:none}
.mw-head{fill:currentColor}
.mw-t{fill:currentColor;font-size:14px}
.mw-h{fill:currentColor;font-size:16px;font-weight:700}
.mw-n{fill:currentColor;fill-opacity:.6;font-size:12px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace}
.mw-win{fill:var(--tf-cta);fill-opacity:.12;stroke:var(--tf-cta);stroke-width:1.5;stroke-dasharray:6 4}
.mw-wt{fill:var(--tf-cta);font-size:13px;font-weight:700}
.mw-bad{stroke:#e0533d;stroke-width:1.6;fill:none;stroke-dasharray:5 4}
.mw-badt{fill:#e0533d;font-size:14px;font-weight:700}
.mw-res{fill:#e0533d;fill-opacity:.1;stroke:#e0533d;stroke-width:1.5}
</style>
<defs><marker id="mw-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="mw-head"/></marker></defs>
<rect class="mw-box" x="60" y="16" width="160" height="44" rx="8"/><text class="mw-h" x="140" y="44" text-anchor="middle">Waiter</text>
<rect class="mw-box" x="260" y="16" width="240" height="44" rx="8"/><text class="mw-h" x="380" y="44" text-anchor="middle">Shared state (mutex, done)</text>
<rect class="mw-box" x="540" y="16" width="160" height="44" rx="8"/><text class="mw-h" x="620" y="44" text-anchor="middle">Signaler</text>
<line class="mw-life" x1="140" y1="60" x2="140" y2="182"/><line class="mw-life" x1="140" y1="360" x2="140" y2="490"/><line class="mw-life" x1="380" y1="60" x2="380" y2="490"/><line class="mw-life" x1="620" y1="60" x2="620" y2="490"/>
<line class="mw-arrow" x1="140" y1="95" x2="372" y2="95" marker-end="url(#mw-ah)"/><text class="mw-t" x="258" y="87" text-anchor="middle">lock</text><text class="mw-n" x="40" y="99">67</text>
<line class="mw-arrow" x1="380" y1="130" x2="148" y2="130" marker-end="url(#mw-ah)"/><text class="mw-t" x="258" y="122" text-anchor="middle">sees done == 0</text><text class="mw-n" x="40" y="134">69</text>
<line class="mw-arrow" x1="140" y1="165" x2="372" y2="165" marker-end="url(#mw-ah)"/><text class="mw-t" x="258" y="157" text-anchor="middle">unlock</text><text class="mw-n" x="40" y="169">75</text>
<rect class="mw-win" x="56" y="182" width="168" height="178" rx="6"/>
<text class="mw-wt" x="140" y="262" text-anchor="middle">Machine holds waiter</text>
<text class="mw-wt" x="140" y="280" text-anchor="middle">after unlock,</text>
<text class="mw-wt" x="140" y="298" text-anchor="middle">before relock</text>
<line class="mw-arrow" x1="620" y1="205" x2="388" y2="205" marker-end="url(#mw-ah)"/><text class="mw-t" x="502" y="197" text-anchor="middle">lock</text><text class="mw-n" x="700" y="209">106</text>
<line class="mw-arrow" x1="620" y1="240" x2="388" y2="240" marker-end="url(#mw-ah)"/><text class="mw-t" x="502" y="232" text-anchor="middle">done = 1</text><text class="mw-n" x="700" y="244">107</text>
<line class="mw-bad" x1="620" y1="285" x2="240" y2="285"/><text class="mw-badt" x="420" y="277" text-anchor="middle">signal wakes nobody</text><text class="mw-badt" x="232" y="290" text-anchor="middle">✕</text><text class="mw-n" x="700" y="289">108</text>
<line class="mw-arrow" x1="620" y1="330" x2="388" y2="330" marker-end="url(#mw-ah)"/><text class="mw-t" x="502" y="322" text-anchor="middle">unlock</text><text class="mw-n" x="700" y="334">109</text>
<line class="mw-arrow" x1="140" y1="385" x2="372" y2="385" marker-end="url(#mw-ah)"/><text class="mw-t" x="258" y="377" text-anchor="middle">lock</text><text class="mw-n" x="40" y="389">76</text>
<line class="mw-arrow" x1="140" y1="420" x2="372" y2="420" marker-end="url(#mw-ah)"/><text class="mw-t" x="258" y="412" text-anchor="middle">pthread_cond_timedwait()</text><text class="mw-n" x="40" y="424">86</text>
<line class="mw-bad" x1="140" y1="428" x2="140" y2="478"/><text class="mw-t" x="152" y="458">50 ms, nobody signals</text>
<rect class="mw-res" x="60" y="496" width="640" height="48" rx="8"/>
<text class="mw-badt" x="380" y="525" text-anchor="middle">ETIMEDOUT with done == 1: FAILURE: missed wakeup</text>
</svg>
<figcaption>Machine holds the waiter between unlocking and relocking the mutex. The signal is lost, and the waiter times out, on the first try.</figcaption>
</figure>
</div>
</section>

<section class="machine-why" id="capabilities">
    <div class="container">
        <h2 class="index-block-title">Fine-grained control over execution</h2>
        <p class="machine-why-lead">Let your AI coding agent test your code and its bug fixes, or do it yourself. Every run is deterministic, so every failure you find replays exactly.</p>
        <div class="machine-why-list">
            <div class="machine-why-item">
                <div class="machine-why-body">
                <span class="line-icon machine-why-art" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="m7.75 15.5 2.75-7 2.75 7"/><path d="M8.75 13h3.5"/><path d="M16.25 8.5v7"/></svg></span>
                <h3>AI agents test your code</h3>
                <p>Your AI coding agent runs your code and its fixes in the machine. Every failure it finds replays exactly, for it and for you.</p>
                </div>
                <a class="machine-why-more" href="https://github.com/testflows/Machine/tree/main/skills/testflows-machine">The skill for coding agents</a>
            </div>
            <div class="machine-why-item">
                <div class="machine-why-body">
                <span class="line-icon machine-why-art" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2.5 5.5 13.5H11l-1 8 7.5-11H12l1-8z"/></svg></span>
                <h3>Precise fault injection</h3>
                <p>Fail a system call, a disk request, a packet or a container at the exact call you choose, or at random from a seed.</p>
                </div>
                <a class="machine-why-more" href="/docs/machine/#fault-injection">Fault injection</a>
            </div>
            <div class="machine-why-item">
                <div class="machine-why-body">
                <span class="line-icon machine-why-art" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6c6 0 10 12 16 12"/><path d="M4 18c6 0 10-12 16-12"/><path d="m17.5 3.5 2.5 2.5-2.5 2.5"/><path d="m17.5 15.5 2.5 2.5-2.5 2.5"/></svg></span>
                <h3>Forced data races</h3>
                <p>Hold, yield and pin threads to force the interleaving that triggers a race. Then watch the same race on every replay.</p>
                </div>
                <a class="machine-why-more" href="/docs/machine/#holding-threads">Holding threads</a>
            </div>
            <div class="machine-why-item">
                <div class="machine-why-body">
                <span class="line-icon machine-why-art" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="8.5" cy="8.5" r="1.1"/><circle cx="15.5" cy="8.5" r="1.1"/><circle cx="12" cy="12" r="1.1"/><circle cx="8.5" cy="15.5" r="1.1"/><circle cx="15.5" cy="15.5" r="1.1"/></svg></span>
                <h3>Custom fuzzers</h3>
                <p>Draw schedules, faults and timing from a seed in Python, or schedules from a plan file with no code, and stress the code paths you choose.</p>
                </div>
                <a class="machine-why-more" href="/docs/machine/#plans">Plans</a>
            </div>
            <div class="machine-why-item">
                <div class="machine-why-body">
                <span class="line-icon machine-why-art" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"><path d="M11 21H5V3h9l4 4v3"/><path d="M14 3v4h4"/><path d="M8 9h5M8 12.5h4M8 16h2"/><path d="M13.5 17a4 4 0 1 0 1.17-2.83"/><path d="M14.5 12.2v2.1h2.1"/></svg></span>
                <h3>Retroactive logging</h3>
                <p>Log everything, store nothing. Replay the stretch you care about and get its logs after the fact.</p>
                </div>
                <a class="machine-why-more" href="/docs/machine/#dropped-output">Dropped output</a>
            </div>
            <div class="machine-why-item">
                <div class="machine-why-body">
                <span class="line-icon machine-why-art" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 12a8.5 8.5 0 1 0 2.5-6"/><path d="M3.5 3.5V8H8"/><path d="M12 7.5V12l3 2"/></svg></span>
                <h3>Time travel</h3>
                <p>Rewind to any checkpoint, step back to the instruction before a bug, or branch from any point. The original run stays as it was.</p>
                </div>
                <a class="machine-why-more" href="/docs/machine/#going-back">Going back</a>
            </div>
            <div class="machine-why-item">
                <div class="machine-why-body">
                <span class="line-icon machine-why-art" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 6.5v11l7.5-5.5-7.5-5.5z"/><path d="M12 6.5v11l7.5-5.5L12 6.5z"/><path d="M21 6v12"/></svg></span>
                <h3>Time compression</h3>
                <p>Idle time is skipped. Ten minutes of sleep in the machine pass in about three seconds, so timeouts and retries cost seconds.</p>
                </div>
                <a class="machine-why-more" href="/docs/machine/#time-compression">Time compression</a>
            </div>
            <div class="machine-why-item">
                <div class="machine-why-body">
                <span class="line-icon machine-why-art" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"><rect x="7.5" y="8" width="9" height="12" rx="4.5"/><path d="M9.5 8a2.5 2.5 0 0 1 5 0"/><path d="M12 12v8"/><path d="M7.5 12H4M16.5 12H20M7.5 16.5l-3 1.5M16.5 16.5l3 1.5M8 9.5 5.5 7.5M16 9.5l2.5-2"/></svg></span>
                <h3>Debugging at any point</h3>
                <p>Inspect registers, memory and the stack, set breakpoints and watchpoints, or run GDB inside the machine, at any point of any run.</p>
                </div>
                <a class="machine-why-more" href="/docs/machine/#debugging">Debugging</a>
            </div>
        </div>
    </div>
</section>

<section class="home-section home-agents">
<div class="container home-split home-split-reverse">
<figure class="home-figure">
<svg viewBox="30 0 760 290" role="img" aria-labelledby="ms-title ms-desc" class="home-figure-svg">
<title id="ms-title">Exploring the state space together</title>
<desc id="ms-desc">A mesh of the states a program can reach, running left to right from a single start, each state leading to the neighbouring states of the next step. Your agent's path, highlighted, ends where it found a failure. From a shared point along it, your own branch takes a different path, a passing run.</desc>
<style>
.ms-e{stroke:currentColor;stroke-opacity:.18;stroke-width:1.2}
.ms-n{fill:currentColor;fill-opacity:.28}
.ms-path{fill:none;stroke:var(--tf-cta);stroke-width:3;stroke-linejoin:round;stroke-linecap:round}
.ms-pn{fill:var(--tf-cta)}
.ms-fork{fill:none;stroke:currentColor;stroke-opacity:.7;stroke-width:2.2;stroke-dasharray:7 5;stroke-linejoin:round}
.ms-fn{fill:currentColor;fill-opacity:.7}
.ms-cp{fill:none;stroke:var(--tf-cta);stroke-width:2}
.ms-l{fill:currentColor;fill-opacity:.65;font-size:13px;font-style:italic}
.ms-bad{fill:#e0533d}
.ms-badt{fill:#e0533d;font-size:14px;font-weight:700}
.ms-ok{fill:none;stroke:currentColor;stroke-opacity:.8;stroke-width:2.2}
.ms-okt{fill:currentColor;fill-opacity:.8;font-size:14px;font-weight:700}
.ms-who{fill:var(--tf-cta);font-size:14px;font-weight:700}
.ms-whoy{fill:currentColor;fill-opacity:.8;font-size:14px;font-weight:700}
</style>
<line class="ms-e" x1="60" y1="150" x2="160" y2="50"/><line class="ms-e" x1="60" y1="150" x2="160" y2="100"/><line class="ms-e" x1="60" y1="150" x2="160" y2="200"/><line class="ms-e" x1="60" y1="150" x2="160" y2="250"/><line class="ms-e" x1="160" y1="50" x2="260" y2="50"/><line class="ms-e" x1="160" y1="50" x2="260" y2="100"/><line class="ms-e" x1="160" y1="100" x2="260" y2="50"/><line class="ms-e" x1="160" y1="100" x2="260" y2="100"/><line class="ms-e" x1="160" y1="100" x2="260" y2="150"/><line class="ms-e" x1="160" y1="150" x2="260" y2="150"/><line class="ms-e" x1="160" y1="150" x2="260" y2="200"/><line class="ms-e" x1="160" y1="200" x2="260" y2="150"/><line class="ms-e" x1="160" y1="200" x2="260" y2="200"/><line class="ms-e" x1="160" y1="200" x2="260" y2="250"/><line class="ms-e" x1="160" y1="250" x2="260" y2="200"/><line class="ms-e" x1="160" y1="250" x2="260" y2="250"/><line class="ms-e" x1="260" y1="50" x2="360" y2="50"/><line class="ms-e" x1="260" y1="50" x2="360" y2="100"/><line class="ms-e" x1="260" y1="100" x2="360" y2="50"/><line class="ms-e" x1="260" y1="100" x2="360" y2="100"/><line class="ms-e" x1="260" y1="150" x2="360" y2="100"/><line class="ms-e" x1="260" y1="150" x2="360" y2="150"/><line class="ms-e" x1="260" y1="150" x2="360" y2="200"/><line class="ms-e" x1="260" y1="200" x2="360" y2="150"/><line class="ms-e" x1="260" y1="200" x2="360" y2="200"/><line class="ms-e" x1="260" y1="200" x2="360" y2="250"/><line class="ms-e" x1="260" y1="250" x2="360" y2="200"/><line class="ms-e" x1="260" y1="250" x2="360" y2="250"/><line class="ms-e" x1="360" y1="50" x2="460" y2="50"/><line class="ms-e" x1="360" y1="50" x2="460" y2="100"/><line class="ms-e" x1="360" y1="100" x2="460" y2="50"/><line class="ms-e" x1="360" y1="100" x2="460" y2="100"/><line class="ms-e" x1="360" y1="100" x2="460" y2="150"/><line class="ms-e" x1="360" y1="150" x2="460" y2="150"/><line class="ms-e" x1="360" y1="200" x2="460" y2="150"/><line class="ms-e" x1="360" y1="200" x2="460" y2="200"/><line class="ms-e" x1="360" y1="200" x2="460" y2="250"/><line class="ms-e" x1="360" y1="250" x2="460" y2="200"/><line class="ms-e" x1="360" y1="250" x2="460" y2="250"/><line class="ms-e" x1="460" y1="50" x2="560" y2="50"/><line class="ms-e" x1="460" y1="50" x2="560" y2="100"/><line class="ms-e" x1="460" y1="100" x2="560" y2="50"/><line class="ms-e" x1="460" y1="100" x2="560" y2="150"/><line class="ms-e" x1="460" y1="150" x2="560" y2="100"/><line class="ms-e" x1="460" y1="150" x2="560" y2="150"/><line class="ms-e" x1="460" y1="150" x2="560" y2="200"/><line class="ms-e" x1="460" y1="200" x2="560" y2="150"/><line class="ms-e" x1="460" y1="200" x2="560" y2="250"/><line class="ms-e" x1="460" y1="250" x2="560" y2="200"/><line class="ms-e" x1="460" y1="250" x2="560" y2="250"/><line class="ms-e" x1="560" y1="50" x2="660" y2="50"/><line class="ms-e" x1="560" y1="50" x2="660" y2="100"/><line class="ms-e" x1="560" y1="100" x2="660" y2="100"/><line class="ms-e" x1="560" y1="100" x2="660" y2="150"/><line class="ms-e" x1="560" y1="150" x2="660" y2="100"/><line class="ms-e" x1="560" y1="150" x2="660" y2="150"/><line class="ms-e" x1="560" y1="150" x2="660" y2="200"/><line class="ms-e" x1="560" y1="200" x2="660" y2="150"/><line class="ms-e" x1="560" y1="200" x2="660" y2="200"/><line class="ms-e" x1="560" y1="250" x2="660" y2="200"/><line class="ms-e" x1="560" y1="250" x2="660" y2="250"/><circle class="ms-n" cx="60" cy="150" r="5"/><circle class="ms-n" cx="160" cy="50" r="5"/><circle class="ms-n" cx="160" cy="100" r="5"/><circle class="ms-n" cx="160" cy="150" r="5"/><circle class="ms-n" cx="160" cy="200" r="5"/><circle class="ms-n" cx="160" cy="250" r="5"/><circle class="ms-n" cx="260" cy="50" r="5"/><circle class="ms-n" cx="260" cy="100" r="5"/><circle class="ms-n" cx="260" cy="150" r="5"/><circle class="ms-n" cx="260" cy="200" r="5"/><circle class="ms-n" cx="260" cy="250" r="5"/><circle class="ms-n" cx="360" cy="50" r="5"/><circle class="ms-n" cx="360" cy="100" r="5"/><circle class="ms-n" cx="360" cy="150" r="5"/><circle class="ms-n" cx="360" cy="200" r="5"/><circle class="ms-n" cx="360" cy="250" r="5"/><circle class="ms-n" cx="460" cy="50" r="5"/><circle class="ms-n" cx="460" cy="100" r="5"/><circle class="ms-n" cx="460" cy="150" r="5"/><circle class="ms-n" cx="460" cy="200" r="5"/><circle class="ms-n" cx="460" cy="250" r="5"/><circle class="ms-n" cx="560" cy="50" r="5"/><circle class="ms-n" cx="560" cy="100" r="5"/><circle class="ms-n" cx="560" cy="150" r="5"/><circle class="ms-n" cx="560" cy="200" r="5"/><circle class="ms-n" cx="560" cy="250" r="5"/><circle class="ms-n" cx="660" cy="50" r="5"/><circle class="ms-n" cx="660" cy="100" r="5"/><circle class="ms-n" cx="660" cy="150" r="5"/><circle class="ms-n" cx="660" cy="200" r="5"/><circle class="ms-n" cx="660" cy="250" r="5"/><polyline class="ms-fork" points="360,150 460,100 560,100 660,50"/><polyline class="ms-path" points="60,150 160,150 260,100 360,150 460,200 560,200 660,250"/><circle class="ms-pn" cx="60" cy="150" r="6"/><circle class="ms-pn" cx="160" cy="150" r="6"/><circle class="ms-pn" cx="260" cy="100" r="6"/><circle class="ms-pn" cx="360" cy="150" r="6"/><circle class="ms-pn" cx="460" cy="200" r="6"/><circle class="ms-pn" cx="560" cy="200" r="6"/><circle class="ms-fn" cx="460" cy="100" r="6"/><circle class="ms-fn" cx="560" cy="100" r="6"/><circle class="ms-cp" cx="360" cy="150" r="10"/><text class="ms-l" x="360" y="180" text-anchor="middle">shared point</text><circle class="ms-bad" cx="660" cy="250" r="9"/><text class="ms-badt" x="678" y="255">failure found</text><circle class="ms-ok" cx="660" cy="50" r="9"/><text class="ms-okt" x="678" y="55">passing run</text><text class="ms-who" x="520" y="236" text-anchor="middle">your agent</text><text class="ms-whoy" x="420" y="112" text-anchor="middle">you</text><text class="ms-l" x="60" y="178" text-anchor="middle">start</text>
</svg>
<figcaption>Every run is one path through the state space of your software. You and your agent explore it together.</figcaption>
</figure>
<div class="home-split-text">
<h2 class="home-section-title home-section-title-left">Built for AI agents. Controlled by you.</h2>
<p class="home-section-lead home-section-lead-left">Agents do the heavy lifting, while you stay in the loop and can see every step they take, repeat it, and take over at any point. Your agent drives Machine through the same <code>machine</code> client that you use, and the Python SDK gives both of you full programmatic control.</p>
<p class="home-section-lead home-section-lead-left">Install the Machine skill, ask your agent what Machine can do for your project, and it sets things up with you.</p>
<div class="home-start-actions">
<a class="section-cta" href="https://github.com/testflows/Machine/tree/main/skills/testflows-machine">Get the Machine skill</a>
<a class="section-cta section-cta-ghost" href="/agents.md">Guide for AI agents</a>
</div>
</div>
</div>
</section>

<section class="home-section repo" id="github">
<div class="container">
<div class="repo-panel">
<div class="repo-intro">
<h2 class="home-section-title home-section-title-left">Check our public repository.</h2>
<p class="home-section-lead home-section-lead-left"><a href="https://github.com/testflows/Machine">testflows/Machine</a> on GitHub holds example programs and Compose environments to build disks from, the Python SDK and the skill for coding agents. Clone it and run an example. Report issues and request features there, and ask questions in Discussions. Report security issues privately, as our <a href="https://github.com/testflows/Machine/blob/main/SECURITY.md">security policy</a> describes.</p>
<div class="repo-actions">
<a class="section-cta" href="https://github.com/testflows/Machine"><span class="fab fa-github" aria-hidden="true"></span> testflows/Machine on GitHub</a>
<div class="repo-textlinks">
<a class="repo-textlink" href="https://github.com/testflows/Machine/issues/new?template=bug_report.yml">Report an issue</a>
<a class="repo-textlink" href="https://github.com/testflows/Machine/issues/new?template=feature_request.yml">Request a feature</a>
<a class="repo-textlink" href="https://github.com/testflows/Machine/discussions">Discussions</a>
</div>
</div>
</div>
<div class="repo-links">
<a class="repo-link" href="https://github.com/testflows/Machine/tree/main/examples">
<span class="repo-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="6" rx="7" ry="2.5"/><path d="M5 6v12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V6"/><path d="M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5"/></svg></span>
<span class="repo-text"><span class="repo-name">Examples</span><span class="repo-desc">Programs and Compose environments to build disks from, and databases to debug</span></span>
<span class="repo-license" title="Licensed under the Apache License 2.0">Apache 2.0</span>
<span class="repo-arrow" aria-hidden="true">&rarr;</span>
</a>
<a class="repo-link" href="https://github.com/testflows/Machine/tree/main/sdk/python">
<span class="repo-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m8 8-4 4 4 4"/><path d="m16 8 4 4-4 4"/><path d="m13.5 5-3 14"/></svg></span>
<span class="repo-text"><span class="repo-name">Python SDK</span><span class="repo-desc">Runs, forks, faults and seeds from a test program or a CI job</span></span>
<span class="repo-license" title="Licensed under the Apache License 2.0">Apache 2.0</span>
<span class="repo-arrow" aria-hidden="true">&rarr;</span>
</a>
<a class="repo-link" href="https://github.com/testflows/Machine/tree/main/skills/testflows-machine">
<span class="repo-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="m7.75 15.5 2.75-7 2.75 7"/><path d="M8.75 13h3.5"/><path d="M16.25 8.5v7"/></svg></span>
<span class="repo-text"><span class="repo-name">Machine skill</span><span class="repo-desc">Lets Claude Code, Codex or Cursor reproduce a bug and prove the fix</span></span>
<span class="repo-license" title="Licensed under the Apache License 2.0">Apache 2.0</span>
<span class="repo-arrow" aria-hidden="true">&rarr;</span>
</a>
</div>
</div>
</div>
</section>

<section class="index-journal home-journal" id="blog">
    <div class="container">
        <div class="index-journal-heading">
            <h2 class="index-block-title">From the blog</h2>
        </div>
        <div class="index-journal-layout">
            <div class="index-journal-main">
                {% index_latest_post tag:deterministic-simulation %}
                {% index_recent_posts 3 tag:deterministic-simulation %}
            </div>
            <aside class="index-journal-side">
                <h3 class="index-journal-side-title">More posts</h3>
                {% index_post_titles 6 4 tag:deterministic-simulation %}
                <a class="section-cta" href="/tags/deterministic-simulation/">All Machine posts</a>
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
        <h2>Start using Machine <em>today</em>.</h2>
        <p class="close-sub">Deterministic simulation testing for developers and AI agents.</p>
        <div class="close-cmd">
            <span class="close-cmd-prompt" aria-hidden="true">$</span><code>curl https://testflows.com/machine/install -fsS | bash</code>
            <button class="close-cmd-copy" type="button" aria-label="Copy the install command"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/><path class="close-cmd-check" d="m10.5 14 2 2 4-4"/></svg></button>
        </div>
    </div>
</section>
<script src="/js/mark-text.js" defer></script>
