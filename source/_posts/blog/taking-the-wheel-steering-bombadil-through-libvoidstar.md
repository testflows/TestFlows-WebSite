---
post: true
title: "Taking the Wheel: Steering Bombadil Through libvoidstar"
seo_title: "Taking the Wheel: Steering Bombadil Through libvoidstar"
description: "Part 2: we go back to a state before a failure, answer two of Bombadil's decisions differently through libvoidstar in TestFlows Machine, and steer it."
date: 2026-12-06 10:01:00
author: Vitaliy Zakaznikov
tags: [Case studies, Deterministic simulation, Bombadil]
keywords: Bombadil, property-based testing, browser testing, Antithesis SDK, libvoidstar, decisions, rules, catchpoints, branching, steering exploration, deterministic simulation testing, DST, deterministic hypervisor, TestFlows Machine
card_art: _card_art/taking-the-wheel-steering-bombadil-through-libvoidstar.jpg
icon: fas fa-glasses pt-5 pb-5
---

In [What Happens When Bombadil Finds libvoidstar?](/blog/what-happens-when-bombadil-finds-libvoidstar/) (Part 1) of this multi-part series, we looked at what the run records once [Bombadil](https://github.com/antithesishq/bombadil) finds the `libvoidstar.so` library. Every request Bombadil makes for a random value is a decision, which in this case we call a draw. Each decision has a site that identifies where in the program the request comes from, and the value the machine returns is the decision's answer. Every state boundary and property result Bombadil reports becomes an event, and every new edge it reports from a web page's script becomes a coverage record. Each of these records is a point in the run that we can branch from. In the terminal examples, we also found the one site at which Bombadil picks its next action. Now, in this second part, we want to use all of this to steer Bombadil's exploration: go back to a point where it is about to pick an action, answer that decision differently, and see where the run goes.<!-- more -->

For our steering example, we will use a small web page from Bombadil's own [integration tests](https://github.com/antithesishq/bombadil/tree/v0.8.0/lib/bombadil-browser-integration-tests/tests), which provides us with coverage and a failure to steer around. And as before, we run everything inside [TestFlows Machine](/machine/) without changing Bombadil or its specifications.

## Using the browser example

The terminal examples that we used in Part 1 told us that we can distinguish the draws that pick actions from the draws that supply their parameters. Now we needed an example where we could use that distinction to change the course of a test and see what happens to a property. It would also be nice to see coverage at the same time. For this we decided to use Bombadil's own [`console-error`](https://github.com/antithesishq/bombadil/tree/v0.8.0/lib/bombadil-browser-integration-tests/tests/console-error) integration test page. This test page has only one button and a script that counts how many times it has been clicked. On the third click, the script writes `oh no you pressed too much` to the console. Reloading the page resets the count, which gives us a simple way to change when the failure occurs. Bombadil checks the page with its default properties, including `noConsoleErrors`, which expects the browser's console to show no errors. With such a small page, it should be easy to see how a change in the choice of action affects the test.

In our Compose environment, one service runs Bombadil from Antithesis's `antithesishq/bombadil` image, which includes the Chromium browser, and another serves the page over HTTP. You can find this example in [`examples/compose/bombadil-antithesis-browser`](https://github.com/testflows/Machine/tree/main/examples/compose/bombadil-antithesis-browser).

Chromium needs plenty of memory, so we gave the machine 3 GB and created a session of 2 vCPUs and 4 GB to hold it. We built a disk from the example's Compose environment and created a machine named `page` from that disk:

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

The seed is 0 and there are no rules, so every answer came from the default stream of random values. The run recorded the values, so a replay gives Bombadil exactly the same ones. To change the choice of action on a branch, we first need to find the site responsible for that choice. We can do this using the `machine decisions <run> sites` command:

```
$ machine decisions page sites
SITE                                           DECISIONS  PROGRAM                                                                  CONTAINER      OPTIONS
antithesis/bombadil+0xad6acc/5473517a0bc6e308        274  /nix/store/ii9fkhfwc1ac6ws0phz4sl5hnsgg5ckq-bombadil-0.8.0/bin/bombadil  compose-app-1  -
antithesis/bombadil+0xaebc36/09d4f1fc90dec0b9        252  /nix/store/ii9fkhfwc1ac6ws0phz4sl5hnsgg5ckq-bombadil-0.8.0/bin/bombadil  compose-app-1  -
antithesis/bombadil+0xaebc36/784f0dd74ac97035        252  /nix/store/ii9fkhfwc1ac6ws0phz4sl5hnsgg5ckq-bombadil-0.8.0/bin/bombadil  compose-app-1  -
Showing 3/3
```

As we can see above, there are only three sites. To find the one that picks the action, we can count as we did in Part 1: one site draws once for every state Bombadil captured, except the last. The run has 281 events. Take away the SDK's announcement and the five assertion results, and 275 are state boundaries, so 275 states and 274 actions. The first site in the table, `antithesis/bombadil+0xad6acc/5473517a0bc6e308`, drew exactly 274 times. That is the site where Bombadil picks its next action. We will call a draw at that site a **pick**, to tell it apart from the draws that supply an action's parameters. The other two sites share a call location in Bombadil but are reached by two different call paths. Each draws once for every click, 252 times. A reload or a wait takes no additional draws beyond the pick. So 252 of the 274 actions were clicks. Not too surprising for a page with one button. The order of the decisions agrees. In the run's first four decisions, which we listed in Part 1, the first pick, a click, is followed by one draw at each of the other two sites before the next pick. In the branch we steer below, the reload and the wait are each followed directly by the next pick.

Here is where the 778 draws come from:

<figure class="post-figure">
<svg viewBox="0 0 760 240" role="img" aria-labelledby="dt-title dt-desc" style="width:100%;height:auto;max-width:760px;display:block;margin:0 auto;font-family:inherit">
<title id="dt-title">The draws of each action</title>
<desc id="dt-desc">Every action starts with a pick, at the site bombadil+0xad6acc, 274 draws. A click, 252 of the actions, then draws once at each of two sites that share the offset 0xaebc36, 252 draws each. A reload or a wait, 22 actions together, draws nothing more.</desc>
<style>.dt-p{fill:var(--tf-cta);fill-opacity:.15;stroke:var(--tf-cta);stroke-width:1.5}.dt-c{fill:currentColor;fill-opacity:.06;stroke:currentColor;stroke-opacity:.45;stroke-width:1.2}.dt-l{fill:none;stroke:currentColor;stroke-opacity:.45;stroke-width:1.2}.dt-t{fill:currentColor;font-size:14px;font-weight:600}.dt-s{fill:currentColor;fill-opacity:.65;font-size:12px;font-style:italic}.dt-m{fill:currentColor;font-size:12px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}</style>
<rect class="dt-p" x="250" y="12" width="260" height="52" rx="7"/><text class="dt-t" x="380" y="34" text-anchor="middle">Pick the action</text><text class="dt-m" x="380" y="54" text-anchor="middle">0xad6acc · 274 draws</text>
<path class="dt-l" d="M380,64 V84 M150,104 V84 H610 V104 M380,84 V104"/>
<rect class="dt-c" x="60" y="104" width="180" height="36" rx="6"/><text class="dt-t" x="150" y="127" text-anchor="middle">Click · 252</text>
<rect class="dt-c" x="290" y="104" width="180" height="36" rx="6"/><text class="dt-t" x="380" y="127" text-anchor="middle">Reload</text>
<rect class="dt-c" x="520" y="104" width="180" height="36" rx="6"/><text class="dt-t" x="610" y="127" text-anchor="middle">Wait</text>
<path class="dt-l" d="M150,140 V158"/>
<rect class="dt-c" x="30" y="158" width="240" height="70" rx="6"/><text class="dt-s" x="150" y="178" text-anchor="middle">one draw at each site</text><text class="dt-m" x="150" y="198" text-anchor="middle">0xaebc36/09d4f1fc90dec0b9</text><text class="dt-m" x="150" y="217" text-anchor="middle">0xaebc36/784f0dd74ac97035</text>
<text class="dt-s" x="495" y="170" text-anchor="middle">22 actions together, no other draws</text>
</svg>
<figcaption>Every action starts with a pick. A click then draws once at each of two more sites; a reload or a wait draws nothing more. That is 274 + 2 × 252 = 778 draws.</figcaption>
</figure>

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

While the events tell us when the property failed, the coverage records can tell us whether the script took any new paths on the way to that failure. Here is the output of the `machine coverage` command:

```
$ machine coverage page
MODULE  KIND  EDGES  HIT  NAME
1       sdk   65536    4  bombadil.tsv
Showing 1/1
```

Bombadil reported four distinct edge identifiers from the page's script. Each coverage record is a point in the run, `coverage:1` to `coverage:4`. To relate these points to the states and the failure we just saw in the event log, we can look at the entries at which Bombadil reported these edges:

```
$ machine output page --source coverage --wide
ENTRIES  SOURCE    LINE  OUTPUT
103328   coverage  1     {"edge_seq":1,"module":"bombadil.tsv","edge":54682,"edges":1,"tid":388,"tgid":388,"vcpu":1}
105574   coverage  2     {"edge_seq":2,"module":"bombadil.tsv","edge":48983,"edges":2,"tid":388,"tgid":388,"vcpu":1}
107501   coverage  3     {"edge_seq":3,"module":"bombadil.tsv","edge":42230,"edges":3,"tid":388,"tgid":388,"vcpu":1}
109809   coverage  4     {"edge_seq":4,"module":"bombadil.tsv","edge":10534,"edges":4,"tid":388,"tgid":388,"vcpu":1}
```

Notice that the four coverage entries match the entries of four state boundaries in the event log: `events:7`, `events:8`, `events:9` and `events:11`.

That is how Bombadil works! It reads the page's edge map when it captures a state, so the coverage of an action arrives with the state after it. Each of the first four actions brought a new coverage record. On the third click, the script entered the body of the `if` for the first time, a new edge was reported at the resulting state (`events:9`), and the failure followed at `events:10`. After the fourth action, the other 270 actions brought no new coverage record. There was much activity in the rest of the run, but by this measure Bombadil was no longer exploring anything new.

We cannot name the code behind each edge from these numbers. Bombadil numbers an edge by a hash of the block the script left and the block it entered, the same way [AFL](https://github.com/google/AFL) (American Fuzzy Lop), the coverage-guided fuzzer, numbers its edges.

## From watching to controlling

We now have the two things we need to steer Bombadil: the site at which it picks its next action, and a state from which we can branch before the failure. So how can we move from watching to controlling Bombadil's exploration?

Say Bombadil has just captured a page, as it has at `events:2`, and is about to pick its next action. We can branch from that state and see what happens if it gets different random values. Since the default stream of random values at each site is computed from the run's seed, the simplest way to do that is to give the branch a different seed. For example, if we call the branch `reseeded`, we can give it the seed 7:

```
$ machine decisions reseeded seed 7
```

This changes the default stream of every site from that point on. But what if we already know which action we want Bombadil to take? Rather than trying different seeds until it happens to pick that action, we can add a rule. A rule supplies our own answers to the decisions at a particular site, in place of the site's default stream. It takes a list of values and gives them in order, optionally skipping a number of decisions first (`--after`) or matching only a particular program or task (`--in`). Once the list is exhausted, that rule no longer matches and, in the absence of another matching rule, the site's default stream takes over. This is what we will do in our experiment.

We can even wait for Bombadil to request a random value before deciding what that value should be. For this we can use a catchpoint. A catchpoint stops the run with the request made but not yet answered, so we can decide what answer to give before Bombadil continues. For example, here is how to catch the next pick, the next draw at the pick site we just found:

```
$ machine catch page add random antithesis/bombadil+0xad6acc/5473517a0bc6e308
```

When the catchpoint is hit, the run stops, and we can add a rule to answer the pending request for a random value (the decision). If we add none, the default stream answers it when the run continues. If we are more interested in what Bombadil finds than in what it asks, we can stop at events and new edges too, using the `catch add event` and `catch add coverage` commands.

Here is how the three compare, using the first five picks of the original run:

<figure class="post-figure">
<svg viewBox="0 0 760 282" role="img" aria-labelledby="ct-title ct-desc" style="width:100%;height:auto;max-width:760px;display:block;margin:0 auto;font-family:inherit">
<title id="ct-title">A new seed, a rule and a catchpoint at one site</title>
<desc id="ct-desc">Five picks at one site. With seed 0, the original run, the picks are 0.725, 0.753, 0.677, 0.297 and 0.639. A new seed changes the default stream of every site. A rule with --after 2 answers the third and fourth picks with 0.950 and 0.995, and the fifth is 0.639 again, from the default stream. A catchpoint stops the run at the third pick, before it is answered, and the run makes no later picks until it is continued.</desc>
<style>.ct-c{fill:currentColor;fill-opacity:.06;stroke:currentColor;stroke-opacity:.45;stroke-width:1.2}.ct-r{fill:var(--tf-cta);fill-opacity:.15;stroke:var(--tf-cta);stroke-width:1.5}.ct-x{fill:currentColor;fill-opacity:.12;stroke:currentColor;stroke-opacity:.8;stroke-width:1.6}.ct-e{fill:none;stroke:currentColor;stroke-opacity:.25;stroke-width:1.2;stroke-dasharray:4 4}.ct-v{fill:currentColor;font-size:13px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}.ct-t{fill:currentColor;font-size:13px;font-weight:600}.ct-n{fill:currentColor;fill-opacity:.55;font-size:12px}.ct-h{fill:currentColor;font-size:15px;font-weight:700}.ct-s{fill:currentColor;fill-opacity:.65;font-size:12px;font-style:italic}</style>
<text class="ct-n" x="246" y="36" text-anchor="middle">pick 1</text><text class="ct-n" x="350" y="36" text-anchor="middle">pick 2</text><text class="ct-n" x="454" y="36" text-anchor="middle">pick 3</text><text class="ct-n" x="558" y="36" text-anchor="middle">pick 4</text><text class="ct-n" x="662" y="36" text-anchor="middle">pick 5</text>
<text class="ct-h" x="20" y="66">seed 0</text><text class="ct-s" x="20" y="83">the original run</text>
<rect class="ct-c" x="200" y="50" width="92" height="34" rx="6"/><text class="ct-v" x="246" y="71.5" text-anchor="middle">0.725</text>
<rect class="ct-c" x="304" y="50" width="92" height="34" rx="6"/><text class="ct-v" x="350" y="71.5" text-anchor="middle">0.753</text>
<rect class="ct-c" x="408" y="50" width="92" height="34" rx="6"/><text class="ct-v" x="454" y="71.5" text-anchor="middle">0.677</text>
<rect class="ct-c" x="512" y="50" width="92" height="34" rx="6"/><text class="ct-v" x="558" y="71.5" text-anchor="middle">0.297</text>
<rect class="ct-c" x="616" y="50" width="92" height="34" rx="6"/><text class="ct-v" x="662" y="71.5" text-anchor="middle">0.639</text>
<text class="ct-h" x="20" y="126">new seed</text><text class="ct-s" x="20" y="143">every site's stream</text>
<rect class="ct-r" x="200" y="110" width="92" height="34" rx="6"/><text class="ct-v" x="246" y="131.5" text-anchor="middle">a</text>
<rect class="ct-r" x="304" y="110" width="92" height="34" rx="6"/><text class="ct-v" x="350" y="131.5" text-anchor="middle">b</text>
<rect class="ct-r" x="408" y="110" width="92" height="34" rx="6"/><text class="ct-v" x="454" y="131.5" text-anchor="middle">c</text>
<rect class="ct-r" x="512" y="110" width="92" height="34" rx="6"/><text class="ct-v" x="558" y="131.5" text-anchor="middle">d</text>
<rect class="ct-r" x="616" y="110" width="92" height="34" rx="6"/><text class="ct-v" x="662" y="131.5" text-anchor="middle">e</text>
<text class="ct-h" x="20" y="186">rule</text><text class="ct-s" x="20" y="203">this site, --after 2</text>
<rect class="ct-c" x="200" y="170" width="92" height="34" rx="6"/><text class="ct-v" x="246" y="191.5" text-anchor="middle">0.725</text>
<rect class="ct-c" x="304" y="170" width="92" height="34" rx="6"/><text class="ct-v" x="350" y="191.5" text-anchor="middle">0.753</text>
<rect class="ct-r" x="408" y="170" width="92" height="34" rx="6"/><text class="ct-v" x="454" y="191.5" text-anchor="middle">0.950</text>
<rect class="ct-r" x="512" y="170" width="92" height="34" rx="6"/><text class="ct-v" x="558" y="191.5" text-anchor="middle">0.995</text>
<rect class="ct-c" x="616" y="170" width="92" height="34" rx="6"/><text class="ct-v" x="662" y="191.5" text-anchor="middle">0.639</text>
<text class="ct-h" x="20" y="246">catchpoint</text><text class="ct-s" x="20" y="263">stops at a request</text>
<rect class="ct-c" x="200" y="230" width="92" height="34" rx="6"/><text class="ct-v" x="246" y="251.5" text-anchor="middle">0.725</text>
<rect class="ct-c" x="304" y="230" width="92" height="34" rx="6"/><text class="ct-v" x="350" y="251.5" text-anchor="middle">0.753</text>
<rect class="ct-x" x="408" y="230" width="92" height="34" rx="6"/><text class="ct-t" x="454" y="251.5" text-anchor="middle">stopped</text>
<rect class="ct-e" x="512" y="230" width="92" height="34" rx="6"/>
<rect class="ct-e" x="616" y="230" width="92" height="34" rx="6"/>
</svg>
<figcaption>Five picks at one site. A new seed changes the default stream of every site; the letters stand for values we did not record. A rule answers only the picks it names, here the third and fourth, and the default stream answers the rest, so the fifth pick is 0.639 again. A catchpoint changes no answer: the run stops at the third request, before it is answered.</figcaption>
</figure>

Changing the seed or adding a rule does not make the run any less reproducible. The run log keeps each seed and each rule at the point it was given, so a replay answers every decision the same way, and a branch inherits the seed and rules in effect at the point from which it branches. So changes we make on a branch do not affect its parent or other existing branches.

## Taking the wheel

Now we can put all of this together in our steering experiment. Since the page reports an error on the third click, we wanted to see whether we could get Bombadil to reload the page and then wait, rather than click the button a third time. To keep the experiment simple, we changed just two decisions.

However, knowing the site is not quite enough. We also need to know what values to give Bombadil at that site to make it pick a reload and a wait. Specifically, the decisions we want to change are the picks at the `antithesis/bombadil+0xad6acc/5473517a0bc6e308` site. The SDK hands Bombadil each pick as a 64-bit value, and the `rand` crate inside Bombadil turns it into a number between 0 and 1, which amounts to approximately dividing it by 2<sup>64</sup>. Bombadil then gives each action a share of the range from 0 to 1 in proportion to its weight, and takes the action whose range the number falls in.

Bombadil's default weights are set in [`defaults.ts`](https://github.com/antithesishq/bombadil/blob/v0.8.0/lib/bombadil/src/specification/browser/defaults.ts): clicks 100, inputs 100, scrolling 50, navigation 10 and a wait 1. Navigation splits its share between back, forward and reload in [`defaults/actions.ts`](https://github.com/antithesishq/bombadil/blob/v0.8.0/lib/bombadil/src/specification/browser/defaults/actions.ts). An action the page does not offer at that moment is left out. This page has nothing to type into and nothing to scroll, and the only navigation it allows is a reload. So after a click, a click has a weight of 100, a reload 10 and a wait 1, for a total weight of 111. That gives these ranges:

| Action | Weight | Share of the range | Range |
|---|---|---|---|
| Click | 100 | 100/111 | 0 to approximately 0.901 |
| Reload | 10 | 10/111 | 0.901 to approximately 0.991 |
| Wait | 1 | 1/111 | 0.991 to 1 |

In the original run, the first four picks were 0.725, 0.753, 0.677 and 0.297. All four are below 0.901, so all four were clicks, and the `noConsoleErrors` property failed at `events:10`, right after the third click.

To leave the first two picks alone and change the third and fourth, we went back to the first state boundary (`events:2`) on a new branch and added a rule at the pick site. Using the `--after 2` option, the rule skips the first two picks at that site. For the rule's two values, we picked one number from each of the ranges above: 0.95, which falls between 0.901 and 0.991 and so selects a reload, and 0.995, which is above 0.991 and so selects a wait. Bombadil offers no reload right after a reload, so for the fourth pick the total is 101, and a wait takes the range from approximately 0.990 to 1. Either way, 0.995 selects a wait. The rule takes the two values as the 64-bit integers that correspond to these numbers, which we computed by multiplying each number by 2<sup>64</sup>:

```
$ python3 -c 'print(int(0.95 * 2**64), int(0.995 * 2**64))'
17524406870024073216 18354510353341003776
```

Here are the three ranges, with the part above 0.9 enlarged, and the rule's two values:

<figure class="post-figure">
<svg viewBox="0 0 760 214" role="img" aria-labelledby="wr-title wr-desc" style="width:100%;height:auto;max-width:760px;display:block;margin:0 auto;font-family:inherit">
<title id="wr-title">The ranges of a pick that select each action</title>
<desc id="wr-desc">A pick between 0 and 1 selects an action by its weight out of a total of 111. Click, weight 100, takes 0 to 0.901, 90.1 percent. Reload, weight 10, takes 0.901 to 0.991, 9.0 percent. Wait, weight 1, takes 0.991 to 1, 0.9 percent. The part from 0.9 to 1 is enlarged. The rule's value 0.950 falls in the reload range and 0.995 in the wait range.</desc>
<style>.wr-1{fill:currentColor;fill-opacity:.06;stroke:currentColor;stroke-opacity:.45;stroke-width:1.2}.wr-2{fill:currentColor;fill-opacity:.16;stroke:currentColor;stroke-opacity:.45;stroke-width:1.2}.wr-3{fill:currentColor;fill-opacity:.32;stroke:currentColor;stroke-opacity:.45;stroke-width:1.2}.wr-z{stroke:currentColor;stroke-opacity:.35;stroke-width:1;stroke-dasharray:4 4;fill:none}.wr-m{fill:var(--tf-cta)}.wr-k{fill:var(--tf-cta);font-size:12.5px;font-weight:600;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}.wr-t{fill:currentColor;font-size:13px;font-weight:600}.wr-w{fill:currentColor;fill-opacity:.7;font-size:12px}.wr-a{fill:currentColor;fill-opacity:.65;font-size:11.5px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}</style>
<text class="wr-a" x="80" y="32" text-anchor="middle">0</text><text class="wr-a" x="620" y="32" text-anchor="middle">0.9</text><text class="wr-a" x="680" y="32" text-anchor="middle">1</text>
<rect class="wr-1" x="80" y="40" width="540.5" height="36"/>
<rect class="wr-2" x="620.5" y="40" width="54.1" height="36"/>
<rect class="wr-3" x="674.6" y="40" width="5.4" height="36"/>
<text class="wr-t" x="350" y="62.5" text-anchor="middle">Click <tspan class="wr-w">· weight 100 · 90.1%</tspan></text>
<path class="wr-z" d="M620,76 L80,150 M680,76 L680,150"/>
<rect class="wr-1" x="80" y="150" width="5.4" height="36"/>
<rect class="wr-2" x="85.4" y="150" width="540.6" height="36"/>
<rect class="wr-3" x="626" y="150" width="54" height="36"/>
<text class="wr-t" x="355" y="172.5" text-anchor="middle">Reload <tspan class="wr-w">· weight 10 · 9.0%</tspan></text>
<text class="wr-t" x="653" y="172.5" text-anchor="middle">Wait</text>
<text class="wr-w" x="690" y="165">weight 1</text><text class="wr-w" x="690" y="181">0.9%</text>
<path class="wr-m" d="M374,138 L386,138 L380,147 Z"/><text class="wr-k" x="380" y="132" text-anchor="middle">0.950</text>
<path class="wr-m" d="M647,138 L659,138 L653,147 Z"/><text class="wr-k" x="653" y="132" text-anchor="middle">0.995</text>
<text class="wr-a" x="85" y="202" text-anchor="middle">0.901</text><text class="wr-a" x="626" y="202" text-anchor="middle">0.991</text><text class="wr-a" x="680" y="202" text-anchor="middle">1</text>
</svg>
<figcaption>The ranges after a click, when a pick selects an action by its weight out of a total of 111. The lower bar is the part from 0.9 to 1 enlarged ten times: the rule's 0.950 falls in the reload range and 0.995 in the wait range. The second value also falls in the wait range after a reload.</figcaption>
</figure>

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

Here are the two branches, side by side, showing the picks and events of each. Each pick is labeled with its decision number, which counts every decision of the run, so the picks are numbered 1, 4, 7 and not 1, 2, 3. The rule's `--after 2` counts the decisions at its own site, so it skips the first two picks whatever their decision numbers are:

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
<figcaption>The same state, two branches. Under each action is its pick, the decision number and the value. The rule answered the two picks in green. A reload resets the page's count, so noConsoleErrors fails four states later. After the rule, steered's picks 0.639, 0.100 and 0.813 are the original run's fifth, sixth and seventh. The rule replaced two answers without shifting the later default answers at that site.</figcaption>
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

There is something rather nice about being able to return to a point in a recorded test and answer one of its decisions differently. Taking the wheel did not need another fuzzer. It needed knowing which decision to answer and when.

There is a broader picture here, and it has little to do with Bombadil in particular. A program can ask for values, tell us something about its state or the properties it has checked, and report the code it reaches. The machine can answer those requests, return to the points at which any of these things happened, and take the run in another direction. Decisions, events, coverage and branching are general-purpose primitives for programmable deterministic exploration. How we put them together is up to us. Bombadil is one rather nice example of what we can do with them.

<div style="text-align: center; margin-bottom: 1.5rem">
<img alt="Bombadil in a blue starry robe, laughing, holding up a glowing cube with a radiant star inside" style="width: 60%; display: block; margin: 0 auto 0.5rem" src="/images/what-happens-when-bombadil-finds-libvoidstar-cube.jpg">
<em>Bombadil held the voidstar up to the light. Every question he asked of it, it answered, and it remembered every answer.</em>
</div>

## What's next

Stay tuned for more adventures with Bombadil. In [Many Paths From One Run: Exploring Bombadil's Choices](/blog/many-paths-from-one-run-exploring-bombadils-choices/) (Part 3), we walk Bombadil through a page one action at a time, with a catchpoint at the site where it picks its next action. We also see what happens when we fork from its state boundaries, reseed the branches and count the failures they find. And on a page with more than one button, we follow the coverage with `--until coverage=+1`.

Doing all of this by hand would soon become tedious. But the same commands we used to steer Bombadil can be issued by a program, and the records we examined can be read by one. There is no reason for us to be the ones answering every decision or choosing every point to branch from. An AI agent could do much of this work for us. Before we give an agent the wheel, though, it would be nice to understand ourselves how the steering works. We hope these articles help with that.
