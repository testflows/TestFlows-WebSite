---
post: true
title: "Many Paths From One Run: Exploring Bombadil's Choices"
seo_title: "Many Paths From One Run: Exploring Bombadil's Choices"
description: "Exploring Bombadil's choices without knowing where to go: one action at a time, reseeded branches and new coverage, in the TestFlows Machine hypervisor."
date: 2026-12-07 10:00:00
author: Vitaliy Zakaznikov
tags: [Case studies, Deterministic simulation, Bombadil]
keywords: Bombadil, property-based testing, browser testing, Antithesis SDK, libvoidstar, catchpoints, seeds, branching, coverage-guided exploration, deterministic simulation testing, DST, deterministic hypervisor, TestFlows Machine
card_art: _card_art/many-paths-from-one-run-exploring-bombadils-choices.jpg
card_art_x: 25%
icon: fas fa-glasses pt-5 pb-5
---

In [Taking the Wheel: Steering Bombadil Through libvoidstar](/blog/taking-the-wheel-steering-bombadil-through-libvoidstar/) (Part 2) of this multi-part series, we steered [Bombadil](https://github.com/antithesishq/bombadil) around a failure. We knew where we wanted it to go, a reload and a wait instead of a third click, so we worked out the two answers in advance. That works when we know the destination. Most of the time, we don't. So in this third part, we explore without knowing where we will end up. We do it in the three ways we promised at the end of Part 2: walking Bombadil through a page one action at a time, forking many branches from its state boundaries with different seeds, and following new coverage from one discovery to the next. Each way answers a question the one before it leaves open, and the last raises one of its own: how much does a new edge really tell us about where to go next?<!-- more -->

The answer takes us to a lock with a twelve-letter code. Bombadil on its own, with nothing to guide it, would need, by our estimate, about 2.4 million actions to open it, about a day of running it on a laptop if it kept going past its usual time limit. By returning to the right points of a recorded run and using coverage to tell the right choices from the wrong ones, we open it in 36 branches of one action each, in about eight minutes of real time, without changing Bombadil or its specification.

We use the same setup as in Part 2: Bombadil's [`console-error`](https://github.com/antithesishq/bombadil/tree/v0.8.0/lib/bombadil-browser-integration-tests/tests/console-error) test page, the recorded run `page`, and its pick site, `antithesis/bombadil+0xad6acc/5473517a0bc6e308`. That is the site where Bombadil draws the value that picks its next action, and we call each draw there a pick. For the lock, we add a page of our own, and as before, we run everything inside [TestFlows Machine](/machine/).

## Three ways through one run

Before we try each way of exploring, here is how all three of them start from a recorded run and its state boundaries:

<figure class="post-figure">
<svg viewBox="0 0 760 300" role="img" aria-labelledby="mp-title mp-desc" style="width:100%;height:auto;max-width:760px;display:block;margin:0 auto;font-family:inherit">
<title id="mp-title">Three ways to explore from one recorded run</title>
<desc id="mp-desc">The recorded run is a line with its state boundaries marked. One action at a time: a new branch stops at every pick, and we decide how each one is answered. Many branches: at several state boundaries, several branches start, each with its own seed. Following coverage: a branch runs until the next new edge, and when no new edge comes, new branches start from an edge already found.</desc>
<style>.mp-run{stroke:currentColor;stroke-opacity:.55;stroke-width:2;fill:none}.mp-br{stroke:var(--tf-cta);stroke-width:1.6;fill:none}.mp-b{fill:currentColor;fill-opacity:.55}.mp-stop{fill:var(--tf-cta)}.mp-new{fill:none;stroke:var(--tf-cta);stroke-width:1.6}.mp-h{fill:currentColor;font-size:14px;font-weight:700}.mp-s{fill:currentColor;fill-opacity:.65;font-size:12px;font-style:italic}.mp-k{fill:currentColor;fill-opacity:.65;font-size:11.5px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}</style>
<text class="mp-h" x="20" y="52">A recorded run</text>
<path class="mp-run" d="M200,48 H740"/>
<circle class="mp-b" cx="250" cy="48" r="4"/><circle class="mp-b" cx="370" cy="48" r="4"/><circle class="mp-b" cx="490" cy="48" r="4"/><circle class="mp-b" cx="610" cy="48" r="4"/>
<text class="mp-k" x="430" y="32" text-anchor="middle">state boundaries</text>
<text class="mp-h" x="20" y="114">1. One action at a time</text><text class="mp-s" x="20" y="131">we decide each pick</text>
<path class="mp-br" d="M250,52 V255 M250,110 H700"/>
<rect class="mp-stop" x="295" y="105" width="10" height="10" transform="rotate(45 300 110)"/><rect class="mp-stop" x="375" y="105" width="10" height="10" transform="rotate(45 380 110)"/><rect class="mp-stop" x="455" y="105" width="10" height="10" transform="rotate(45 460 110)"/><rect class="mp-stop" x="535" y="105" width="10" height="10" transform="rotate(45 540 110)"/><rect class="mp-stop" x="615" y="105" width="10" height="10" transform="rotate(45 620 110)"/>
<text class="mp-h" x="20" y="184">2. Many branches</text><text class="mp-s" x="20" y="201">a different seed for each</text>
<path class="mp-br" d="M250,180 L340,166 M250,180 L340,184 M250,180 L340,202"/>
<path class="mp-br" d="M370,52 V180 M370,180 L460,166 M370,180 L460,184 M370,180 L460,202"/>
<path class="mp-br" d="M490,52 V180 M490,180 L580,166 M490,180 L580,184 M490,180 L580,202"/>
<text class="mp-h" x="20" y="259">3. Following coverage</text><text class="mp-s" x="20" y="276">stop at each new edge</text>
<path class="mp-br" d="M250,255 H560 M560,255 L690,241 M560,255 L690,269"/>
<circle class="mp-new" cx="320" cy="255" r="7"/><circle class="mp-new" cx="440" cy="255" r="7"/><circle class="mp-new" cx="560" cy="255" r="7"/>
</svg>
<figcaption>A recorded run is at the top, with its state boundaries. One action at a time, we stop at every pick and decide how to answer it. With many branches, each state boundary starts several branches with their own seeds. Following coverage, a branch runs to its next new edge, and when none comes, new branches start from an edge already found.</figcaption>
</figure>

The three ways differ in who chooses and when. In the first, we choose each action as Bombadil asks for it, or leave it to the default stream. In the second, the seed chooses, and we only choose where to start. In the third, we let the new edges a branch reaches tell us whether it is worth continuing, and see how good a guide they really are.

## One action at a time

In Part 2, the rule had to know its values before the run reached the picks. A catchpoint removes that need. It stops the run with Bombadil's request made but not yet answered, so we can see where the run is before we choose.

So we forked a new branch, `walk`, at `events:2`, where Bombadil has captured the page but not yet picked an action. The fork starts the branch at that point, and the branch waits there until we run it. Before running it, we set a catchpoint at the pick site:

```
$ machine fork page --at events:2 --name walk
$ machine catch page/walk add random antithesis/bombadil+0xad6acc/5473517a0bc6e308
$ machine run page/walk
...
✔ Stopped at catchpoint 1: random, in tid 388
```

The run stopped in tid 388, Bombadil's thread, with its first pick waiting for an answer.

To choose the action when a reload is on offer, as it is here, we use the ranges from Part 2: below approximately 0.901 is a click, up to approximately 0.991 a reload, and above that a wait. To make Bombadil click, we gave the pick 0.5, which the rule takes as 0.5 × 2<sup>64</sup>. A rule with a single value answers just the pick that is waiting, and the run goes on until the catchpoint stops it at the next one:

```
$ machine decisions page/walk add random antithesis/bombadil+0xad6acc/5473517a0bc6e308 \
    --values 9223372036854775808
$ machine run page/walk
...
✔ Stopped at catchpoint 1: random, in tid 388
```

The catchpoint stays, so every pick stops the run, and at every stop we can answer the pick with a rule or let the default stream answer it. Between the stops, `machine events page/walk` showed us where the run was. Here is the walk we took. The first state after an action is `events:7`, because events 3 to 6 are the property passes Bombadil reports after the first page:

{% html div class="styled-table" %}

| Pick | Answer | Given by | Action | State after it |
|---|---|---|---|---|
| 1 | 0.500 | our rule | click | `events:7` |
| 2 | 0.950 | our rule | reload | `events:8` |
| 3 | 0.677 | the default stream | click | `events:9` |
| 4 | 0.995 | our rule | wait | `events:10` |
| 5 | 0.639 | the default stream | click | `events:11` |
| 6 | 0.100 | the default stream | click | `events:12` |

{% endhtml %}

The reload reset the page's count, so the failure needed three new clicks, and `noConsoleErrors` failed at `events:13`, right after the third one.

Walking like this gives us control over each action at the moment Bombadil is about to choose it: we can answer the pick ourselves, or let the default stream answer it. But it is also slow. Each step is a stop, a look and an answer, and one person answering every pick will not get far into a page. So what if we let the seed choose, and only choose where to start?

## Many branches from Bombadil's states

Every state boundary Bombadil marked is a place to start from, and a new seed changes the default stream of random values at every site of a branch. So instead of choosing each answer, we can fork several branches at a boundary, give each one its own seed, and let Bombadil choose. What we wanted to know is how the seed and the starting point change when the failure comes, and whether some branches avoid it.

We took three state boundaries of the original run: `events:2`, before the first action, and `events:7` and `events:8`, after the first and the second click. At each boundary, we forked three branches with the seeds 1, 2 and 3. A fork waits at its point until we run it, so we set the seed before Bombadil made its next choice, and ran each branch until Bombadil exited after its 60 seconds:

```
$ machine fork page --at events:7 --name from7-seed1
$ machine decisions page/from7-seed1 seed 1
$ machine run page/from7-seed1 --until 'console~console-error exited' --within 10m
```

All nine branches failed, eight of them at the same event number, `events:10`. In Bombadil's action table, a click has 100 of the 111 weights, so two or three clicks in a row are the likely outcome wherever a branch starts, and only one branch drew reloads that put the failure off. On this page, with one button and clicks weighted so heavily, changing the seed makes surprisingly little difference:

<figure class="post-figure">
<svg viewBox="0 0 760 316" role="img" aria-labelledby="sf-title sf-desc" style="width:100%;height:auto;max-width:760px;display:block;margin:0 auto;font-family:inherit">
<title id="sf-title">Where each of the nine branches failed</title>
<desc id="sf-desc">Nine branches, three from each of events:2, events:7 and events:8, with the seeds 1, 2 and 3. Eight fail at events:10. Seed 1 from events:2 reloads twice and fails at events:14.</desc>
<style>.sf-g{stroke:currentColor;stroke-opacity:.12;stroke-width:1}.sf-m{stroke:currentColor;stroke-opacity:.45;stroke-width:1;stroke-dasharray:4 4}.sf-l{stroke:var(--tf-cta);stroke-width:2;stroke-linecap:round}.sf-s{fill:var(--tf-cta)}.sf-st{fill:var(--tf-bg,#fff);stroke:var(--tf-cta);stroke-width:2}.sf-x{stroke:currentColor;stroke-width:2.2;stroke-linecap:round}.sf-t{fill:currentColor;font-size:12.5px}.sf-k{fill:currentColor;fill-opacity:.65;font-size:11.5px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}.sf-h{fill:currentColor;fill-opacity:.8;font-size:12px;font-weight:600}.sf-row:hover .sf-l{stroke-width:3.5}</style>
<path class="sf-g" d="M200,44 V290"/><text class="sf-k" x="200" y="308" text-anchor="middle">2</text>
<path class="sf-g" d="M415,44 V290"/><text class="sf-k" x="415" y="308" text-anchor="middle">7</text>
<path class="sf-g" d="M458,44 V290"/><text class="sf-k" x="458" y="308" text-anchor="middle">8</text>
<path class="sf-g" d="M501,44 V290"/><text class="sf-k" x="501" y="308" text-anchor="middle">9</text>
<path class="sf-g" d="M544,44 V290"/><text class="sf-k" x="544" y="308" text-anchor="middle">10</text>
<path class="sf-g" d="M587,44 V290"/><text class="sf-k" x="587" y="308" text-anchor="middle">11</text>
<path class="sf-g" d="M630,44 V290"/><text class="sf-k" x="630" y="308" text-anchor="middle">12</text>
<path class="sf-g" d="M673,44 V290"/><text class="sf-k" x="673" y="308" text-anchor="middle">13</text>
<path class="sf-g" d="M716,44 V290"/><text class="sf-k" x="716" y="308" text-anchor="middle">14</text>
<text class="sf-k" x="20" y="308">events</text>
<path class="sf-m" d="M544,30 V290 M716,30 V290"/>
<text class="sf-h" x="544" y="24" text-anchor="middle">noConsoleErrors fails</text>
<text class="sf-h" x="20" y="24">start, seed</text>
<g class="sf-row"><title>From events:2 with seed 1: reload, click, click, reload, click, click, click, then noConsoleErrors failed at events:14</title>
<text class="sf-t" x="20" y="66.5">events:2 · seed 1</text>
<path class="sf-l" d="M200.0,62 H716.0"/>
<circle class="sf-st" cx="200.0" cy="62" r="5"/>
<circle class="sf-s" cx="415.0" cy="62" r="3.5"/>
<circle class="sf-s" cx="458.0" cy="62" r="3.5"/>
<circle class="sf-s" cx="501.0" cy="62" r="3.5"/>
<circle class="sf-s" cx="544.0" cy="62" r="3.5"/>
<circle class="sf-s" cx="587.0" cy="62" r="3.5"/>
<circle class="sf-s" cx="630.0" cy="62" r="3.5"/>
<circle class="sf-s" cx="673.0" cy="62" r="3.5"/>
<path class="sf-x" d="M711.0,57 L721.0,67 M721.0,57 L711.0,67"/></g>
<g class="sf-row"><title>From events:2 with seed 2: click, click, click, then noConsoleErrors failed at events:10</title>
<text class="sf-t" x="20" y="92.5">events:2 · seed 2</text>
<path class="sf-l" d="M200.0,88 H544.0"/>
<circle class="sf-st" cx="200.0" cy="88" r="5"/>
<circle class="sf-s" cx="415.0" cy="88" r="3.5"/>
<circle class="sf-s" cx="458.0" cy="88" r="3.5"/>
<circle class="sf-s" cx="501.0" cy="88" r="3.5"/>
<path class="sf-x" d="M539.0,83 L549.0,93 M549.0,83 L539.0,93"/></g>
<g class="sf-row"><title>From events:2 with seed 3: click, click, click, then noConsoleErrors failed at events:10</title>
<text class="sf-t" x="20" y="118.5">events:2 · seed 3</text>
<path class="sf-l" d="M200.0,114 H544.0"/>
<circle class="sf-st" cx="200.0" cy="114" r="5"/>
<circle class="sf-s" cx="415.0" cy="114" r="3.5"/>
<circle class="sf-s" cx="458.0" cy="114" r="3.5"/>
<circle class="sf-s" cx="501.0" cy="114" r="3.5"/>
<path class="sf-x" d="M539.0,109 L549.0,119 M549.0,109 L539.0,119"/></g>
<g class="sf-row"><title>From events:7 with seed 1: click, click, then noConsoleErrors failed at events:10</title>
<text class="sf-t" x="20" y="144.5">events:7 · seed 1</text>
<path class="sf-l" d="M415.0,140 H544.0"/>
<circle class="sf-st" cx="415.0" cy="140" r="5"/>
<circle class="sf-s" cx="458.0" cy="140" r="3.5"/>
<circle class="sf-s" cx="501.0" cy="140" r="3.5"/>
<path class="sf-x" d="M539.0,135 L549.0,145 M549.0,135 L539.0,145"/></g>
<g class="sf-row"><title>From events:7 with seed 2: click, click, then noConsoleErrors failed at events:10</title>
<text class="sf-t" x="20" y="170.5">events:7 · seed 2</text>
<path class="sf-l" d="M415.0,166 H544.0"/>
<circle class="sf-st" cx="415.0" cy="166" r="5"/>
<circle class="sf-s" cx="458.0" cy="166" r="3.5"/>
<circle class="sf-s" cx="501.0" cy="166" r="3.5"/>
<path class="sf-x" d="M539.0,161 L549.0,171 M549.0,161 L539.0,171"/></g>
<g class="sf-row"><title>From events:7 with seed 3: click, click, then noConsoleErrors failed at events:10</title>
<text class="sf-t" x="20" y="196.5">events:7 · seed 3</text>
<path class="sf-l" d="M415.0,192 H544.0"/>
<circle class="sf-st" cx="415.0" cy="192" r="5"/>
<circle class="sf-s" cx="458.0" cy="192" r="3.5"/>
<circle class="sf-s" cx="501.0" cy="192" r="3.5"/>
<path class="sf-x" d="M539.0,187 L549.0,197 M549.0,187 L539.0,197"/></g>
<g class="sf-row"><title>From events:8 with seed 1: click, then noConsoleErrors failed at events:10</title>
<text class="sf-t" x="20" y="222.5">events:8 · seed 1</text>
<path class="sf-l" d="M458.0,218 H544.0"/>
<circle class="sf-st" cx="458.0" cy="218" r="5"/>
<circle class="sf-s" cx="501.0" cy="218" r="3.5"/>
<path class="sf-x" d="M539.0,213 L549.0,223 M549.0,213 L539.0,223"/></g>
<g class="sf-row"><title>From events:8 with seed 2: click, then noConsoleErrors failed at events:10</title>
<text class="sf-t" x="20" y="248.5">events:8 · seed 2</text>
<path class="sf-l" d="M458.0,244 H544.0"/>
<circle class="sf-st" cx="458.0" cy="244" r="5"/>
<circle class="sf-s" cx="501.0" cy="244" r="3.5"/>
<path class="sf-x" d="M539.0,239 L549.0,249 M549.0,239 L539.0,249"/></g>
<g class="sf-row"><title>From events:8 with seed 3: click, then noConsoleErrors failed at events:10</title>
<text class="sf-t" x="20" y="274.5">events:8 · seed 3</text>
<path class="sf-l" d="M458.0,270 H544.0"/>
<circle class="sf-st" cx="458.0" cy="270" r="5"/>
<circle class="sf-s" cx="501.0" cy="270" r="3.5"/>
<path class="sf-x" d="M539.0,265 L549.0,275 M549.0,265 L539.0,275"/></g>
</svg>
<figcaption>The nine branches along the run's events: each starts at the state boundary it was forked at, has a dot for every state Bombadil captured, and ends where <code>noConsoleErrors</code> failed. Events 3 to 6 are the property passes after the first page. Only seed 1 from <code>events:2</code> got past <code>events:10</code>.</figcaption>
</figure>

We also noticed that a seed does not start a new sequence where we set it: its values come from the seed, the site and the site's count, so the same seed gives the same pick at the same count, wherever it was set. Branches with the same seed are therefore less independent than they look, which matters in the next section.

But a failure tells us nothing about whether a branch saw anything new, and on this page there is little new to see: as we found in Part 2, Bombadil reached all four of its edges in its first four actions. To see branches find new code, we need a page with more code in it.

## Following new coverage

So we wrote a page of our own, one where reaching certain parts of the code requires the right sequence of actions. What we want to find out is whether following new edges gets Bombadil to the deepest one sooner than starting over from the beginning.

Our page has three buttons, and its script remembers what was pressed before:

```js
let step = 0;
function press(button) {
  if (button === "A" && step === 0) {
    step = 1;
  } else if (button === "B" && step === 1) {
    step = 2;
  } else if (button === "C" && step === 2) {
    console.error("unlocked");
    step = 0;
  } else {
    step = 0;
  }
}
```

The page unlocks when A, B and C are pressed in that order, and any other press starts over. Taking each branch of the `if` for the first time reaches a new edge, and the deeper branches are taken only after the right presses. The unlocking also writes to the console, so `noConsoleErrors` fails when Bombadil finds it.

You can find the page, with everything to run it, in [`examples/compose/bombadil-antithesis-lock`](https://github.com/testflows/Machine/tree/main/examples/compose/bombadil-antithesis-lock). It is built the same way as the browser example of Part 2, and we created a run, `lock`, from its disk:

```
$ cd examples/compose/bombadil-antithesis-lock
$ docker compose build
$ machine disks build --compose . bombadil-antithesis-lock
$ machine create lock --disk bombadil-antithesis-lock --cpus 2 --mem 3072
```

[What Happens When Bombadil Finds libvoidstar?](/blog/what-happens-when-bombadil-finds-libvoidstar/) (Part 1) showed that `machine run <run> --until coverage=+1` runs until the next new edge. So we ran the page one new edge at a time, each run bounded at 90 seconds of machine time:

```
$ machine run lock --until coverage=+1 --within 90s
✔ Stopped at new edge 1, in tid 403
$ machine run lock --until coverage=+1 --within 90s
✔ Stopped at new edge 2, in tid 403
...
```

The run stopped 14 times. The 15th time it found no new edge: Bombadil exited after its 60 seconds, and the machine halted.

Two of the 14 came with the first page, before Bombadil acted. Matching the others to the action before each, only three were steps into the lock: the first A, the first B after it, and the opening, at Bombadil's 52nd action. The rest came from wrong presses, because Bombadil numbers an edge by the pair of blocks the script went between, so the same branch reached from a new place is a new edge too:

<figure class="post-figure">
<svg viewBox="0 0 760 290" role="img" aria-labelledby="cv-title cv-desc" style="width:100%;height:auto;max-width:760px;display:block;margin:0 auto;font-family:inherit">
<title id="cv-title">New edges of the lock page over Bombadil's actions</title>
<desc id="cv-desc">The run lock reached 14 new edges in 201 actions. Two came with the first page, and six more in the first 8 actions, including the first A at step 0, edge 3, and the first B at step 1, edge 8. Edges 9 and 10 came at actions 10 and 15. Then nothing new until action 52, when the lock opened, edge 11. Edges 12 to 14 came by action 67, and none in the last 134 actions.</desc>
<style>.cv-g{stroke:currentColor;stroke-opacity:.12;stroke-width:1}.cv-a{stroke:currentColor;stroke-opacity:.45;stroke-width:1}.cv-l{fill:none;stroke:var(--tf-cta);stroke-width:2;stroke-linejoin:round}.cv-d{fill:var(--tf-cta)}.cv-m{fill:var(--tf-bg,#fff);stroke:var(--tf-cta);stroke-width:2}.cv-k{fill:currentColor;fill-opacity:.65;font-size:11.5px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}.cv-t{fill:currentColor;font-size:12.5px}.cv-s{fill:currentColor;fill-opacity:.65;font-size:12px;font-style:italic}.cv-b{fill:currentColor;fill-opacity:.06}</style>
<rect class="cv-b" x="115.5" y="40" width="112.3" height="200"/>
<text class="cv-s" x="171.7" y="56" text-anchor="middle">36 actions, nothing new</text>
<path class="cv-g" d="M70,240.0 H680"/><text class="cv-k" x="60" y="244.0" text-anchor="end">0</text>
<path class="cv-g" d="M70,168.6 H680"/><text class="cv-k" x="60" y="172.6" text-anchor="end">5</text>
<path class="cv-g" d="M70,97.1 H680"/><text class="cv-k" x="60" y="101.1" text-anchor="end">10</text>
<path class="cv-g" d="M70,40.0 H680"/><text class="cv-k" x="60" y="44.0" text-anchor="end">14</text>
<text class="cv-k" x="70.0" y="258" text-anchor="middle">0</text>
<text class="cv-k" x="221.7" y="258" text-anchor="middle">50</text>
<text class="cv-k" x="373.5" y="258" text-anchor="middle">100</text>
<text class="cv-k" x="525.2" y="258" text-anchor="middle">150</text>
<text class="cv-k" x="677.0" y="258" text-anchor="middle">200</text>
<path class="cv-a" d="M70,240 H680"/>
<text class="cv-k" x="680" y="276" text-anchor="end">actions</text><text class="cv-k" x="20" y="30">new edges</text>
<path class="cv-l" d="M70.0,211.4 H73.0 V197.1 H76.1 V154.3 H79.1 V140.0 H94.3 V125.7 H100.3 V111.4 H115.5 V97.1 H227.8 V82.9 H230.8 V68.6 H243.0 V54.3 H273.3 V40.0 H680.0"/>
<circle class="cv-d" cx="70.0" cy="211.4" r="3"><title>Edge 2 at action 0</title></circle>
<circle class="cv-m" cx="73.0" cy="197.1" r="5"><title>Edge 3 at action 1</title></circle>
<circle class="cv-d" cx="76.1" cy="154.3" r="3"><title>Edge 6 at action 2</title></circle>
<circle class="cv-d" cx="79.1" cy="140.0" r="3"><title>Edge 7 at action 3</title></circle>
<circle class="cv-m" cx="94.3" cy="125.7" r="5"><title>Edge 8 at action 8</title></circle>
<circle class="cv-d" cx="100.3" cy="111.4" r="3"><title>Edge 9 at action 10</title></circle>
<circle class="cv-d" cx="115.5" cy="97.1" r="3"><title>Edge 10 at action 15</title></circle>
<circle class="cv-m" cx="227.8" cy="82.9" r="5"><title>Edge 11 at action 52</title></circle>
<circle class="cv-d" cx="230.8" cy="68.6" r="3"><title>Edge 12 at action 53</title></circle>
<circle class="cv-d" cx="243.0" cy="54.3" r="3"><title>Edge 13 at action 57</title></circle>
<circle class="cv-d" cx="273.3" cy="40.0" r="3"><title>Edge 14 at action 67</title></circle>
<text class="cv-t" x="87.0" y="201.1" text-anchor="start">first A at step 0</text>
<text class="cv-t" x="108.3" y="129.7" text-anchor="start">first B at step 1</text>
<text class="cv-t" x="239.8" y="86.9" text-anchor="start">the lock opens</text>
</svg>
<figcaption>The new edges of the run <code>lock</code>, one step for each, against the actions Bombadil took. The first two came with the first page. The three hollow markers are the first time each branch into the lock was taken, and the other steps are wrong presses reached from new places in the script.</figcaption>
</figure>

Most new edges came early, and after action 67 Bombadil found nothing new for the rest of the run. The edges tell us when something new happened, but not where the lock was: the state of the lock and the coverage of its code are two different things, and a new edge does not mean the lock is any closer to opening. For that, here is the lock as a state machine, with all 201 actions of the run drawn on it:

<figure class="post-figure">
<svg viewBox="0 0 760 300" role="img" aria-labelledby="ls-title ls-desc" style="width:100%;height:auto;max-width:760px;display:block;margin:0 auto;font-family:inherit">
<title id="ls-title">The lock's states and how often Bombadil moved between them</title>
<desc id="ls-desc">Three states, step 0, step 1 and step 2, and the unlocking. In the run lock, Bombadil pressed A at step 0 46 times, B at step 1 17 times and C at step 2 6 times, opening the lock. It went back from step 1 to step 0 29 times and from step 2 to step 0 11 times, and stayed at step 0 91 times. The first A at step 0 was edge 3, the first B at step 1 edge 8, and the first opening edge 11.</desc>
<defs><marker id="ls-ah" viewBox="0 0 10 10" refX="8" refY="5" markerUnits="userSpaceOnUse" markerWidth="11" markerHeight="11" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--tf-cta)"/></marker><marker id="ls-ab" viewBox="0 0 10 10" refX="8" refY="5" markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="currentColor" fill-opacity=".5"/></marker></defs>
<style>.ls-n{fill:currentColor;fill-opacity:.06;stroke:currentColor;stroke-opacity:.5;stroke-width:1.4}.ls-u{fill:var(--tf-cta);fill-opacity:.15;stroke:var(--tf-cta);stroke-width:1.6}.ls-f{fill:none;stroke:var(--tf-cta);stroke-linecap:round}.ls-b{fill:none;stroke:currentColor;stroke-opacity:.45;stroke-linecap:round}.ls-h{fill:currentColor;font-size:15px;font-weight:700}.ls-t{fill:currentColor;font-size:12.5px}.ls-k{fill:currentColor;fill-opacity:.65;font-size:11.5px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}.ls-s{fill:currentColor;fill-opacity:.65;font-size:12px;font-style:italic}</style>
<circle class="ls-n" cx="110" cy="150" r="34"/><text class="ls-h" x="110" y="148" text-anchor="middle">step 0</text>
<circle class="ls-n" cx="300" cy="150" r="34"/><text class="ls-h" x="300" y="148" text-anchor="middle">step 1</text>
<circle class="ls-n" cx="490" cy="150" r="34"/><text class="ls-h" x="490" y="148" text-anchor="middle">step 2</text>
<rect class="ls-u" x="618" y="126" width="104" height="48" rx="10"/><text class="ls-h" x="670" y="155" text-anchor="middle">unlocked</text>
<g><title>A: 46 times; first taken at edge 3</title><path class="ls-f" d="M148,150 H258" stroke-width="4.6" marker-end="url(#ls-ah)"/></g>
<text class="ls-t" x="203.0" y="136" text-anchor="middle">A · 46</text><text class="ls-k" x="203.0" y="174" text-anchor="middle">edge 3</text>
<g><title>B: 17 times; first taken at edge 8</title><path class="ls-f" d="M338,150 H448" stroke-width="3.3" marker-end="url(#ls-ah)"/></g>
<text class="ls-t" x="393.0" y="136" text-anchor="middle">B · 17</text><text class="ls-k" x="393.0" y="174" text-anchor="middle">edge 8</text>
<g><title>C: 6 times; first taken at edge 11</title><path class="ls-f" d="M528,150 H610" stroke-width="2.4" marker-end="url(#ls-ah)"/></g>
<text class="ls-t" x="569.0" y="136" text-anchor="middle">C · 6</text><text class="ls-k" x="569.0" y="174" text-anchor="middle">edge 11</text>
<g><title>Back to step 0 from step 1, a wrong press or a reload: 29 times</title><path class="ls-b" d="M300,184 C300,244 162,242 122,186" stroke-width="3.9" marker-end="url(#ls-ab)"/></g>
<g><title>Back to step 0 from step 2, a wrong press or a reload: 11 times</title><path class="ls-b" d="M490,184 C490,279 162,277 122,186" stroke-width="2.9" marker-end="url(#ls-ab)"/></g>
<path class="ls-b" d="M670,174 C670,300 170,300 134,184" stroke-width="1.2" stroke-dasharray="5 4" marker-end="url(#ls-ab)"/>
<text class="ls-s" x="390" y="282" text-anchor="middle">a wrong press or a reload starts over; so does opening the lock</text>
<text class="ls-k" x="236" y="214" text-anchor="middle">29</text><text class="ls-k" x="380" y="243" text-anchor="middle">11</text>
<g><title>Stayed at step 0, a wrong press, a reload or a wait: 91 times</title><path class="ls-b" d="M94,118 C60,40 160,40 126,118" stroke-width="6.0" marker-end="url(#ls-ab)"/></g>
<text class="ls-t" x="110" y="54" text-anchor="middle">stays at 0 · 91</text>
<g><title>Stayed at step 2, a wait: 1 time</title><path class="ls-b" d="M474,117 C452,62 528,62 506,117" stroke-width="1.2" marker-end="url(#ls-ab)"/></g><text class="ls-t" x="490" y="56" text-anchor="middle">wait · 1</text>
</svg>
<figcaption>The lock as a state machine, with the 201 actions of the run <code>lock</code> drawn on it. An arrow is thicker the more often Bombadil took it. Under each forward arrow is the new edge recorded the first time that branch was taken. Unlocked is an outcome, not a state the script keeps: it starts over right after.</figcaption>
</figure>

The lock opened six times in the run. But most actions left it at step 0 or sent it back there: on a lock that starts over at any wrong press, each step forward is easily undone.

Where should a new branch start, then? The last new edge before the lock first opened, `coverage:10`, came from a wrong press, so there the lock is back at step 0. The point closest to opening the lock is `coverage:8`, right after the first B at step 1, where the lock is at step 2. We forked five branches with different seeds there, five more at the beginning to compare, and counted the actions each one needed to open the lock:

```
$ machine fork lock --at coverage:8 --name coverage8-seed1
$ machine decisions lock/coverage8-seed1 seed 1
$ machine run lock/coverage8-seed1 --within 90s
```

These branches carry on from where they start for the rest of Bombadil's 60 seconds. From `coverage:8`, they needed 8 to 95 actions to open the lock, 49 on average, and from the beginning, 10 to 82, 28 on average. With so few branches, that does not show `coverage:8` to be worse, but it shows no head start either.

The odds explain why. The lock is three presses deep, with one right button of three at each step. With Bombadil's weights, about 3 actions in 10 are a press of the right button. If a wrong press or a reload starts the lock over and a wait changes nothing, opening it from the beginning takes about 50 actions on average, which we computed from the probabilities of Bombadil's actions on this page with [`odds.py`](https://github.com/testflows/Machine/blob/main/examples/compose/bombadil-antithesis-lock/odds.py) in the example. From step 2, only one press is left. But a branch that carries on opens the lock right away only about 3 times in 10. Almost every other action takes it back to step 0, where it again needs about 50, which comes to about 36 actions on average from step 2.

With only five branches in each group and results spread from under 10 to over 80 actions, we could not establish the expected difference of about 14 actions. Nor were the groups independent: branches with the same seed shared their picks from the same count on, and seed 5 opened the lock at the same event from both points.

On a lock that loses its progress so easily, a point like `coverage:8` is worth returning to rather than continuing from. If every branch from `coverage:8` takes a single action, and we go back to `coverage:8` after each miss, each try opens the lock with a probability of about 0.3, so we would expect to need just over three tries on average. We ran ten such tries, each until three more events:

```
$ machine fork lock --at coverage:8 --name try-seed6
$ machine decisions lock/try-seed6 seed 6
$ machine run lock/try-seed6 --until 'events=+3' --within 20s
```

The first press decided each try. In the misses, Bombadil also took a second action before the run stopped, which from step 0 could not open the lock, so a catchpoint at the next pick would have kept each try to exactly one action. Only one of the ten opened the lock, unlucky for 30 percent but not rare, and it was the third try: five actions beyond `coverage:8`, against about 50 expected from the beginning. Actions are not the whole cost, though. Each try took about 20 seconds of real time to fork, restore and run, while Bombadil takes about 15 seconds of the machine's time for 50 actions, and in our runs, not much more than that in real time. So on a lock of three letters, returning is not faster than letting Bombadil run. It pays off as the lock gets deeper.

In short, the new edges told us where Bombadil had been, and `coverage:8` is the closest it had come to the opening. Once we had reached `coverage:8`, returning there turned about 50 expected actions from the beginning into a few additional tries, but each try was still a roll of the dice. At `coverage:8`, we do not need to roll at all. We can choose the next press, and a catchpoint lets us do exactly that.

On this page, one pick chooses both the action and the button: Bombadil splits the click's share of the range among the three buttons, and after a click, a pick below approximately 0.300 clicks C. Because we knew the code, we answered the next pick with C. Without knowing it, we would try all three, which is what the next experiment does. We forked once more at `coverage:8`, stopped at the next pick and answered it with 0.15:

```
$ machine fork lock --at coverage:8 --name open
$ machine catch lock/open add random antithesis/bombadil+0xad6acc/5473517a0bc6e308
$ machine run lock/open
✔ Stopped at catchpoint 1: random, in tid 403
$ machine decisions lock/open add random antithesis/bombadil+0xad6acc/5473517a0bc6e308 \
    --values 2767011611056432640
$ machine catch lock/open delete 1
$ machine run lock/open --until coverage=+1
✔ Stopped at new edge 9, in tid 403
```

A branch counts its own new edges, so the unlocking branch was this one's ninth, and with it `noConsoleErrors` failed with the message `unlocked`. One action, and the lock was open. Here are all the ways of using a new edge together:

<figure class="post-figure">
<svg viewBox="0 0 760 248" role="img" aria-labelledby="op-title op-desc" style="width:100%;height:auto;max-width:760px;display:block;margin:0 auto;font-family:inherit">
<title id="op-title">Actions until the lock opened, by how the branches were used</title>
<desc id="op-desc">Continuing for 60 seconds from the beginning, five seeds needed 10, 16, 82, 13, 19 actions; about 50 expected. From coverage:8, with the lock at step 2: 57, 8, 74, 95, 11; about 36 expected. Returning to coverage:8 after each miss, the third try opened it, five actions in all; about 3.3 expected at one action a try. Choosing the press at coverage:8 with a catchpoint, 1 action.</desc>
<style>.op-g{stroke:currentColor;stroke-opacity:.12;stroke-width:1}.op-e{stroke:currentColor;stroke-opacity:.7;stroke-width:2}.op-d{fill:var(--tf-cta);stroke:var(--tf-bg,#fff);stroke-width:2}.op-c{fill:var(--tf-bg,#fff);stroke:var(--tf-cta);stroke-width:2.2}.op-t{fill:currentColor;font-size:12.5px}.op-s{fill:currentColor;fill-opacity:.65;font-size:12px;font-style:italic}.op-k{fill:currentColor;fill-opacity:.65;font-size:11.5px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}.op-n{fill:currentColor;fill-opacity:.7;font-size:10.5px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}</style>
<path class="op-g" d="M230.0,30 V196"/><text class="op-k" x="230.0" y="213" text-anchor="middle">0</text>
<path class="op-g" d="M352.5,30 V196"/><text class="op-k" x="352.5" y="213" text-anchor="middle">25</text>
<path class="op-g" d="M475.0,30 V196"/><text class="op-k" x="475.0" y="213" text-anchor="middle">50</text>
<path class="op-g" d="M597.5,30 V196"/><text class="op-k" x="597.5" y="213" text-anchor="middle">75</text>
<path class="op-g" d="M720.0,30 V196"/><text class="op-k" x="720.0" y="213" text-anchor="middle">100</text>
<text class="op-k" x="720.0" y="231" text-anchor="end">actions until the lock opened</text>
<path class="op-e" d="M524.0,20 v10"/><text class="op-s" x="532.0" y="29">expected from the odds</text>
<text class="op-t" x="20" y="56">continue from the beginning</text>
<g><title>Expected from the odds: about 50.1 actions</title><path class="op-e" d="M475.5,41 V63"/></g>
<g><title>continue from the beginning, seed 1: 10 actions</title><circle class="op-d" cx="279.0" cy="52" r="6"/><text class="op-n" x="279.0" y="42" text-anchor="middle">1</text></g>
<g><title>continue from the beginning, seed 2: 16 actions</title><circle class="op-d" cx="308.4" cy="52" r="6"/><text class="op-n" x="308.4" y="42" text-anchor="middle">2</text></g>
<g><title>continue from the beginning, seed 3: 82 actions</title><circle class="op-d" cx="631.8" cy="52" r="6"/><text class="op-n" x="631.8" y="42" text-anchor="middle">3</text></g>
<g><title>continue from the beginning, seed 4: 13 actions</title><circle class="op-d" cx="293.7" cy="52" r="6"/><text class="op-n" x="293.7" y="42" text-anchor="middle">4</text></g>
<g><title>continue from the beginning, seed 5: 19 actions</title><circle class="op-d" cx="323.1" cy="52" r="6"/><text class="op-n" x="323.1" y="42" text-anchor="middle">5</text></g>
<text class="op-t" x="20" y="98">continue from coverage:8</text>
<g><title>Expected from the odds: about 35.9 actions</title><path class="op-e" d="M405.9,83 V105"/></g>
<g><title>continue from coverage:8, seed 1: 57 actions</title><circle class="op-d" cx="509.3" cy="94" r="6"/><text class="op-n" x="509.3" y="84" text-anchor="middle">1</text></g>
<g><title>continue from coverage:8, seed 2: 8 actions</title><circle class="op-d" cx="269.2" cy="94" r="6"/><text class="op-n" x="269.2" y="84" text-anchor="middle">2</text></g>
<g><title>continue from coverage:8, seed 3: 74 actions</title><circle class="op-d" cx="592.6" cy="94" r="6"/><text class="op-n" x="592.6" y="84" text-anchor="middle">3</text></g>
<g><title>continue from coverage:8, seed 4: 95 actions</title><circle class="op-d" cx="695.5" cy="94" r="6"/><text class="op-n" x="695.5" y="84" text-anchor="middle">4</text></g>
<g><title>continue from coverage:8, seed 5: 11 actions</title><circle class="op-d" cx="283.9" cy="94" r="6"/><text class="op-n" x="283.9" y="84" text-anchor="middle">5</text></g>
<text class="op-t" x="20" y="140">return to coverage:8</text>
<g><title>Expected from the odds: about 3.3 actions</title><path class="op-e" d="M246.2,125 V147"/></g>
<g><title>Returning to coverage:8 after each miss: the third try opened the lock, five actions in all</title><circle class="op-d" cx="254.5" cy="136" r="6"/><text class="op-s" x="268.5" y="140">the third try, five actions</text></g>
<text class="op-t" x="20" y="182">choose at coverage:8</text>
<g><title>Choosing the press takes one action</title><path class="op-e" d="M234.9,167 V189"/></g>
<g><title>The next press chosen with a catchpoint: 1 action</title><circle class="op-c" cx="234.9" cy="178" r="6"/><text class="op-s" x="248.9" y="182">C chosen at the next pick</text></g>
</svg>
<figcaption>Actions until the lock first opened, by how a branch was used. The first two rows carry on for the rest of Bombadil's 60 seconds, five seeds each, with the seed over each dot. The dark tick on each row is the number of actions the odds lead us to expect, at one action a try for the third row.</figcaption>
</figure>

### Twelve letters instead of three

Three letters are easy for Bombadil on its own. To see how far this goes, we gave the same page a twelve-letter code, `BCAACBBACABC`. The example's `lock.py` writes the page for any code, with a branch of its own for each letter, and the code is a build argument. We wrote the check out one branch per letter on purpose, so that each step leaves an edge of its own. Written as a loop over the code, or as a single comparison of the whole code, the right letters would not each get an edge of their own, and the new edges would no longer show each step of progress:

```
$ CODE=BCAACBBACABC docker compose build
$ machine disks build --compose . bombadil-antithesis-lock-12
$ machine create lock12 --disk bombadil-antithesis-lock-12 --cpus 2 --mem 3072
```

Now there are 531,441 ways to press twelve buttons, and one of them opens the lock. By the same calculation, with nothing to guide it, Bombadil would need about 2.4 million actions on average to open it on its own. Run on a laptop with Docker Compose, the way anyone would run it, Bombadil takes about 27 actions a second with all 16 threads, so that is about a day, if we let Bombadil go on past its 60-second limit. We did not wait that long, but we did measure how fast Bombadil runs on a laptop and in Machine in [How Fast Can Bombadil Run in a Deterministic Hypervisor?](/blog/how-fast-can-bombadil-run-in-a-deterministic-hypervisor/)

Instead, we searched for the code one letter at a time. We stopped the run at Bombadil's first pick with a catchpoint, and forked three branches from the entry where it stopped, one for each button, each answering the pick with a one-value rule. A branch keeps its parent's catchpoint, so each one stopped at its own next pick.

To tell which button was right, we did not look for more new edges but for different ones. This relies on how the lock is built: at each step, exactly one of the three presses advances it, and the other two fall into the same `else`. In the coverage Bombadil reported for this page, the two wrong presses reached the same new edges, and the right press reached different ones, sometimes fewer. The three branches share all their history and differ only in the answer to one pick, so we compared the sets of newly discovered edge IDs each one reported after its press. Without knowing how the lock is built, a press with edges of its own could just as well be a new failure, or a reset by another path. The branch that differed from the other two became the point to search the next letter from:

```
$ machine catch lock12 add random antithesis/bombadil+0xad6acc/5473517a0bc6e308
$ machine run lock12
✔ Stopped at catchpoint 1: random, in tid 423
$ machine stop lock12
$ machine state lock12
  vtime: 19.697489302s+3  entry: 103928
$ machine fork lock12 --at '#103928' --name 1c
$ machine decisions lock12/1c add random antithesis/bombadil+0xad6acc/5473517a0bc6e308 \
    --values 2767011611056432640
$ machine run lock12/1c --within 30s
✔ Stopped at catchpoint 1: random, in tid 423
```

Thirty-six branches later, one action each, the search had spelled out the code, `BCAACBBACABC`, and the last branch failed `noConsoleErrors` with the message `unlocked`. The search script, [`search.py`](https://github.com/testflows/Machine/blob/main/examples/compose/bombadil-antithesis-lock/search.py) in the example, was not given the code. What it knew was how to tell a right press from a wrong one by comparing the coverage of the three branches. It ran the same commands we typed, at about 13 seconds of real time a branch, eight minutes in all once the run had reached its first pick, most of it spent forking and starting branches. Both times are real time: about a day for Bombadil on its own, and eight minutes for the search.

We ran the script again on a second, fresh run of the same lock, `lock12b`, and it found the same code. Here is its output, the button it kept at each letter and the new edges that set that branch apart:

```
$ python3 search.py lock12b
letter 1: B, new edges [33428]
letter 2: C, new edges [21386, 51912]
letter 3: A, new edges [20426, 32524, 44810]
...
letter 11: B, new edges [13000, 13833, 61706]
letter 12: C, new edges [4744, 6474, 63627]
code: BCAACBBACABC
```

At each letter, we tried all three possible presses and used their coverage to decide which branch to follow, then did the same one letter deeper. Once the coverage told us which press advances the lock, there was no need to explore the other paths. Branching itself does not prescribe a search strategy: a tree can be explored breadth-first, depth-first, or, as here, by choosing which branch to follow from what we observe.

What forking does not change is the size of the tree. What kept our search small was a signal of progress: which press differed from the other two told us which branch to keep. Instead of a tree with 531,441 paths to its last level, we explored 36 one-action branches.

## What we learned

So what have we learned by trying all three ways of exploring?

Walking one action at a time let us decide each action as Bombadil asked for it, and forking many reseeded branches showed how little a seed decides on this page. New coverage told us where Bombadil had been. On a lock that loses its progress so easily, the deepest point was worth returning to rather than continuing from, and there a catchpoint let us choose the next step instead of rolling for it. With a catchpoint at each letter, and the coverage of three sibling branches to tell the right press from the wrong ones, the same tools opened a twelve-letter lock in 36 one-action branches, where by our estimate Bombadil on its own would need about 2.4 million actions.

Being able to return to any point in a run does not tell us which point is worth returning to. For that, we need some way of recognizing progress. In our lock, the difference between the coverage of the right and the wrong presses gave us one. In another program, it might be an event, a property result, or something else the program tells us about its state. Branching does not shrink the tree. What we can recognize as progress decides how much of it we have to explore.

In a real program, we cannot expect to explore every path. Nor can we expect one way of exploring to be the right one at every point in a run. At one point, we may want to go deeper, at another, to return and explore more broadly. Coverage may tell us where to look, reading the code may tell us what to try, and sometimes we may want to take the wheel ourselves. What matters is that we can do all of these from the same recorded execution.

That is possible because we built each way of exploring from the same primitives as in Part 2: decisions, events and coverage, which come through the library, and branching, which Machine's deterministic hypervisor provides. What changes is who chooses, and when. We chose how to answer each pick in the first way, the seed chose in the second, and in the third, the program's own coverage told us where to stand. None of it needed a change to Bombadil or its specification, and every branch started from a point of a recorded run.

<div style="text-align: center; margin-bottom: 1.5rem">
<img alt="Bombadil in a blue robe and feathered hat, pondering glowing paths that wind up a hillside to many lit doors" style="width: 60%; display: block; margin: 0 auto 0.5rem" src="/images/many-paths-from-one-run-exploring-bombadils-choices-paths.jpg">
<em>Bombadil stood where the paths divided and could not choose. So he took them all: he walked one himself, sent his seeds down the others, and followed the ones that led to new doors.</em>
</div>

## What's next

The choice between these three ways is itself a strategy we can write down: follow the new edges to find where to stand, return there after every miss, and stop at a catchpoint where the next decision matters. The script that searched the twelve-letter lock followed one such strategy, fixed in advance, and a program written with our [Python SDK](/docs/machine/python-sdk/) can do the same, because it can do everything we did here: fork a run, set seeds and rules, and read the decisions, events and coverage of each branch. An AI agent can use the same commands we typed, but instead of following a strategy fixed in advance, it could choose and adapt its strategy as it goes. That is what we want to try in a later part: give an agent these commands and see how it explores.

As always, if you have Bombadil specifications, or any program built with an Antithesis SDK, we'd love to work with you to get it running in Machine. You can [sign up](/machine/portal/signup/) for free, and for a bigger session, just drop us a note at [contact@testflows.com](mailto:contact@testflows.com).
