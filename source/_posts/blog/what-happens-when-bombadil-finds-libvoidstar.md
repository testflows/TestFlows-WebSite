---
post: true
title: "What Happens When Bombadil Finds libvoidstar?"
seo_title: "What Happens When Bombadil Finds libvoidstar?"
description: "Part 1: with libvoidstar in TestFlows Machine, the run records Bombadil's decisions, events and coverage, and every record is a point in the run to branch from."
date: 2026-12-06 10:00:00
author: Vitaliy Zakaznikov
tags: [Case studies, Deterministic simulation, Bombadil]
keywords: Bombadil, property-based testing, browser testing, terminal UI testing, Antithesis SDK, libvoidstar, decisions, events, coverage, deterministic simulation testing, DST, deterministic hypervisor, TestFlows Machine
card_art: _card_art/what-happens-when-bombadil-finds-libvoidstar.jpg
icon: fas fa-glasses pt-5 pb-5
---

Once you get [Bombadil](https://github.com/antithesishq/bombadil) [to find the `libvoidstar.so` library](/blog/making-bombadil-exclaim-libvoidstar-dlopen-successful/), it is natural to ask: what can we do with it? Bombadil is a property-based testing tool for web and terminal user interfaces: it generates actions to exercise a program and checks the program's properties as it goes. When it runs, it asks the `libvoidstar.so` library for a random value every time it needs to make a choice, such as which action it should take next. If it is to resize a terminal, how many rows and columns should it have?<!-- more -->

Without the library, random values come from `rand::random()` provided by Rust's [`rand`](https://docs.rs/rand/0.8/rand/fn.random.html) crate, which draws them from a random number generator inside Bombadil's own process. With the library in place, each request for a random value goes through the library, and the library answers it. This means that if we go back to a point in the run where Bombadil is about to make a choice and through the library give it a different random value, we could steer the run down a different path. But if everything is deterministic, how can we explore anything in the first place? Bombadil helps to unravel it, but first we will have to take a little detour into what it means to explore a program in a deterministic environment.

This article is the first part of a multi-part series. In it, we will see how we can observe the records Bombadil leaves in the run through the library. In [Taking the Wheel: Steering Bombadil Through libvoidstar](/blog/taking-the-wheel-steering-bombadil-through-libvoidstar/) (Part 2), we will see how we can steer Bombadil's exploration, and in [Many Paths From One Run: Exploring Bombadil's Choices](/blog/many-paths-from-one-run-exploring-bombadils-choices/) (Part 3), how we can explore when we do not know where to steer it. In a later part, we will hand the exploring to an AI agent. For consistency, we'll use the same [five terminal examples](/blog/why-run-bombadil-in-a-deterministic-hypervisor/) we ran before, in addition to a small web page from Bombadil's own [integration tests](https://github.com/antithesishq/bombadil/tree/v0.8.0/lib/bombadil-browser-integration-tests/tests), which provides us with coverage and a failure to steer around. And as before, we will run everything inside [TestFlows Machine](/machine/) without changing Bombadil or its specifications.

## Exploration and random numbers

To see why changing a random value can take a deterministic run down a different path, we need to look at random numbers as inputs to a test.

In a deterministic machine, a run is an execution of the machine from a particular starting state, and its course is a function of that initial state and its inputs. Start from the same state and give the machine the same inputs, and it does the same thing every time, which is what makes a replay exact. A tester like Bombadil has an input of its own: the stream of random values from which it picks an action, a key to press, or the dimensions of a terminal. The specification tells Bombadil what actions it can take, but the random values guide its choice of action and the values it uses for that action. Of course, we could change the specification, adding an action or widening a range, and Bombadil might reach states it could not reach before. But we are interested in what we can explore without changing the specification. With the program, the specification and the other inputs fixed, we can vary just the stream of random values.

We could give Bombadil a different stream of random values on each run, but there is no need to start from the beginning every time. Instead, we can return to a point in an existing run and continue from there on a new branch. If we are interested in what might happen at a particular choice, we can branch just before it and give Bombadil a different random number. Branch at enough such points with different numbers, and the runs form a tree of paths through the program, each one a different set of choices from the same start.

For this to work, though, we need a way to change the random values Bombadil gets after we branch. Remember that without the library, the Antithesis Rust SDK that Bombadil uses falls back to [`rand::random()`](https://docs.rs/crate/antithesis_sdk/0.2.9/source/src/internal/local_handler.rs). When we branch, the state of that generator comes with us because it is part of Bombadil's memory. Unless something changes the generator or its use, Bombadil will draw the same sequence of values again. The machine can replay these draws exactly, but it never sees them as requests it could answer. The SDK's [own documentation](https://docs.rs/crate/antithesis_sdk/0.2.9/source/src/random.rs) warns against using a value from the SDK to seed a pseudo-random number generator for much the same reason: "if the simulation branches, the PRNG will use the same sequence of values in all branches." With the library in place, however, Bombadil asks the machine for each value separately. After we branch, we can answer any of those requests differently.

But where should we branch? Bombadil itself gives us a suggestion. As it runs, Bombadil captures the state of the program it tests, such as the contents of a terminal screen or a web page. After it captures a new state, and before it picks its next action, it marks a [state boundary](/blog/making-bombadil-exclaim-libvoidstar-dlopen-successful/#state-boundary) so that the platform can "fork and change the entropy". Through the same library that lets us change a choice, Bombadil tells us where we might want to try making a different one. Bombadil decides which points are interesting from what it sees of the program, and at any of those points we can return to the state of the whole machine. Let's see how these two things, along with the other information Bombadil sends through the library, appear in a run.

## What comes through libvoidstar

Every value Bombadil asks for and everything it reports passes through one library, so that is where we look first. Inside a machine, `/usr/lib/libvoidstar.so` is Machine's own implementation of the library. It is the interface through which a program talks to the machine as it runs. The interface is part of the Machine SDK, and it accepts the calls Bombadil makes through the Antithesis SDK. When Bombadil calls the library, some calls ask the machine for values and others report what has happened in the test.

The machine records every one of these exchanges, along with the point in the run where it happened. That point is an entry of the run log, which numbers everything the machine does in order: each vCPU run, interrupt or device input is one entry. A program can call the library several times while its vCPU runs, so one entry can hold several exchanges. What the machine makes of an exchange depends on the call: the requests for values become decisions, the state boundaries and property reports become events, and the reports of code reached become coverage. Here is what Bombadil does, the call it makes for it, and what the run records:

<figure class="post-figure">
<svg viewBox="0 0 760 312" role="img" aria-labelledby="lv-title lv-desc" style="width:100%;height:auto;max-width:760px;display:block;margin:0 auto;font-family:inherit">
<title id="lv-title">Who makes which call into libvoidstar.so</title>
<desc id="lv-desc">Four rows. Bombadil picks an action and draws its values, in the terminal and the browser, by calling fuzz_get_random, which the run records as a decision at its site. Bombadil captures a new state and calls fuzz_getchar, which the run records as the event machine_state_boundary. Bombadil evaluates a property and calls fuzz_json_data, which the run records as the event antithesis_assert, passed or failed. In the browser only, Bombadil reads the page's new edges and calls notify_coverage, which the run records as a new edge of the module bombadil.tsv.</desc>
<style>.lv-f{fill:currentColor;fill-opacity:.06;stroke:currentColor;stroke-opacity:.45;stroke-width:1.2}.lv-v{fill:var(--tf-cta);fill-opacity:.12;stroke:var(--tf-cta);stroke-width:1.2}.lv-o{fill:none;stroke:currentColor;stroke-opacity:.55;stroke-width:1.4;stroke-dasharray:6 4}.lv-a{fill:none;stroke:var(--tf-cta);stroke-width:1.8}.lv-ah{fill:var(--tf-cta)}.lv-h{fill:currentColor;font-size:15px;font-weight:700}.lv-t{fill:currentColor;font-size:13.5px;font-weight:600}.lv-s{fill:currentColor;fill-opacity:.65;font-size:12px;font-style:italic}.lv-m{fill:currentColor;font-size:13px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}</style>
<text class="lv-h" x="135" y="30" text-anchor="middle">Bombadil</text>
<text class="lv-h" x="380" y="30" text-anchor="middle">libvoidstar.so</text>
<text class="lv-h" x="625" y="30" text-anchor="middle">The run records</text>
<rect class="lv-o" x="290" y="44" width="180" height="256" rx="10"/>
<rect class="lv-f" x="20" y="56" width="230" height="48" rx="8"/>
<text class="lv-t" x="135" y="77" text-anchor="middle">Picks and fills an action</text><text class="lv-s" x="135" y="94" text-anchor="middle">terminal and browser</text>
<path class="lv-a" d="M252,80 H289"/><path class="lv-ah" d="M297,80 l-9,-5 v10 z"/>
<rect class="lv-v" x="302" y="64" width="156" height="32" rx="6"/><text class="lv-m" x="380" y="84.5" text-anchor="middle">fuzz_get_random</text>
<path class="lv-a" d="M462,80 H499"/><path class="lv-ah" d="M507,80 l-9,-5 v10 z"/>
<rect class="lv-f" x="510" y="56" width="230" height="48" rx="8"/>
<text class="lv-t" x="625" y="77" text-anchor="middle">Decision</text><text class="lv-s" x="625" y="94" text-anchor="middle">answered, recorded at its site</text>
<rect class="lv-f" x="20" y="118" width="230" height="48" rx="8"/>
<text class="lv-t" x="135" y="139" text-anchor="middle">Captures a new state</text><text class="lv-s" x="135" y="156" text-anchor="middle">terminal and browser</text>
<path class="lv-a" d="M252,142 H289"/><path class="lv-ah" d="M297,142 l-9,-5 v10 z"/>
<rect class="lv-v" x="302" y="126" width="156" height="32" rx="6"/><text class="lv-m" x="380" y="146.5" text-anchor="middle">fuzz_getchar</text>
<path class="lv-a" d="M462,142 H499"/><path class="lv-ah" d="M507,142 l-9,-5 v10 z"/>
<rect class="lv-f" x="510" y="118" width="230" height="48" rx="8"/>
<text class="lv-t" x="625" y="139" text-anchor="middle">Event</text><text class="lv-s" x="625" y="156" text-anchor="middle">{&quot;machine_state_boundary&quot;:{}}</text>
<rect class="lv-f" x="20" y="180" width="230" height="48" rx="8"/>
<text class="lv-t" x="135" y="201" text-anchor="middle">Evaluates a property</text><text class="lv-s" x="135" y="218" text-anchor="middle">terminal and browser</text>
<path class="lv-a" d="M252,204 H289"/><path class="lv-ah" d="M297,204 l-9,-5 v10 z"/>
<rect class="lv-v" x="302" y="188" width="156" height="32" rx="6"/><text class="lv-m" x="380" y="208.5" text-anchor="middle">fuzz_json_data</text>
<path class="lv-a" d="M462,204 H499"/><path class="lv-ah" d="M507,204 l-9,-5 v10 z"/>
<rect class="lv-f" x="510" y="180" width="230" height="48" rx="8"/>
<text class="lv-t" x="625" y="201" text-anchor="middle">Event</text><text class="lv-s" x="625" y="218" text-anchor="middle">antithesis_assert, passed or failed</text>
<rect class="lv-f" x="20" y="242" width="230" height="48" rx="8"/>
<text class="lv-t" x="135" y="263" text-anchor="middle">Reads the page's new edges</text><text class="lv-s" x="135" y="280" text-anchor="middle">browser only</text>
<path class="lv-a" d="M252,266 H289"/><path class="lv-ah" d="M297,266 l-9,-5 v10 z"/>
<rect class="lv-v" x="302" y="250" width="156" height="32" rx="6"/><text class="lv-m" x="380" y="270.5" text-anchor="middle">notify_coverage</text>
<path class="lv-a" d="M462,266 H499"/><path class="lv-ah" d="M507,266 l-9,-5 v10 z"/>
<rect class="lv-f" x="510" y="242" width="230" height="48" rx="8"/>
<text class="lv-t" x="625" y="263" text-anchor="middle">Coverage</text><text class="lv-s" x="625" y="280" text-anchor="middle">a new edge of bombadil.tsv</text>
</svg>
<figcaption>What Bombadil does, the call it makes into the library for it, and what the run records. Bombadil reports coverage only from a web page, so the last row appears only in the browser.</figcaption>
</figure>

We will look at each in turn.

### Decisions

If we are going to change which action Bombadil takes, it would help to distinguish the random draw that picks an action from the draws that supply its parameters. Yet both go through `fuzz_get_random`, which the Antithesis Rust SDK's `AntithesisRng` uses to obtain random values. How can the machine tell them apart?

In Machine, a **decision** is a request for a value: a random number (`fuzz_get_random`), a choice between named options (`fuzz_choose_id`), or bytes of an input (`fuzz_get_bytes_id`). The value the machine returns for a decision is its **answer**, and a decision for a random number is a **draw**.

Knowing which function was called is not enough to tell the draw that picks an action from the draws that fill it in. The machine also needs to know where in the program each call comes from. So it associates each decision with a **site**, which identifies where the request comes from. A program written against the Machine SDK can name its sites explicitly, such as `fuzz_get_random_id("level1/enemy")`. The Antithesis SDK has no such call, so Bombadil names none. Instead, the library names each site from the code that made the call: the program file, the offset of the call in it, and an id of the call path. The **call path** is the chain of function calls that led to the request.

How many such sites does Bombadil have? Here is what we got when we ran all five terminal examples:

```
$ machine decisions examples sites
SITE                                           DECISIONS  PROGRAM                  CONTAINER      OPTIONS
antithesis/bombadil+0xad6310/7e9a026ade580f16       3842  /usr/local/bin/bombadil  compose-app-1  -
antithesis/bombadil+0xad6382/6d8b97c53615ec9c       1554  /usr/local/bin/bombadil  compose-app-1  -
antithesis/bombadil+0xad6501/0ab678591914f60b         20  /usr/local/bin/bombadil  compose-app-1  -
antithesis/bombadil+0xad6501/95f21637359554c4          9  /usr/local/bin/bombadil  compose-app-1  -
antithesis/bombadil+0xad6501/9d31741b2e0bb217         20  /usr/local/bin/bombadil  compose-app-1  -
antithesis/bombadil+0xad6501/bee9e2d2aac4cff8          9  /usr/local/bin/bombadil  compose-app-1  -
antithesis/bombadil+0xad6acc/55b40a213b3bd4f4       4942  /usr/local/bin/bombadil  compose-app-1  -
Showing 7/7
```

Surprisingly, just seven sites, and three of them account for almost all the draws, 10,338 of 10,396. Notice that four of the sites share the offset `0xad6501`. Keeping track of the call path lets us distinguish those draws even though they come from the same place in the binary. Here is how one of these names breaks down:

<figure class="post-figure">
<svg viewBox="0 0 760 200" role="img" aria-labelledby="sn-title sn-desc" style="width:100%;height:auto;max-width:760px;display:block;margin:0 auto;font-family:inherit">
<title id="sn-title">The parts of a site name</title>
<desc id="sn-desc">The site name antithesis/bombadil+0xad6501/0ab678591914f60b has three levels. antithesis is the default site, of every draw that names no site. bombadil+0xad6501 is the program file and the offset of the call in it. 0ab678591914f60b is the call path id, a hash of up to 8 frames. The name antithesis matches every unnamed draw, antithesis/bombadil+0xad6501 every call path through that offset, and the whole name one call path.</desc>
<style>.sn-f{fill:currentColor;fill-opacity:.06;stroke:currentColor;stroke-opacity:.45;stroke-width:1.2}.sn-v{fill:var(--tf-cta);fill-opacity:.12;stroke:var(--tf-cta);stroke-width:1.2}.sn-m{fill:currentColor;font-size:15px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}.sn-t{fill:currentColor;font-size:13px;font-weight:600}.sn-s{fill:currentColor;fill-opacity:.65;font-size:12px;font-style:italic}.sn-b{stroke:var(--tf-cta);stroke-width:2;fill:none}.sn-k{fill:currentColor;font-size:12.5px}</style>
<rect class="sn-f" x="105" y="20" width="130" height="40" rx="7"/><text class="sn-m" x="170" y="45" text-anchor="middle">antithesis</text>
<text class="sn-m" x="245" y="45" text-anchor="middle">/</text>
<rect class="sn-v" x="255" y="20" width="190" height="40" rx="7"/><text class="sn-m" x="350" y="45" text-anchor="middle">bombadil+0xad6501</text>
<text class="sn-m" x="455" y="45" text-anchor="middle">/</text>
<rect class="sn-f" x="465" y="20" width="180" height="40" rx="7"/><text class="sn-m" x="555" y="45" text-anchor="middle">0ab678591914f60b</text>
<text class="sn-t" x="170" y="82" text-anchor="middle">default site</text><text class="sn-s" x="170" y="99" text-anchor="middle">draws with no site name</text>
<text class="sn-t" x="350" y="82" text-anchor="middle">program file and offset</text><text class="sn-s" x="350" y="99" text-anchor="middle">where the call is</text>
<text class="sn-t" x="555" y="82" text-anchor="middle">call path id</text><text class="sn-s" x="555" y="99" text-anchor="middle">hash of up to 8 frames</text>
<path class="sn-b" d="M105,128 H235 M105,122 V134 M235,122 V134"/><text class="sn-k" x="245" y="132">every unnamed draw</text>
<path class="sn-b" d="M105,156 H445 M105,150 V162 M445,150 V162"/><text class="sn-k" x="455" y="160">every call path through 0xad6501</text>
<path class="sn-b" d="M105,184 H645 M105,178 V190 M645,178 V190"/><text class="sn-k" x="655" y="188">one call path</text>
</svg>
<figcaption>A site name as the library builds it for a draw that names no site. Each level is a site of its own, so we can refer to all unnamed draws, to the draws from a particular call location, or to the draws from a particular call path. In Part 2, we will see how to use these names to change the answers or stop at the draws that interest us.</figcaption>
</figure>

Distinguishing the sites also lets us control their random values independently. Unless we tell it otherwise, the machine answers each decision from its site’s default stream of random values, a reproducible sequence computed from the run’s seed and the site. Each site also keeps a count of its decisions, which tells the machine which value of that sequence to return next. So asking for ten more values at one site does not change the default stream at another. This is useful if changing an action changes how many random values Bombadil needs for its parameters, because those extra draws do not shift the sequence of values it uses to pick its next actions. During the run, every decision is recorded with its answer, and on replay Bombadil will get the same answers in the same order.

### Events

Knowing the sites at which Bombadil draws its random values tells us where we can intervene. But it does not tell us when it would be worth intervening. This is where the state boundaries Bombadil marks come in. To mark these boundaries, Bombadil calls `fuzz_getchar` and discards the result. Even though the function's name suggests getting a character, in practice Machine's library only returns 0 and records the event `{"machine_state_boundary":{}}`. However, there is nothing in that empty object to tell us what the state looks like. What matters is the entry at which it was written: Bombadil has captured a state, and we now have a place in the run from which to try something else.

As far as the machine is concerned, a state boundary is just one kind of **event**. An event is something a program reports. A program reports events through two calls: `fuzz_getchar`, which writes only the state boundary, and the generic `fuzz_json_data`, which writes any JSON object. The machine keeps each event as written, along with the entry at which it was reported.

But events do more than mark state boundaries. They also carry the results of property checks. A property describes something that should hold as the test runs. For example, Bombadil's `noConsoleErrors` property says that the browser's console should show no errors.

Besides knowing where we might branch, events allow us to know whether the branches we explore satisfy those properties. Bombadil checks the properties inside the machine and reports their results as **assertions**, events written through `fuzz_json_data`. It reports them as `Always` assertions, meaning that their condition is expected to hold every time it is checked. For example, here is what comes through the library when `noConsoleErrors` fails in the browser example of Part 2 (shortened):

<div class="code-max-height">

```json
{
  "antithesis_assert": {
    "assert_type": "always",
    "display_type": "Bombadil property",
    "condition": false,
    "message": "noConsoleErrors",
    "hit": true,
    "must_hit": true,
    "id": "noConsoleErrors",
    "details": {
      "violation": {
        "Always": {
          "violation": {
            "False": {
              "condition": "() => consoleErrors.current?.length === 0",
              "snapshots": [
                {
                  "name": "consoleErrors",
                  "value": [
                    {
                      "level": "error",
                      "message": "oh no you pressed too much"
                    }
                  ]
                }
              ]
            }
          }
        }
      }
    }
  }
}
```

</div>

Everything we need to identify the violation is in that object, and we can use `machine events` to see it. The command lists it as `failed` because `hit` is true and `condition` is false.

Bombadil evaluates every assertion itself during its run, one for each property, whether the specification defines it or it is one of Bombadil's defaults, such as `noConsoleErrors`. The machine itself does not evaluate assertions, and the `machine events` command simply reads what the SDK reported. Since Bombadil reports only `Always` assertions, in our runs each one is either `passed` or `failed`. And since the SDK reports only a property’s first pass and first failure, the events tell us which properties failed in a given Bombadil process, but not how many times.

### Coverage

Properties tell us whether a branch led to a violation, but not what code it reached. Two branches may both pass every property Bombadil checks, yet one may have reached parts of the program the other did not. This is where **coverage** comes in. Coverage tells us which parts of the program exploration has reached, and which it has not.

The kind of coverage Bombadil reports is edge coverage. The name comes from the control-flow graph, a way to draw the possible paths through a program: blocks of code are the nodes and the transitions between them are the edges. In Bombadil's case, an edge is a transition the page's script makes from one block of code to the next, such as from an `if` into its body, so reaching an edge means the script took that path. Here is the click handler of the page in our browser example of Part 2, drawn as such a graph:

<figure class="post-figure">
<svg viewBox="0 0 760 300" role="img" aria-labelledby="cf-title cf-desc" style="width:100%;height:auto;max-width:760px;display:block;margin:0 auto;font-family:inherit">
<title id="cf-title">The click handler as a control-flow graph</title>
<desc id="cf-desc">Three blocks. The first, count++ and if (count >= 3), runs on every click. An edge labelled count >= 3 leads from it to the second block, console.error, and is taken for the first time on the third click. An edge labelled count < 3 leads from the first block to the end of the handler, and an edge leads from console.error to the end of the handler.</desc>
<style>.cf-f{fill:currentColor;fill-opacity:.06;stroke:currentColor;stroke-opacity:.45;stroke-width:1.2}.cf-e{fill:none;stroke:currentColor;stroke-opacity:.55;stroke-width:1.6}.cf-eh{fill:currentColor;fill-opacity:.55}.cf-a{fill:none;stroke:var(--tf-cta);stroke-width:2}.cf-ah{fill:var(--tf-cta)}.cf-t{fill:currentColor;font-size:13.5px;font-weight:600}.cf-s{fill:currentColor;fill-opacity:.65;font-size:12px;font-style:italic}.cf-m{fill:currentColor;font-size:13px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}.cf-l{fill:currentColor;font-size:12.5px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}</style>
<text class="cf-s" x="380" y="18" text-anchor="middle">click</text>
<path class="cf-e" d="M380,24 V44"/><path class="cf-eh" d="M380,53 l-5,-9 h10 z"/>
<rect class="cf-f" x="250" y="54" width="260" height="58" rx="8"/>
<text class="cf-m" x="380" y="79" text-anchor="middle">count++;</text>
<text class="cf-m" x="380" y="99" text-anchor="middle">if (count &gt;= 3)</text>
<path class="cf-a" d="M300,113 C300,145 190,145 190,169"/><path class="cf-ah" d="M190,178 l-5,-9 h10 z"/>
<text class="cf-l" x="125" y="140" text-anchor="middle">count &gt;= 3</text>
<text class="cf-s" x="125" y="157" text-anchor="middle">first taken on the third click</text>
<path class="cf-e" d="M460,113 C460,175 590,175 590,229"/><path class="cf-eh" d="M590,238 l-5,-9 h10 z"/>
<text class="cf-l" x="552" y="150">count &lt; 3</text>
<rect class="cf-f" x="40" y="178" width="300" height="44" rx="8"/>
<text class="cf-m" x="190" y="205" text-anchor="middle">console.error(…)</text>
<path class="cf-e" d="M341,200 C410,200 410,260 470,260"/><path class="cf-eh" d="M479,260 l-9,-5 v10 z"/>
<rect class="cf-f" x="480" y="238" width="220" height="44" rx="8"/>
<text class="cf-t" x="590" y="265" text-anchor="middle">end of the handler</text>
</svg>
<figcaption>The page's click handler as a control-flow graph: its blocks are the nodes, and the transitions between them are the edges. The transition into the body of the <code>if</code> is taken for the first time on the third click.</figcaption>
</figure>

To measure coverage, a program is instrumented: code is added to it that records each edge as the program takes it. The instrumented program numbers its edges and registers them with `init_coverage_module`. The machine keeps track of each such group of numbered edges as a coverage **module**. As the program runs, it reports each edge it reaches with `notify_coverage`, and the machine records the edge the first time it appears along a run's history. In that sense, each coverage record is a discovery of a **new edge**.

We will see these records in Part 2, in the browser example, where Bombadil reports the edges of the click handler above. The five terminal examples report none. Bombadil gets its coverage from the JavaScript of the web page it tests, and its terminal driver does not instrument the program it drives. That is why, besides the terminal examples, we also ran a browser example.

### Every record is a point in the run

Decisions, events and new edges are the three kinds of **record** the machine keeps through the library. Ordinarily, a record tells us that something happened, but in a deterministic machine, it can also tell us where to go to find it again. Because the machine keeps each record at the entry where it occurs, we can use any of them to get back to a particular point in execution. We write such a point as the kind of record and its number in the run. For example, `decisions:4321` is the point just before the run's 4321st decision is answered. That makes a decision point particularly useful: it takes us to the request before the machine has answered it, so we can supply a different answer. The `events:57` is the point where the 57th event was reported, and the `coverage:812` is the point where the 812th new edge was recorded. If an event interests us, we can branch from there with `machine fork <run> --at events:57`, or with `machine go <run> events:57`, which also switches the machine onto the new branch. If we are looking for new coverage, `machine run <run> --until coverage=+1` runs until the next new coverage edge is reported.

Each record also carries the entry at which it was written, so we can see where a point is before we go there. `machine events` shows the entry of each event in its ENTRIES column, and `machine output <run> --source decisions` and `--source coverage` list decisions and new edges the same way. For example, here are the first four decisions of the browser run we will look at in Part 2:

```
$ machine output page --source decisions -n 1:4 --wide
ENTRIES           SOURCE     LINE      OUTPUT
99683             decisions  1         {"decision":1,"site":"0x9df013c974ce0890","value":13371714331104541858,"count":0,"rule":0,"tid":388,"tgid":388,"vcpu":1}
99683             decisions  2         {"decision":2,"site":"0x13b3a7a4348e199d","value":3414273497128484410,"count":0,"rule":0,"tid":388,"tgid":388,"vcpu":1}
99683             decisions  3         {"decision":3,"site":"0x36219adb17de2cd8","value":17306470551232392719,"count":0,"rule":0,"tid":388,"tgid":388,"vcpu":1}
103590            decisions  4         {"decision":4,"site":"0x9df013c974ce0890","value":13884168018884983096,"count":1,"rule":0,"tid":388,"tgid":388,"vcpu":1}
```

Each line is one decision. The ENTRIES column is the entry at which it was recorded: the first three decisions were all made at entry 99683, and the fourth at entry 103590. The JSON gives the decision's number, its site, the value Bombadil got back, the site's count before it, the rule that answered it, and the task that asked. The site appears here by its id, a 64-bit hash of its name. A rule is a way to override the answers at a site, which we will use in Part 2, and 0 means the answer came from the default stream. The task is given by its thread id, `tid`, and its process, the thread group `tgid`. We can see that decisions 1 and 4 are at the same site, and its count went from 0 to 1. After decision 4, the site has made two decisions, so when it asks again, the machine returns the third value of its default stream.

## Who makes the calls

We now know what the machine can record through the library and how those records give us points to branch from. But we said we would do all this without changing Bombadil or its specifications. Where, then, do the [calls to the library](/blog/making-bombadil-exclaim-libvoidstar-dlopen-successful/#the-interface-to-the-fuzzer) come from? In our examples none is written in the specification. Bombadil makes them all itself, as the figure at the start of the previous section shows.

Take a generator such as `{ Text: [1, 10] }`, which asks for text of 1 to 10 characters. It tells Bombadil what sort of text to generate, but not which text. The specification works this way throughout: it describes a tree of actions with integer weights, which make some actions more likely to be picked than others, and leaves the choosing to Bombadil. The JavaScript in these specifications never draws a random value of its own. Bombadil picks from the tree and generates the values itself, which is why every decision site we found is in Bombadil and none is in the specifications.

Properties work the same way. The spec author writes them, or simply takes Bombadil’s defaults, and Bombadil does the rest: it evaluates each one and reports the result. A specification has no way to write an event of its own, so every event we saw came from Bombadil too.

The same is true of the state boundaries. It is Bombadil that captures each new screen or page and marks the boundary. It marks them only when `ANTITHESIS_OUTPUT_DIR` is set, because Bombadil takes the variable as a sign that it runs inside Antithesis. `machine disks build` sets it for each Compose service that does not set its own. So nothing to add to the spec either.

Coverage is a little different. The code we want to measure is not Bombadil's but the program it tests, and yet Bombadil gets coverage from that program without asking us to instrument anything. Our first attempt did not go well, though. We tried a counter page with no branches, opened from a file, and it reported no coverage at all. To see why, we have to look at how Bombadil instruments a page.

Chromium fetches the page and its scripts, and Bombadil, through the DevTools protocol, intercepts the responses on their way in. It rewrites the JavaScript, both script files and inline scripts by default, so that every block of code, as it runs, increments a counter for the edge that led to it, in a map of 65,536 counters inside the page. The counter is picked by a hash of the edge, so 65,536 is the map's capacity, not the number of edges the page has. Two different edges may therefore end up at the same counter. At each state, Bombadil reads that map and reports every edge it has not seen before, in the module `bombadil.tsv`.

Our counter page gave it nothing to work with. Opened from a file, it came through `file://` rather than HTTP, so there was no response to intercept, and its script had no branch to instrument anyway. The terminal examples are simpler still: the terminal driver drives a native binary from outside, through a pseudo-terminal, and there is no JavaScript anywhere for Bombadil to rewrite.

## What the terminal examples tell us

So far we have looked at each kind of record on its own. Now let's see them together in a whole run: how Bombadil uses its decision sites, and how those decisions relate to the states it reports. For that, we ran the five terminal examples again, `cat`, `nano`, `tb`, `btop` and `tetris`, 20 seconds each, one after another. This time we used the Bombadil binary that loads the library. To run them, we created a session of 2 vCPUs and 4 GB, which holds the machines we create, built a disk from the Compose environment of the example in [`examples/compose/bombadil-antithesis-terminal`](https://github.com/testflows/Machine/tree/main/examples/compose/bombadil-antithesis-terminal), and created a machine named `examples` from that disk:

```
$ machine sessions create bombadil --cpus 2 --mem 4G
$ cd examples/compose/bombadil-antithesis-terminal
$ docker compose build
$ machine disks build --compose . bombadil-antithesis-terminal
$ machine create examples --disk bombadil-antithesis-terminal --cpus 2 --mem 2048
$ machine run examples --until 'console~tetris exited' --within 10m
```

Earlier, we saw seven decision sites across the whole run. To break them down by example, we can use the fact that each example runs as its own Bombadil process, and every decision and event records the process that made it, as the `tgid` we saw in the decision output earlier. This lets us see how the draws and events are distributed among the five examples:

{% html div class="styled-table" %}
| Example | Decisions | Sites | State boundaries | Actions | Decisions per action | Assertions | Events |
|---|--:|--:|--:|--:|--:|---|--:|
| `cat` | 2,160 | 3 | 914 | 913 | 2.4 | 3 passed | 918 |
| `nano` | 3,232 | 5 | 1,295 | 1,294 | 2.5 | 1 passed, 1 failed | 1,298 |
| `tb` | 993 | 1 | 994 | 993 | 1.0 | 2 passed | 997 |
| `btop` | 1,711 | 7 | 681 | 680 | 2.5 | 2 passed | 684 |
| `tetris` | 2,300 | 3 | 1,063 | 1,062 | 2.2 | 1 passed | 1,065 |
| **All five** | **10,396** | **7** | **4,947** | **4,942** | **2.1** | **9 passed, 1 failed** | **4,962** |
{% endhtml %}

Here is the same data as a bar graph, the decisions and state boundaries of each example side by side:

<figure class="post-figure">
<svg viewBox="0 0 760 270" role="img" aria-labelledby="ds-title ds-desc" style="width:100%;height:auto;max-width:760px;display:block;margin:0 auto;font-family:inherit">
<title id="ds-title">Decisions and state boundaries of each terminal example</title>
<desc id="ds-desc">Decisions and state boundaries in 20 seconds of each example. cat: 2,160 decisions, 914 state boundaries. nano: 3,232 and 1,295. tb: 993 and 994. btop: 1,711 and 681. tetris: 2,300 and 1,063.</desc>
<style>.ds-d{fill:var(--tf-cta)}.ds-b{fill:currentColor;fill-opacity:.4}.ds-ax{stroke:currentColor;stroke-opacity:.35;stroke-width:1}.ds-l{fill:currentColor;font-size:14px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}.ds-v{fill:currentColor;fill-opacity:.8;font-size:12.5px}.ds-k{fill:currentColor;font-size:13px}</style>
<rect class="ds-d" x="110" y="14" width="14" height="14" rx="3"/><text class="ds-k" x="132" y="26">Decisions</text>
<rect class="ds-b" x="230" y="14" width="14" height="14" rx="3"/><text class="ds-k" x="252" y="26">State boundaries</text>
<path class="ds-ax" d="M110,44 V256"/>
<text class="ds-l" x="98" y="70" text-anchor="end">cat</text>
<rect class="ds-d" x="110" y="50" width="378.0" height="14" rx="3"><title>cat: 2,160 decisions</title></rect><text class="ds-v" x="494.0" y="61.5">2,160</text>
<rect class="ds-b" x="110" y="67" width="159.9" height="14" rx="3"><title>cat: 914 state boundaries</title></rect><text class="ds-v" x="275.9" y="78.5">914</text>
<text class="ds-l" x="98" y="112" text-anchor="end">nano</text>
<rect class="ds-d" x="110" y="92" width="565.6" height="14" rx="3"><title>nano: 3,232 decisions</title></rect><text class="ds-v" x="681.6" y="103.5">3,232</text>
<rect class="ds-b" x="110" y="109" width="226.6" height="14" rx="3"><title>nano: 1,295 state boundaries</title></rect><text class="ds-v" x="342.6" y="120.5">1,295</text>
<text class="ds-l" x="98" y="154" text-anchor="end">tb</text>
<rect class="ds-d" x="110" y="134" width="173.8" height="14" rx="3"><title>tb: 993 decisions</title></rect><text class="ds-v" x="289.8" y="145.5">993</text>
<rect class="ds-b" x="110" y="151" width="174.0" height="14" rx="3"><title>tb: 994 state boundaries</title></rect><text class="ds-v" x="290.0" y="162.5">994</text>
<text class="ds-l" x="98" y="196" text-anchor="end">btop</text>
<rect class="ds-d" x="110" y="176" width="299.4" height="14" rx="3"><title>btop: 1,711 decisions</title></rect><text class="ds-v" x="415.4" y="187.5">1,711</text>
<rect class="ds-b" x="110" y="193" width="119.2" height="14" rx="3"><title>btop: 681 state boundaries</title></rect><text class="ds-v" x="235.2" y="204.5">681</text>
<text class="ds-l" x="98" y="238" text-anchor="end">tetris</text>
<rect class="ds-d" x="110" y="218" width="402.5" height="14" rx="3"><title>tetris: 2,300 decisions</title></rect><text class="ds-v" x="518.5" y="229.5">2,300</text>
<rect class="ds-b" x="110" y="235" width="186.0" height="14" rx="3"><title>tetris: 1,063 state boundaries</title></rect><text class="ds-v" x="302.0" y="246.5">1,063</text>
</svg>
<figcaption>Decisions and state boundaries in 20 seconds of each example. Every action begins with a pick, and most actions draw additional values. tb draws only the pick.</figcaption>
</figure>

How did we count the actions? Bombadil does not report this count through the library, but we can derive it from the decisions. In every example, one site draws exactly once per state, except for the last state, after which Bombadil stopped: 913 draws for 914 states in `cat`, 993 for 994 in `tb`. That site is Bombadil picking its next action. Every other decision asks for a value for the action it picked, such as which key to press. Interestingly, the `tb` example makes no other decisions at all. Its spec has a single action, typing the fixed command `query_transfers timestamp_min=123 timestamp_max=456`, so there is no value to draw, only the pick.

The rest of the table adds up just as neatly. The Sites column sums to 19, yet the run has only seven distinct sites: all five examples run the same Bombadil binary, so they share its sites. And each example's event count is its state boundaries plus its reported assertions plus one `antithesis_sdk` event, the SDK announcing itself when Bombadil starts.

When we first ran these examples, in [Why Run Bombadil in a Deterministic Hypervisor?](/blog/why-run-bombadil-in-a-deterministic-hypervisor/), the only account of what Bombadil did was its own output. Now the run itself holds the random values behind every action, all 10,396 of them, and every point where Bombadil marked a state boundary.

That includes the failure. As in [that first run](/blog/why-run-bombadil-in-a-deterministic-hypervisor/#what-we-found), `nano` violated `hasStandardBindings`, the property that checks that nano shows its standard key bindings, Help, Exit and Read, in the bottom two lines of the screen. This time, though, the violation is an event, `events:2024`, and the run holds every decision that led to it.

## What we learned and what's next

Once Bombadil finds the library, the run holds much more than Bombadil's own output. Every request for a random value becomes a decision at a site, and every state boundary and property result becomes an event. In a web page, every new edge Bombadil reads from the script becomes coverage, and each of these records is a point in the run that we can branch from.

What surprised us is how few places in Bombadil actually draw random values. In the five terminal examples, it made 10,396 decisions at just seven sites, and one of those sites draws once for every action Bombadil takes. That site is where Bombadil picks its next action, and so it is where we can change what Bombadil does next.

That is exactly what we will do in the second part, [Taking the Wheel: Steering Bombadil Through libvoidstar](/blog/taking-the-wheel-steering-bombadil-through-libvoidstar/), where we go from watching Bombadil to steering it. Using a small web page from Bombadil's own integration tests, we will show how to go back to a state before a failure, answer two decisions at the pick site differently, and see what that does to the failure.
