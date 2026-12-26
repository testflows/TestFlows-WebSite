---
post: true
title: "Using AI to Beat NetHack with a Deterministic Hypervisor: The Road to Ascension"
seo_title: "Using AI to Beat NetHack with a Deterministic Hypervisor: The Road to Ascension"
description: "How we used Codex and TestFlows Machine to explore NetHack's state space, reach ascension and replay all 20,675 turns in a deterministic hypervisor."
date: 2026-12-24 09:00:00
author: Vitaliy Zakaznikov
tags: [Deterministic hypervisor, Deterministic simulation]
keywords: NetHack, Valkyrie, ascension, Codex, GPT-6.3 Astra, AI agents, TestFlows Machine, deterministic simulation testing, checkpoints, branches, rewind
card_art: _card_art/using-ai-to-beat-nethack-with-a-deterministic-hypervisor.jpg
card_art_x: 48%
icon: fas fa-terminal pt-5 pb-5
---

When we [introduced the Machine](/blog/introducing-testflows-machine-self-service-deterministic-simulation-testing-environment/#agent-first-but-for-the-human-in-the-loop), we drew a little picture to show how you and an AI agent could use a deterministic simulation environment to explore the state space of a program together. “Every run is one path through the state space of your software,” we wrote under the picture. In this article, we'll put that idea to the test and see if, together with an AI agent, we can find a winning path through [NetHack](https://www.nethack.org/)'s rather complicated state space without modifying a single line of NetHack's source code in the process.<!-- more --> To explore more than one path through the same game, we wrote a **[NetHack harness](https://github.com/testflows/Machine/tree/main/examples/nethack)** that let the agent try several moves from exactly the same position and see where each one led. As we played, we put what we learned into a [strategy guide](https://github.com/testflows/Machine/blob/main/examples/nethack/STRATEGY.md) the agent could consult along the way.

So, why NetHack? Give a Valkyrie, one of the characters you can play in NetHack, a wand and put her in a room with a monster. Should she use the wand? That depends on the monster, what the wand does, whether she knows what it does and whether it has any charges left. And that's just one monster and one wand.

In the course of a game she'll have to make quite a few such decisions on her way down into the dungeon to retrieve the Amulet of Yendor, and more on her way back up. Even then, she still has to cross the four Elemental Planes and offer the Amulet to her god on the Astral Plane. That's how you win the game, or ascend, as it's called in NetHack. And if you die along the way, you get to start all over in a new dungeon.

Given this complexity, it's no wonder people have used NetHack to study [how well a language model can play it](https://arxiv.org/html/2403.00690v1). The team at Antithesis also described how they [used a fuzzer to find a path to ascension](https://antithesis.com/blog/2026/nethack/), and [GPT-6 Astra had already won](https://github.com/kenforthewin/nethack_astra) playing NetHack 3.6.7 through a remote terminal on Hardfought in 37,140 turns.

So naturally, we were curious to see what an agent could do if we gave it the power of deterministic execution and a second chance. Suppose it decides to zap the monster with that wand and, in the process, gets our Valkyrie killed. By the time the agent finds out what the wand does, it's a little late to make use of that knowledge. Or is it? With a deterministic hypervisor we can put our Valkyrie back in the same room with the same monster and the same wand. Only now the agent knows what the wand does. And we'd already tried something of the sort in [our first adventure](/blog/playing-nethack-in-a-deterministic-hypervisor-changing-fates/), when a snake killed our Valkyrie, Hero. We let Claude go back and try three other ways of dealing with the snake, and by the time we finished the article, Hero was alive in all three timelines.

What we left unanswered there was which of the three games to keep playing. So this time we wanted to find a way for the program to keep making that choice throughout the game, until we found a path to ascension.

<figure class="post-figure game-quote">
<a href="/images/using-ai-to-beat-nethack-with-a-deterministic-hypervisor.webp"><img loading="eager" src="/images/using-ai-to-beat-nethack-with-a-deterministic-hypervisor.webp" width="1254" height="1254" alt="Hero raises the Amulet of Yendor in the golden light of the Astral Plane."></a>
<figcaption>
<span>Astral Plane · Turn 20,675</span>
<q>Mortal, thou hast done well! In return for thy service, I grant thee the gift of Immortality!</q>
<cite>Tyr, NetHack 3.6.7</cite>
</figcaption>
</figure>

And on December 23, 2026, we got our first ascension with GPT-6.3 Astra through Codex using our [TestFlows Machine](/machine/). Once again we played a lawful dwarven Valkyrie called Hero, helping the agent when it got stuck and changing the program as we learned more about the game. And since we were playing inside a deterministic hypervisor, we could try each improvement on the very game that had given us trouble.

The result? Here are the 20,675 turns of our winning game condensed into 85 seconds of highlights. If you follow the `@`, which is our Hero, you'll see her sit on a throne and get a wish about ten seconds into the recording. If you miss it, select *A throne wish*.

{% html div data-term-frames="/casts/using-ai-to-beat-nethack-with-a-deterministic-hypervisor.json" data-term-title="NetHack · Highlights" data-term-poster="9.583" %}
The recording plays with JavaScript enabled.
{% endhtml %}

At that speed it's easy to miss just how lucky Hero was. Let's take a closer look at that throne.

## Controlling your luck

Count the `sit` commands in the [winning path](https://github.com/testflows/Machine/blob/main/examples/nethack/ascension/p30431.tsv) and you'll see that Hero sat on a throne eight times and got eight wishes. A wish lets you ask for something you might otherwise spend a good part of the game looking for, so when we got our first wish on dungeon level 10, we asked for a suit of gray dragon scale mail to give Hero magic resistance.

```text
You sit on the opulent throne.  You may wish for an object.
For what do you wish?
B - a greased gray dragon scale mail.
The throne vanishes in a puff of logic.
```

And if you look at commands 2,099 through 2,102, you might wonder why we spent time searching when we already knew where the throne was.

| Turn | What we typed | What we asked Hero to do |
| ---: | --- | --- |
| 8,161 | `:` | Look at what's under her feet |
| 8,181 | `27s` | Search 27 times |
| 8,181 | `:` | Look again |
| 8,182 | `#sit` | Sit down |

Now, this is where playing NetHack inside a deterministic hypervisor gets particularly interesting. Suppose we let the AI agent have Hero sit down on the throne and, much to our disappointment, she doesn't get a wish. Well, why don't we just rewind the whole machine to the point where Hero was still standing and have her try again? After all, we can do that without making a single change to NetHack itself. There is, however, one little complication. In rewinding the machine, we also restore the state of NetHack's random number generator, so we can have Hero sit down on that throne a thousand times and, much to our continued disappointment, she'll get exactly the same result every time.

What we need to do is give NetHack an opportunity to use up a few random numbers before Hero sits down again. And what could be simpler than having her spend a few turns searching? While she's busy searching, the monsters can go about their business, giving the game ample opportunity to do just that.
So we gave the agent a [throne action](https://github.com/testflows/Machine/blob/main/examples/nethack/actions/agent.py#L1336-L1473) that takes a checkpoint of the machine while Hero is standing on the throne and then has her sit down. If she doesn't get a wish, the program rewinds the machine to that same checkpoint and asks her to search one more time than on the previous attempt before sitting down again.

Incidentally, if you look at the table above, you'll notice that although we asked Hero to search 27 times, only 20 turns went by. This is because NetHack can interrupt a search, so asking Hero to search 26 times and then 27 could very well have her sitting down on the same turn both times. We therefore had to read the turn number off the screen to see how far she'd actually got and, of course, make sure nobody was trying to kill her while she was busy searching for something she'd already found.

So how lucky were we? Well, with a deterministic hypervisor, as lucky as we wanted to be.

## Playing the game

With our luck sorted out, we began to wonder how much of the rest of the game we could leave to the program. After all, once the agent had decided to try for a wish, the program did all the searching, sitting down and rewinding on its own.

Take something as ordinary as walking down a corridor. In our first article, just to move Hero one square we had to issue three Machine commands, one to send a key, another to run the machine and a third to read the screen. Imagine asking the agent which way to go next at every square of every corridor on the way down to dungeon level 47 and back.

So, much as we'd done with the throne, we decided to let the agent choose the route and left the details of getting Hero there to the program. For example, [here's how the agent can ask Hero](https://github.com/testflows/Machine/blob/main/examples/nethack/HARNESS.md) to walk four squares west and two squares north.

```json
{
  "task": "advance",
  "path": "hhhhkk",
  "limit": 40,
  "hp_below": 0.7,
  "reason": "Reach the north passage"
}
```

Each `h` takes Hero one square west and each `k` one square north, or so we'd like to think. But why allow 40 commands to move six squares?

Suppose there's a monster immediately to the west of Hero. Our very first `h` may get her into a fight, and even if she hits the monster, she'll still have all four squares to go. If we blindly send the remaining five keys, she'll turn north at least one square too soon, assuming she gets past the monster at all.

Just as we had to check the turn number after a search, we now have to check Hero's position after each move to see whether she's actually moved. We do this inside the machine, where [our driver](https://github.com/testflows/Machine/blob/main/examples/nethack/disk/driver.py) runs an unmodified copy of [NetHack 3.6.7](https://github.com/NetHack/NetHack/tree/ed600d9f0f3c37677418f0150f59363ca641f3dc) in a pseudo-terminal. The driver receives orders over `ttyS2`, sends keystrokes to the game and reads the screen after each command. It also copies the terminal output to `ttyS1`, allowing us to watch the game as it progresses and to make the recordings you see in this article.

As we'll see in a moment, we went from playing one branch at a time to having a single agent play eight branches of the same game at once. Here's how our order to walk down the corridor makes its way through the harness to one of them.

<figure class="post-figure">
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 432" role="img" aria-labelledby="nh-title nh-desc" style="display:block;width:100%;height:auto;max-width:457.5px;min-width:0;margin:auto;font-family:inherit">
<title id="nh-title">How one Codex agent plays eight branches of NetHack</title>
<desc id="nh-desc">The agent sees eight screens and can send each worker a different order. The harness keeps paths and discoveries outside the machines. In branch four the driver receives an advance task, sends one key at a time to NetHack, checks the screen and reports each step to the worker.</desc>
<defs>
<marker id="nh-tip" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path fill="var(--tf-cta)" d="M0 0 8 4 0 8Z"/></marker>
<g id="nh-slot"><rect width="48" height="34" rx="6" fill="currentColor" fill-opacity=".055" stroke="currentColor" stroke-opacity=".32"/></g>
</defs>
<g fill="currentColor" text-anchor="middle" font-size="16">
<rect x="126" y="3" width="248" height="43" rx="9" stroke="var(--tf-cta)" stroke-width="1.6" fill="var(--tf-cta)" fill-opacity=".09"/>
<text x="250" y="31" font-weight="bold" font-size="19">One Codex agent</text>
<path d="M167 46V98" stroke="var(--tf-cta)" stroke-width="2" marker-end="url(#nh-tip)"/><path d="M333 99V47" stroke="var(--tf-cta)" stroke-width="2" marker-end="url(#nh-tip)" fill="none"/>
<text x="153" y="78" text-anchor="end">Orders</text>
<text x="347" y="78" text-anchor="start">Eight screens</text>
<rect x="5" y="100" width="490" height="132" rx="11" fill="currentColor" fill-opacity=".025" stroke="currentColor" stroke-opacity=".4"/>
<text x="250" y="127" font-weight="bold" font-size="18">NetHack harness</text>
<text x="250" y="150">Pool of paths and shared discoveries</text>
<text x="250" y="174" font-size="15">One worker per branch</text>
<g transform="translate(16 185)" font-family="monospace">
<use href="#nh-slot"/><use href="#nh-slot" x="60"/><use href="#nh-slot" x="120"/>
<rect x="180" width="48" height="34" rx="6" fill="var(--tf-cta)" fill-opacity=".16" stroke="var(--tf-cta)" stroke-width="2"/>
<use href="#nh-slot" x="240"/><use href="#nh-slot" x="300"/><use href="#nh-slot" x="360"/><use href="#nh-slot" x="420"/>
<text y="23" x="24 84 144 204 264 324 384 444">12345678</text>
</g>
<g stroke="var(--tf-cta)" stroke-width="2" fill="none" marker-end="url(#nh-tip)">
<path d="M209 220V321"/><path d="M231 322V220"/>
</g>
<text x="195" y="263" text-anchor="end" font-family="monospace">advance hhhhkk</text>
<text x="246" y="263" text-anchor="start">Result of each step</text>
<text x="265" y="291" font-family="monospace" font-size="15">ttyS2</text>
<rect x="5" y="305" width="490" height="122" rx="11" fill="var(--tf-cta)" fill-opacity=".035" stroke="var(--tf-cta)" stroke-dasharray="5 4"/>
<rect x="28" y="323" width="207" height="59" rx="7" stroke="currentColor" stroke-opacity=".4" fill="currentColor" fill-opacity=".04"/>
<text x="131" y="347" font-weight="bold">Driver</text>
<text x="131" y="369" font-size="15">Checks each move</text>
<rect x="345" y="323" width="135" height="59" rx="7" stroke="currentColor" stroke-opacity=".4" fill="currentColor" fill-opacity=".04"/>
<text x="412" y="347" font-weight="bold">NetHack</text>
<text x="412" y="369" font-size="15">3.6.7</text>
<g stroke="var(--tf-cta)" stroke-width="2" fill="none" marker-end="url(#nh-tip)">
<path d="M235 344H344"/><path d="M345 359H236"/>
</g>
<text x="290" y="338" font-size="15">Keys</text>
<text x="290" y="377" font-size="15">Screen</text>
<text x="250" y="413" font-weight="bold">Inside the machine running branch 4</text>
</g>
</svg>
<figcaption>In branch 4, the agent has asked the driver to move four squares west and two north. While the driver plays out those moves, the agent can decide what to do in the other seven branches.</figcaption>
</figure>

But how does the driver know when to turn north? For this, we gave it an [advance task](https://github.com/testflows/Machine/blob/main/examples/nethack/actions/tasks.py#L977-L1134) that works out the coordinates of the next square and keeps trying to get Hero there, opening a door or fighting a monster along the way if necessary. Only when Hero reaches that square does the driver move on to the next letter in the route.

Of course, having given the driver permission to fight monsters on our behalf, we were left with the question of how long we should let it keep fighting. After all, there's little point in getting Hero to the right square if she arrives there dead. So after some experimentation we set `hp_below` to `0.7`, so the driver stops when Hero has 70% or less of her maximum hit points left. It also stops if she loses at least a fifth of her maximum hit points in a single move or ends up on an unexpected square. In each case, it's up to the agent to decide whether or not to press on.

## Which game do we keep playing?

Suppose the agent decides to press on and gets Hero through the passage with only a few hit points left. At the throne we were quite happy to rewind after an unsuccessful attempt. Here we'd like to go back and see if we can get her through in better shape, but what if we never get her through again?

This is where the deterministic hypervisor's ability to `fork` a running game came in handy because we could keep the game in which Hero made it through and [start a branch](https://github.com/testflows/Machine/blob/main/examples/nethack/actions/game.py#L734-L773) just before the fight. But to do that, we need to know where in the machine's execution the fight began. So for every command, even in the middle of an `advance`, the program saves the name of the run and the entry in its log at which the command ended. If we choose an entry where there's no checkpoint, Machine restores an earlier one and replays the recorded execution up to that entry. We can now try a different move on the branch, knowing that if we make a mess of it, we still have Hero waiting for us at the other end of the passage.

And why stop at two games? By the time we won, [one Codex agent was directing eight branches](https://github.com/testflows/Machine/blob/main/examples/nethack/actions/parallel_agent.py), with one worker running each branch. The agent could see all eight screens together and issue one order per branch in a single call, leaving the healthier Valkyries to keep exploring while it thought about a difficult position in one of the other games.

As we forked the game at different points, we gradually built up a [pool of paths](https://github.com/testflows/Machine/blob/main/examples/nethack/actions/paths.py). By keeping the pool outside the machines along with a [shared record of discoveries](https://github.com/testflows/Machine/blob/main/examples/nethack/actions/knowledge.py), we could go back in time and take what we'd learned along with us. For example, once one Valkyrie identifies a polished silver shield as a shield of reflection, all eight know what it looks like. To find out which of them is actually wearing one, we just have to [read each one's inventory](https://github.com/testflows/Machine/blob/main/examples/nethack/actions/kit.py).

Whether Hero is wearing that shield is one of the things we take into account when we give a position a score. You might think that all we had to do now was pick the position with the highest score and keep playing from there.

Well, by the time we won, we'd made 6,775 tries and rewound the machine 16,380 times. You'd think we'd have covered quite a bit of ground, but looking through the history of those tries we came across one position we seemed particularly fond of. An ice troll had blinded Hero with a wand of lightning, leaving her with 89 hit points, and from that very same entry we made 101 attempts to get her out of trouble, with 392 rewinds between them. Having eight workers was of very little use if we kept sending them back to the same blind Valkyrie.

The longer we went without making progress, the more reason we had to question our choice of a starting point. So we made the [chance of trying a lower-ranked path](https://github.com/testflows/Machine/blob/main/examples/nethack/autonomous_play.py#L805-L851) depend on how long we'd been stuck.

```python
def exploration_chance(plateaus):
    """Increase exploration after each batch without a new best position."""
    return min(50, 5 + 9 * max(0, plateaus)) / 100
```

When we start a batch of games in parallel, the first worker takes the highest-ranked path. For each of the others, the chance of trying a lower-ranked path starts at 5% and goes up by nine percentage points for every batch in which we fail to improve on our best position. After five such batches the probability increases to 50%, and as soon as we make progress it drops back to 5%.

Of course, this still leaves us with the question of what we consider progress in the first place.

## Determining what counts as progress

Just what we meant by progress changed considerably on turn 16,541, when Hero picked up the Amulet of Yendor on dungeon level 47. Up to that point we'd have been quite pleased to see her get from level 46 to level 47, and now the very first thing we wanted her to do was get back to level 46.

To decide **which game to continue**, we modified the program to compare only those Valkyries who have the Amulet and give preference to the ones who've made it further up the dungeon. But how does the agent decide **what to do in that game**? To help it, we wrote a [strategy guide](https://github.com/testflows/Machine/blob/main/examples/nethack/STRATEGY.md) and [a little Python code](https://github.com/testflows/Machine/blob/main/examples/nethack/actions/strategy.py#L245-L257) to select passages from the guide based on what NetHack prints.

Fortunately, on the way down we'd kept track of the stairs leading back up. You'd think that once we knew where the stairs were, we'd at least know which level we'd be on after climbing them. But in Gehennom, the lower part of the dungeon, a “mysterious force” can send you elsewhere on the same level or even further down when you try to climb the stairs with the Amulet. So the strategy guide tells the agent to check both the level and the square before following the next part of the route. And if it decides to rewind and try the stairs again, it should vary the timing, just as we did when we were trying to get a wish out of the throne.

To see what advice the agent gets when the game mentions that mysterious force, you can run the following command from `examples/nethack` after [installing the dependencies](https://github.com/testflows/Machine/blob/main/examples/nethack/HARNESS.md#install-and-test). You won't need a Machine session or a model for this.

```bash
./run.py strategy amulet-movement
```

So if you have a better idea of what to do about that mysterious force, you can change the guide, fork the run just before Hero climbs the stairs and let the agent try your suggestion. Think of how much playing we'd have to do just to try out one idea if we had to start a new game, find the Amulet and get back to those stairs. With a deterministic execution environment, we can start right there on the stairs.

## An open door predicament

Of course, knowing where to go didn't always help. Once we reached the Astral Plane, even our preference for a healthy Valkyrie got us into trouble. It could cost Hero so many hit points to fight her way into a temple that, as soon as she got in, the program would prefer to carry on playing from the position just outside. Since the altar we needed was inside, we kept one of those badly injured Valkyries and let the agent play one move at a time.

On turn 20,668, Hero was blind, levitating and down to 33 hit points. We sent `b` three times to move her southwest through the open door of the west temple, and there she was, still at (14, 10). We hadn't even spent a turn. So why couldn't she get through the open door?

It turns out that in NetHack you can't walk diagonally through an open door. Could we zap it with our wand of digging? Codex [looked up the rule in NetHack's source](https://github.com/NetHack/NetHack/blob/ed600d9f0f3c37677418f0150f59363ca641f3dc/src/dig.c#L1505-L1517) and found that the code for removing a door checks whether it's closed or secret.

So, to get through the open door, we closed it.

```text
The door resists!
The door closes.  It hits!  It hits!  It hits!  It hits!  It hits!
```

We zapped the door, checked our inventory and tried `b` again, and this time Hero stepped through with 20 hit points left. One more step west put her three squares from the altar, and it was from that position, at entry `3980703`, that we started the branch on which we finally won.

```text
i    h    h    h    h    #offer
```

With `i` we checked her inventory. And if you were wondering why we allowed 40 commands to move six squares in the `advance` example, here we were, pressing `h` four times to go three squares west. The first `h` got the answer “You hit it.” It took the next three to reach the altar. When we typed `#offer` and NetHack asked what Hero wanted to sacrifice, we answered `F`, the Amulet of Yendor.

```text
You offer the Amulet of Yendor to Tyr...
An invisible choir sings, and you are bathed in radiance...
The voice of Tyr thunders: "Mortal, thou hast done well!"
"In return for thy service, I grant thee the gift of Immortality!"
You ascend to the status of Demigoddess...
```

And there it was, the moment we'd been waiting for. You can watch the whole game below, from character creation to the offering on turn 20,675, or select *West temple* to go straight to the door.

{% html div data-term-frames="/casts/using-ai-to-beat-nethack-with-a-deterministic-hypervisor-full.json" data-term-title="NetHack · Full winning path" data-term-poster="610.458" %}
The recording plays with JavaScript enabled.
{% endhtml %}

## Back to the staircase

Now that you've seen what became of the Amulet of Yendor, let's go back to something of considerably less value. On turn 574, when Hero came down the first staircase, there was some gold on the floor, one square to the southwest. How much gold did our Hero leave behind?

We could stop the video and look at the `$` for as long as we liked, but with the machine's run log we could actually [go back](/docs/machine/#replay) and pick it up!

In the example, `p30431` is the name our program gave the winning path. To go back to the staircase, we need the name of the Machine run in our account, `nh-d6/p30418`, and the entry at which to branch. At entry `33325`, Hero was standing on the stairs about to go down, so we asked Machine to start a branch there.

```bash
$ machine fork nh-d6/p30418 --at '#33325' --name staircase-log --unpublished
```

We hadn't taken a checkpoint on the stairs, so Machine restored the one at entry `30284` and replayed the run up to `33325`. We then asked it to replay the next 43 entries of the winning run, checking each one against the recording as it went along.

```text
$ machine replay nh-d6/staircase-log nh-d6/p30418 --to '#33368'
✔ Replayed 43 entries to entry 33368. Converged.
```

And there was our gold, with all 24 lines of the terminal matching the original screen. The hypervisor had brought us back to turn 574 without our having to ask the agent to play a single turn again. This time we took over and sent `b` to go southwest and `,` to pick up what we found.

```bash
$ machine send nh-d6/staircase-log --device ttyS1 -n b
$ machine run nh-d6/staircase-log --within 1s
$ machine send nh-d6/staircase-log --device ttyS1 -n ','
$ machine run nh-d6/staircase-log --within 1s
$ machine output nh-d6/staircase-log screen --source ttyS1
```

This time Hero stopped to pick up the gold.

```text
You see here 3 gold pieces.
$ - 3 gold pieces.
Dlvl:2 $:3 HP:17(18) Pw:1(1) AC:6 Xp:1/15 T:576
```

So we were three gold pieces better off and still had our winning game intact. If we could replay 43 entries to get back to the gold, why not go back to the very beginning and replay the whole game?

Entry `0` records the CPU configuration, so we started at the first checkpoint, entry `1`, and asked Machine to follow the winning run's lineage all the way to the offering. By then we'd branched so many times that Machine had to replay 251 segments of recorded execution from different runs.

```text
$ machine fork nh-d6/p30418 --at '#1' --name full-log --unpublished
$ machine replay nh-d6/full-log nh-d6/p30418 --to '#3984583'
✔ Replayed 3984582 entries to entry 3984583. Converged.
```

On turn 20,675, still blind, still levitating and with the same 29 hit points, Hero got this message again.

```text
You ascend to the status of Demigoddess...--More--
```

When we compared the terminal output from the two runs at entry `3984583`, it was identical down to the last byte.

## The road to a test we wouldn't have thought of writing

Now let's stop the replay six turns before Hero ascends, just after her [first attempt to close the door of the west temple](https://github.com/testflows/Machine/blob/main/examples/nethack/ascension/p30431.tsv#L16629-L16633). What happens if we zap the door while it's still open?

Using our deterministic hypervisor, we can fork the machine at that very moment and try something different without disturbing our winning game. Let's zap the door with `zfb` and try to walk through it diagonally with `b`. If we read NetHack's source correctly, the door should still be there and Hero should be right where we left her, at (14, 10). That's a fairly simple test once you have a blind, levitating Valkyrie standing diagonally across from an open door on the Astral Plane, with a wand of digging in her inventory.

When we asked the AI agent to find a way to the altar, it never occurred to us that the first 16,628 commands the harness issued in the winning game would make such a convenient setup for a test. Yet getting a program into the state we want to test often accounts for much of the work of writing the test in the first place.

Luckily, in our case, the agent had already done that work for us on its way to the altar. And the door was just one of thousands of places along the way where we could pick up the game and set off in a different direction.

## Summing it up

We had a lot of fun playing NetHack, and we used it to show just how far we can go in exploring the state space of a complex program when we combine an AI agent with a deterministic execution environment.

In NetHack, we got all the way to ascension. Along the way, whenever we learned something we wished we'd known earlier, we could take the agent back to the very point where it could put that knowledge to use. And we did it all without changing a single line of the code under test! But of course, you don't have to be playing NetHack to do this. With [the Machine](/machine/), you can give your AI agent a goal and start exploring the state space of your own software. And if, like us, you only think of a test after the agent has reached its goal, you can go back to the very point where you'd like that test to begin.
