---
post: true
title: "Taking the Wheel: Steering Bombadil Through libvoidstar"
seo_title: "Taking the Wheel: Steering Bombadil Through libvoidstar"
description: "Part 2: we go back to a state before a failure, answer two of Bombadil's decisions differently through libvoidstar in TestFlows Machine, and steer it."
date: 2026-12-06 10:01:00
author: Vitaliy Zakaznikov
tags: [Case studies, Deterministic simulation]
keywords: Bombadil, property-based testing, browser testing, Antithesis SDK, libvoidstar, decisions, rules, catchpoints, branching, steering exploration, deterministic simulation testing, DST, deterministic hypervisor, TestFlows Machine
card_art: _card_art/taking-the-wheel-steering-bombadil-through-libvoidstar.jpg
icon: fas fa-glasses pt-5 pb-5
---

In [What Happens When Bombadil Finds libvoidstar?](/blog/what-happens-when-bombadil-finds-libvoidstar/), the first part of this two-part series, we looked at what the run records once [Bombadil](https://github.com/antithesishq/bombadil) finds the `libvoidstar.so` library. Every random value Bombadil asks for is a decision at a site, a request we call a draw, and the value the machine returns for it is the decision's answer. Every state boundary and property result is an event, and every new edge in a web page's script is coverage. Each of these records is a point in the run that we can branch from. In the terminal examples, we also found the one site at which Bombadil picks its next action. Now we want to use all of this to steer Bombadil's exploration: go back to a point where it is about to pick an action, answer that decision differently, and see where the run goes.<!-- more -->

For our steering example, we will use a small web page from Bombadil's own [integration tests](https://github.com/antithesishq/bombadil/tree/v0.8.0/lib/bombadil-browser-integration-tests/tests), which provides us with coverage and a failure to steer around. And as before, we run everything inside [TestFlows Machine](/machine/) without changing Bombadil or its specifications.

## From watching to controlling

So how can we move from watching to controlling and steering Bombadil's exploration? Say Bombadil has just captured a page and is about to pick its next action. We can branch from that state and see what happens if it gets different random values. The simplest way to do that is to change the branch's seed. For example, if we call the branch `reseeded`, we can give it the seed 7:

```
$ machine decisions reseeded seed 7
```

This changes the default stream of every site from that point on. But what if we already know which action we want Bombadil to take? Rather than trying different seeds until it happens to pick that action, we can add a rule that answers the decision at the site we are interested in. The rule supplies a list of values in order, optionally skipping a number of decisions first (`--after`) or matching only a particular program or task (`--in`). Once the list is exhausted, that rule no longer matches and, in the absence of another matching rule, the site's default stream takes over. We will do just that in the browser example that we picked.

We can even wait for Bombadil to request a random value before deciding what that value should be. For this we can use a catchpoint. A catchpoint stops the run right at the point of the request. For example, here is how to catch the next random draw at a specific site that we identified in the browser run:

```
$ machine catch page add random antithesis/bombadil+0xad6acc/5473517a0bc6e308
```

When the catchpoint is hit, the run stops, and we can add a rule to answer the pending request for a random value (the decision). If we are more interested in what Bombadil finds than in what it asks, we can stop at events and new edges too, using the `catch add event` and `catch add coverage` commands.

And everything is recorded. The run log keeps each seed and each rule at the point it was given, so a replay answers every decision the same way, and a branch inherits the seed and rules in effect at the point from which it branches. So any changes we make affect only our current branch.

## Using the browser example

The terminal examples that we used in Part 1 told us that we can distinguish the draws that pick actions from the draws that supply their parameters. Now we needed an example where we could use that distinction to change the course of a test and see what happens to a property. It would also be nice to see coverage at the same time. For this we decided to use Bombadil's own [`console-error`](https://github.com/antithesishq/bombadil/tree/v0.8.0/lib/bombadil-browser-integration-tests/tests/console-error) integration test page. This test page has only one button, and a script that writes `oh no you pressed too much` to the console on the third click. Bombadil checks it with its default properties, one of which is `noConsoleErrors`. With such a small page, it should be easy to see how a change in the choice of action affects the test.

The page is served over HTTP by a second Compose service, and Bombadil runs from Antithesis's `antithesishq/bombadil` image, which includes the Chromium browser. You can find this example in [`examples/compose/bombadil-antithesis-browser`](https://github.com/testflows/Machine/tree/main/examples/compose/bombadil-antithesis-browser).

Chromium needs plenty of memory, so we gave the machine 3 GB and created a session of 2 vCPUs and 4 GB to hold it:

```
$ machine sessions create bombadil --cpus 2 --mem 4G
$ cd examples/compose/bombadil-antithesis-browser
$ docker compose build
$ machine disks build --compose . bombadil-antithesis-browser
$ machine create page --disk bombadil-antithesis-browser --cpus 2 --mem 3072
$ machine run page --until 'console~console-error exited' --within 10m
```

Although Bombadil found the violation on its third click, it ran for 60 seconds before eventually exiting with code 2. The run recorded 778 decisions, 281 events and 4 new edges.

### Decisions

Let's first look at the decisions of the run:

```
$ machine decisions page
seed:       0
recorded:   yes
decisions:  778
off:        none
intercept:  off
events:     281
coverage:   4
rules:      none
```

The seed is 0 and there are no rules, so every answer came from the default stream. The run recorded the values, so a replay gives Bombadil exactly the same ones. To change the choice of action on a branch, we first need to find the site responsible for that choice. We can do this using the `machine decisions sites` command:

```
$ machine decisions page sites
SITE                                           DECISIONS  PROGRAM                                                                  CONTAINER      OPTIONS
antithesis/bombadil+0xad6acc/5473517a0bc6e308        274  /nix/store/ii9fkhfwc1ac6ws0phz4sl5hnsgg5ckq-bombadil-0.8.0/bin/bombadil  compose-app-1  -
antithesis/bombadil+0xaebc36/09d4f1fc90dec0b9        252  /nix/store/ii9fkhfwc1ac6ws0phz4sl5hnsgg5ckq-bombadil-0.8.0/bin/bombadil  compose-app-1  -
antithesis/bombadil+0xaebc36/784f0dd74ac97035        252  /nix/store/ii9fkhfwc1ac6ws0phz4sl5hnsgg5ckq-bombadil-0.8.0/bin/bombadil  compose-app-1  -
Showing 3/3
```

As we can see above, there are only three sites. One site draws once for every action Bombadil takes: it picks the action. Here it is the first site in the table, `antithesis/bombadil+0xad6acc/5473517a0bc6e308`. The other two sites share a call location in Bombadil but are reached by two different call paths. Each draws once for every click, 252 times. A reload or a wait takes no additional draws beyond the pick. So for our example, Bombadil took 274 actions, 252 of them clicks. Not too surprising for a page with one button.

### Events

Now that we have found the site at which we can change the choice of action, let's see where in the run the property failed and where we could branch before the failure.

Using the `machine events` command, we can see that each default property passes first, and then `noConsoleErrors` fails at `events:10`. Between them are state boundary events, one for each state Bombadil captured:

```
$ machine events page
ENTRIES  SOURCE          LINE  TGID  TID  COMM      KEY                     EVENT
66665    /output/events  1      388  388  bombadil  antithesis_sdk          {"language":{"name":"Rust","version":"1.98.0"}...
99114    /output/events  2      388  388  bombadil  machine_state_boundary  {}
99615    /output/events  3      388  388  bombadil  antithesis_assert       passed noHttpErrorCodes
99617    /output/events  4      388  388  bombadil  antithesis_assert       passed noUncaughtExceptions
99621    /output/events  5      388  388  bombadil  antithesis_assert       passed noUnhandledPromiseRejections
99625    /output/events  6      388  388  bombadil  antithesis_assert       passed noConsoleErrors
103328   /output/events  7      388  388  bombadil  machine_state_boundary  {}
105574   /output/events  8      388  388  bombadil  machine_state_boundary  {}
107501   /output/events  9      388  388  bombadil  machine_state_boundary  {}
107793   /output/events  10     388  388  bombadil  antithesis_assert       failed noConsoleErrors
109809   /output/events  11     388  388  bombadil  machine_state_boundary  {}
112394   /output/events  12     388  388  bombadil  machine_state_boundary  {}
...
```

Reading the output above in order, the events tell the story of the first few moments of the test:

1. The SDK announces itself.
2. Bombadil captures the first page, at `events:2`, and every property passes.
3. Three clicks later, at the fourth state, `noConsoleErrors` fails.
4. After that, only state boundaries appear in the event log.

The SDK reports only the first pass and the first failure of each property, and there are no new assertion outcomes in this run. So for our experiment, `events:2` is a very convenient place to branch because the page is there, but Bombadil has yet to pick its first action.

### Coverage

While the events tell us when the property failed, the coverage records show when during our run the script took new paths on the way to that failure. Here is the output of the `machine coverage` command:

```
$ machine coverage page
MODULE  KIND  EDGES  HIT  NAME
1       sdk   65536    4  bombadil.tsv
Showing 1/1
```

Bombadil reported four distinct edge identifiers from the page's script. Each coverage edge is a point in the run, `coverage:1` to `coverage:4`. To relate these points to the states and the failure we just saw in the event log, we can look at the entries at which Bombadil reported these edges:

```
$ machine output page --source coverage --wide
ENTRIES  SOURCE    LINE  OUTPUT
103328   coverage  1     {"edge_seq":1,"module":"bombadil.tsv","edge":54682,"edges":1,"tid":388,"tgid":388,"vcpu":1}
105574   coverage  2     {"edge_seq":2,"module":"bombadil.tsv","edge":48983,"edges":2,"tid":388,"tgid":388,"vcpu":1}
107501   coverage  3     {"edge_seq":3,"module":"bombadil.tsv","edge":42230,"edges":3,"tid":388,"tgid":388,"vcpu":1}
109809   coverage  4     {"edge_seq":4,"module":"bombadil.tsv","edge":10534,"edges":4,"tid":388,"tgid":388,"vcpu":1}
```

Notice that the four coverage entries match the entries of four state boundaries in the event log: `events:7`, `events:8`, `events:9` and `events:11`.

That is how Bombadil works! It reads the page's edge map when it captures a state, so the coverage of an action arrives with the state after it. Each of the first four actions brought a new coverage record. At the third click the page took the `if` for the first time, a new edge was reported at the resulting state (`events:9`), and the failure followed at `events:10`. After the fourth action, the other 270 actions brought no new coverage record.

We cannot name the code behind each edge from these numbers. Bombadil numbers an edge by a hash of the block the script left and the block it entered, the same way [AFL](https://github.com/google/AFL) (American Fuzzy Lop), the coverage-guided fuzzer, numbers its edges.

## Taking the wheel

We now have both things we need for our steering experiment: the site at which Bombadil picks its next action and a state from which we can branch before the failure. Since the page reports an error on the third click, we wanted to see whether we could get Bombadil to reload the page and then wait, rather than click the button a third time. To keep the experiment simple, we changed just two decisions.

However, knowing the site is not quite enough. We also need to know what values to give Bombadil at that site to make it pick a reload and a wait. Specifically, the decisions we want to change are the picks at the `antithesis/bombadil+0xad6acc/5473517a0bc6e308` site. The SDK turns a pick's 64-bit value into a number between 0 and 1, and Bombadil walks its weighted list of actions with it. On this page, with Bombadil's default weights, a click has a weight of 100, navigation a weight of 10 (only a reload is possible here), and a wait has a weight of 1. So a value below approximately 0.901 selects a click, a value between that and approximately 0.991 selects a reload, and anything higher selects a wait.

In the original run, the first four picks were 0.725, 0.753, 0.677 and 0.297. All four are below 0.901, so all four were clicks, and the `noConsoleErrors` property failed at `events:10`, right after the third click.

To leave the first two picks alone and change the third and fourth, we went back to the first state boundary (`events:2`) on a new branch and added a rule at the pick site. Using the `--after 2` option, the rule skips the first two picks at that site. For the rule's two values, we picked one number from each of the ranges above: 0.95, which falls between 0.901 and 0.991 and so selects a reload, and 0.995, which is above 0.991 and so selects a wait. The rule takes them as the 64-bit integers that correspond to these numbers.

We used the `machine go` command to branch and switch the machine onto the new branch without starting a second machine:

```
$ machine go page events:2 --name steered
$ machine decisions steered add random antithesis/bombadil+0xad6acc/5473517a0bc6e308 \
    --after 2 --values 17524406870024073216,18354510353341003776
✔ Added rule 1
$ machine run steered --until 'console~console-error exited' --within 10m
```

To have something to compare against, we went back to the same point on a second branch, which we named `again`, without the rule:

```
$ machine go steered events:2 --name again
$ machine run again --until 'console~console-error exited' --within 10m
```

Note that `again` is a branch of `steered`, but it does not have the rule. We added the rule after `events:2`, and a branch has only what its parent recorded up to the point it starts from.

Here are the two branches, side by side, showing the picks and events of each:

<figure class="post-figure">
<svg viewBox="0 0 760 220" role="img" aria-labelledby="st-title st-desc" style="width:100%;height:auto;max-width:760px;display:block;margin:0 auto;font-family:inherit">
<title id="st-title">Two branches from the same state, with and without a rule</title>
<desc id="st-desc">Both branches start at events:2, Bombadil's first state. The branch again, with no rule, clicks three times, with picks 0.725, 0.753 and 0.677, and noConsoleErrors fails at events:10. The branch steered has a rule that answers the third and fourth picks: it clicks twice, then reloads with pick 0.950 and waits with pick 0.995, both answered by the rule, then clicks three times with picks 0.639, 0.100 and 0.813, and noConsoleErrors fails at events:14.</desc>
<style>.st-fk{stroke:var(--tf-cta);stroke-width:1.5;stroke-dasharray:5 4}.st-c{fill:currentColor;fill-opacity:.06;stroke:currentColor;stroke-opacity:.45;stroke-width:1.2}.st-r{fill:var(--tf-cta);fill-opacity:.15;stroke:var(--tf-cta);stroke-width:1.5}.st-x{fill:currentColor;fill-opacity:.12;stroke:currentColor;stroke-opacity:.8;stroke-width:1.6}.st-t{fill:currentColor;font-size:13px;font-weight:600}.st-p{fill:currentColor;fill-opacity:.65;font-size:11.5px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}.st-h{fill:currentColor;font-size:15px;font-weight:700}.st-s{fill:currentColor;fill-opacity:.65;font-size:12px;font-style:italic}.st-k{fill:var(--tf-cta);font-size:12.5px;font-weight:600}</style>
<path class="st-fk" d="M150,40 V206"/><text class="st-k" x="150" y="30" text-anchor="middle">branch at events:2</text>
<text class="st-h" x="20" y="80">again</text><text class="st-s" x="20" y="97">no rule</text>
<rect class="st-c" x="165" y="63" width="60" height="34" rx="6"/><text class="st-t" x="195" y="84.5" text-anchor="middle">Click</text><text class="st-p" x="195" y="112" text-anchor="middle">#1 0.725</text>
<rect class="st-c" x="237" y="63" width="60" height="34" rx="6"/><text class="st-t" x="267" y="84.5" text-anchor="middle">Click</text><text class="st-p" x="267" y="112" text-anchor="middle">#4 0.753</text>
<rect class="st-c" x="309" y="63" width="60" height="34" rx="6"/><text class="st-t" x="339" y="84.5" text-anchor="middle">Click</text><text class="st-p" x="339" y="112" text-anchor="middle">#7 0.677</text>
<rect class="st-x" x="381" y="63" width="60" height="34" rx="6"/><text class="st-t" x="411" y="84.5" text-anchor="middle">failed</text><text class="st-p" x="411" y="112" text-anchor="middle">events:10</text>
<text class="st-h" x="20" y="168">steered</text><text class="st-s" x="20" y="185">rule on picks 3, 4</text>
<rect class="st-c" x="165" y="151" width="60" height="34" rx="6"/><text class="st-t" x="195" y="172.5" text-anchor="middle">Click</text><text class="st-p" x="195" y="200" text-anchor="middle">#1 0.725</text>
<rect class="st-c" x="237" y="151" width="60" height="34" rx="6"/><text class="st-t" x="267" y="172.5" text-anchor="middle">Click</text><text class="st-p" x="267" y="200" text-anchor="middle">#4 0.753</text>
<rect class="st-r" x="309" y="151" width="60" height="34" rx="6"/><text class="st-t" x="339" y="172.5" text-anchor="middle">Reload</text><text class="st-p" x="339" y="200" text-anchor="middle">#7 0.950</text>
<rect class="st-r" x="381" y="151" width="60" height="34" rx="6"/><text class="st-t" x="411" y="172.5" text-anchor="middle">Wait</text><text class="st-p" x="411" y="200" text-anchor="middle">#8 0.995</text>
<rect class="st-c" x="453" y="151" width="60" height="34" rx="6"/><text class="st-t" x="483" y="172.5" text-anchor="middle">Click</text><text class="st-p" x="483" y="200" text-anchor="middle">#9 0.639</text>
<rect class="st-c" x="525" y="151" width="60" height="34" rx="6"/><text class="st-t" x="555" y="172.5" text-anchor="middle">Click</text><text class="st-p" x="555" y="200" text-anchor="middle">#12 0.100</text>
<rect class="st-c" x="597" y="151" width="60" height="34" rx="6"/><text class="st-t" x="627" y="172.5" text-anchor="middle">Click</text><text class="st-p" x="627" y="200" text-anchor="middle">#15 0.813</text>
<rect class="st-x" x="669" y="151" width="60" height="34" rx="6"/><text class="st-t" x="699" y="172.5" text-anchor="middle">failed</text><text class="st-p" x="699" y="200" text-anchor="middle">events:14</text>
</svg>
<figcaption>The same state, two branches. Under each action is its pick, the decision number and the value. The rule answered the two picks in green. A reload resets the page's count, so noConsoleErrors fails four states later. After the rule, steered's picks 0.639, 0.100 and 0.813 are the original run's fifth, sixth and seventh. The rule replaced two answers and moved no others.</figcaption>
</figure>

And this is what Bombadil itself wrote, first in the `again` branch:

```
00:00.000 Clicking <button> (x: 24.5, y: 27.5, content: "A")
00:01.174 Clicking <button> (x: 24.5, y: 27.5, content: "A")
00:01.384 Clicking <button> (x: 24.5, y: 27.5, content: "A")
noConsoleErrors was violated:
```

and in the `steered` branch:

```
00:00.000 Clicking <button> (x: 24.5, y: 27.5, content: "A")
00:01.108 Clicking <button> (x: 24.5, y: 27.5, content: "A")
00:01.366 Reloading page
00:01.857 Waiting
00:01.954 Clicking <button> (x: 24.5, y: 27.5, content: "A")
00:02.176 Clicking <button> (x: 24.5, y: 27.5, content: "A")
00:02.321 Clicking <button> (x: 24.5, y: 27.5, content: "A")
noConsoleErrors was violated:
```

We can see that the reload resulted in the reset of the page's count, so Bombadil needed three new clicks, and the violation moved from `events:10` to `events:14`.

A few things are worth noticing:

- The `again` branch follows the original run: the same picks, the same three clicks, the same failure at `events:10`. With the seed and rules unchanged, the default streams give the same answers.
- The reload and the wait needed no additional random values. A click is followed by two draws at two other sites, which is why the picks are numbered 1, 4, 7, and then 8 and 9 on the steered branch.
- After the rule ran out, the `steered` branch went on with 0.639, 0.100, 0.813, the original run's fifth, sixth and seventh picks. Its third and fourth, 0.677 and 0.297, were never used. Each site counts its own decisions, and a rule takes its place in that count, so it replaces just those answers in the site's stream, even if the new choices lead to different calls later in the run.

## What we learned

As we saw in Part 1, few places in Bombadil actually draw random values. In the terminal examples we recorded 10,396 decisions across just seven sites, and in the browser example there were only three. Of those three, only one was responsible for choosing what Bombadil would do next.

By changing two answers at that site, we got Bombadil to reload the page and wait. When our rule ran out, Bombadil carried on choosing its own actions, and eventually found the same violation. We did not have to modify the specification, let alone Bombadil itself.

There is something rather nice about being able to return to a point in a recorded test and answer one of its decisions differently. Taking the wheel did not need a fuzzer. It just needed knowing which decision to answer and when!

There is a broader picture here, and it has little to do with Bombadil in particular. A program can ask for values, tell us something about its state or the properties it has checked, and report the code it reaches. The machine can answer those requests, return to the points at which any of these things happened, and take the run in another direction. Decisions, events, coverage and branching are general-purpose primitives for programmable deterministic exploration. How we put them together is up to us, and Bombadil is one rather nice example of what we can do with them.

<div style="text-align: center; margin-bottom: 1.5rem">
<img alt="Bombadil in a blue starry robe, laughing, holding up a glowing cube with a radiant star inside" style="width: 60%; display: block; margin: 0 auto 0.5rem" src="/images/what-happens-when-bombadil-finds-libvoidstar-cube.jpg">
<em>Bombadil held the voidstar up to the light. Every question he asked of it, it answered, and it remembered every answer.</em>
</div>

## What's next

Stay tuned for more adventures with Bombadil. Next we want to show how to walk Bombadil through a page one action at a time, with a catchpoint at the site where it picks its next action. We also want to see what happens when we fork from its state boundaries, reseed the branches and count the failures they find. And on a page with more than one button, we can follow the coverage with `--until coverage=+1`. And if all this seems complicated, you are not alone: it actually is. But this is where what is hard for a human is easy for an AI agent. Nonetheless, before we give all this power to an agent, we need to understand it ourselves, and we hope these articles help demystify how all of it works under the hood.
