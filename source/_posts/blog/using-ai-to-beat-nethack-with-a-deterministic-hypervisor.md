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

When we [introduced TestFlows Machine](/blog/introducing-testflows-machine-self-service-deterministic-simulation-testing-environment/#agent-first-but-for-the-human-in-the-loop), we drew a little picture to show how you and an AI agent could use a deterministic simulation environment to explore the state space of a program together. “Every run is one path through the state space of your software,” we wrote under the picture. In this article, we'll put that idea to the test and see if, together with an AI agent, we can find a path through a rather complicated state space on which we actually win a game of [NetHack](https://www.nethack.org/).<!-- more --> To explore more than one path through the same game, we wrote a **[NetHack harness](https://github.com/testflows/Machine/tree/main/examples/nethack)** that let the agent try several moves from exactly the same position and see where each one led. As we played, we put what we learned into a [strategy guide](https://github.com/testflows/Machine/blob/main/examples/nethack/STRATEGY.md) the agent could consult along the way.

So, why NetHack? Give a Valkyrie, one of the characters you can play in NetHack, a wand and put her in a room with a monster. Should she use the wand? That depends on the monster, what the wand does, whether she knows what it does and whether it has any charges left. And that's just one monster and one wand.

In the course of a game she'll have to make quite a few such decisions on her way down into the dungeon to retrieve the Amulet of Yendor, and more on her way back up. Even then, she still has to cross the four Elemental Planes and offer the Amulet to her god on the Astral Plane. That's how you win the game, or ascend, as it's called in NetHack. And if you die along the way, you get to start all over in a new dungeon.

Given this complexity, it's no wonder people have used NetHack to study [how well a language model can play it](https://arxiv.org/html/2403.00690v1). We also knew that [GPT-6 Astra had already won](https://github.com/kenforthewin/nethack_astra) playing NetHack 3.6.7 through a remote terminal on Hardfought in 37,140 turns. The team at Antithesis also wrote about how they [used a fuzzer to find a path to ascension](https://antithesis.com/blog/2026/nethack/).

So naturally, we figured an AI agent ought to have an easier time of it if we let it try several moves from exactly the same state of the game. With a deterministic hypervisor, we can do that without changing the game itself. In [our first adventure](/blog/playing-nethack-in-a-deterministic-hypervisor-changing-fates/), a snake killed our Valkyrie, Hero. That wasn't much of a problem, though, as we could just let Claude go back and try three other ways of dealing with the snake. By the time we finished the article, Hero was alive in all three timelines.

That left us with the question of which of the three games we should keep playing. So this time we wanted the program to make that choice and keep making it until we found a path to ascension.

<figure class="post-figure game-quote">
<a href="/images/using-ai-to-beat-nethack-with-a-deterministic-hypervisor.webp"><img loading="eager" src="/images/using-ai-to-beat-nethack-with-a-deterministic-hypervisor.webp" width="1254" height="1254" alt="Hero raises the Amulet of Yendor in the golden light of the Astral Plane."></a>
<figcaption>
<span>Astral Plane · Turn 20,675</span>
<q>Mortal, thou hast done well! In return for thy service, I grant thee the gift of Immortality!</q>
<cite>Tyr, NetHack 3.6.7</cite>
</figcaption>
</figure>

And on December 23, 2026, we got our first ascension with GPT-6.3 Astra through Codex and [TestFlows Machine](/machine/). Once again we played a lawful dwarven Valkyrie called Hero. We'd written a program to do some of the playing for the agent, and when the agent got stuck, we worked with it to improve the program as we went along.

Here are the 20,675 turns of our winning game condensed into 85 seconds of highlights. Follow the `@`. That's our Hero. About ten seconds in, she sits on a throne and gets a wish. If you miss it, select *A throne wish*.

{% html div data-term-frames="/casts/using-ai-to-beat-nethack-with-a-deterministic-hypervisor.json" data-term-title="NetHack · Highlights" data-term-poster="9.583" %}
The recording plays with JavaScript enabled.
{% endhtml %}

So, how lucky can you get?

## Controlling your luck

Count the `sit` commands in the [winning path](https://github.com/testflows/Machine/blob/main/examples/nethack/ascension/p30431.tsv) and you'll see that Hero sat on a throne eight times and got eight wishes. A wish lets you ask for something you might otherwise spend a good part of the game looking for. On dungeon level 10 we used the first wish to get her magic resistance.

```text
You sit on the opulent throne.  You may wish for an object.
For what do you wish?
B - a greased gray dragon scale mail.
The throne vanishes in a puff of logic.
```

Now, if you look at commands 2,099 through 2,102, you might wonder why we spent time searching when we already knew where the throne was.

| Turn | What we typed | What we asked Hero to do |
| ---: | --- | --- |
| 8,161 | `:` | Look at what's under her feet |
| 8,181 | `27s` | Search 27 times |
| 8,181 | `:` | Look again |
| 8,182 | `#sit` | Sit down |

When you rewind the machine to just before Hero sits down, you also restore the state of NetHack's random number generator. So if we simply had her sit down again, we'd get exactly the same result. We had to do something a little differently before she sat down, and searching gave the monsters time to move and the game a chance to use up some random numbers.

So we gave the agent a [throne action](https://github.com/testflows/Machine/blob/main/examples/nethack/actions/agent.py#L1336-L1473). The program checks that there's a throne underfoot, takes one checkpoint and tries sitting down. On a miss it rewinds to that checkpoint, searches a little longer and tries again. It can do all this without asking the model what to do after every miss.

Notice that although we asked Hero to search 27 times with `27s`, only 20 turns went by. Since NetHack can interrupt a search, the program reads the turn number from the screen and skips the sit if it has already tried that turn. It also checks whether Hero was attacked while she was busy looking for something she'd already found.

We still needed a bit of luck each time Hero sat down. What we could control was which attempts we kept, and those are the only ones you see when you count the eight wishes on the winning path.

## Playing the game

The throne is one example of how we divided the work between the agent and the program. In our first article, just to move Hero one square we had to issue three Machine commands, one to send a key, another to run the machine and a third to read the screen. Now imagine asking the agent which way to go next at every square of an empty corridor, all the way down to dungeon level 47 and back.

So we wrote a [TestFlows program to play NetHack](https://github.com/testflows/Machine/tree/main/examples/nethack). The agent can still play one move at a time, but it can also give the program an order like this one from the [example](https://github.com/testflows/Machine/blob/main/examples/nethack/HARNESS.md).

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

Because in NetHack, pressing `h` when there's a monster immediately to the west can get you into a fight. If you hit the monster and stay where you are, you still have four squares to go west. Send the remaining five keys blindly and you could turn north too soon.

To carry out such orders, a [Python driver](https://github.com/testflows/Machine/blob/main/examples/nethack/disk/driver.py) inside the machine runs an unmodified copy of [NetHack 3.6.7](https://github.com/NetHack/NetHack/tree/ed600d9f0f3c37677418f0150f59363ca641f3dc) in a pseudo-terminal. It receives the order over `ttyS2`, sends keystrokes to the game and reads the screen after each command. It also copies the terminal output to `ttyS1`, where we can watch it play. That's how we made the recordings.

We also added an [advance task](https://github.com/testflows/Machine/blob/main/examples/nethack/actions/tasks.py#L977-L1134) that works out the coordinates of the next square and keeps trying to reach it, opening a door or fighting a monster along the way if necessary. But how long do we let it keep fighting?

In this example, the driver stops and gives the agent a chance to reconsider when Hero's health falls to 70% of its maximum, the limit we set with `hp_below`. It also stops if she loses at least a fifth of her maximum hit points in a single move or ends up on an unexpected square.

## Which game do we keep playing?

Suppose Hero gets through the passage with only a few hit points left. We'd like to try a different approach. But what if this is the only time we ever get her through?

This is where we used `fork`. For each command, even in the middle of an `advance`, the program saves the run name and the entry in the run log where the command ended. We can keep the game in which Hero made it through and [start a branch](https://github.com/testflows/Machine/blob/main/examples/nethack/actions/game.py#L734-L773) just before the fight. If there's no checkpoint there, Machine restores an earlier one and replays the recorded execution up to that entry.

By the time we won, [one Codex agent was directing eight branches](https://github.com/testflows/Machine/blob/main/examples/nethack/actions/parallel_agent.py), with one worker running each branch. The agent could see all eight screens together and issue one order per branch in a single call. This meant that while it thought about a difficult position in one game, healthy Valkyries could keep exploring in the others.

As we forked the game at different points, we gradually built up a [pool of paths](https://github.com/testflows/Machine/blob/main/examples/nethack/actions/paths.py). The program kept this pool outside the machines along with a [shared record of discoveries](https://github.com/testflows/Machine/blob/main/examples/nethack/actions/knowledge.py). For example, once one Valkyrie identifies a polished silver shield as a shield of reflection, all eight know what it looks like. To find out which of them is actually wearing one, we just have to [read each one's inventory](https://github.com/testflows/Machine/blob/main/examples/nethack/actions/kit.py).

To decide which game to keep playing, the program gives each position a score. Looking through the history of our attempts, we found a rather good illustration of what can go wrong if you always pick the one with the highest score. An ice troll had blinded Hero with a wand of lightning, leaving her with 89 hit points. We then tried to make progress from that very same entry 101 times, with 392 rewinds between those tries. But having eight workers was of very little use if we kept sending them back to the same blind Valkyrie.

So we gave lower-ranked paths a better chance of being selected the longer we went without making progress. Here's how we now decide [when to try a lower-ranked path](https://github.com/testflows/Machine/blob/main/examples/nethack/autonomous_play.py#L805-L851).

```python
def exploration_chance(plateaus):
    """Increase exploration after each batch without a new best position."""
    return min(50, 5 + 9 * max(0, plateaus)) / 100
```

When we start a batch of games in parallel, the first worker takes the highest-ranked path. For each of the others, the chance of trying a lower-ranked path starts at 5% and goes up by nine percentage points for every batch in which we fail to improve on our best position. After five such batches the probability increases to 50%, and as soon as we make progress it drops back to 5%.

## Determining what counts as progress

Of course, what makes a path promising can change as we explore the game. For example, on turn 16,541, on dungeon level 47, Hero picked up the Amulet of Yendor. We'd spent most of the game rewarding her for going deeper, but now we wanted her to go in exactly the opposite direction.

To decide **which game to continue**, we modified the program to compare only those Valkyries who have the Amulet and give preference to the ones who've made it further up the dungeon. But how does the agent decide **what to do in that game**? To help it, we wrote a [strategy guide](https://github.com/testflows/Machine/blob/main/examples/nethack/STRATEGY.md) and [a little Python code](https://github.com/testflows/Machine/blob/main/examples/nethack/actions/strategy.py#L245-L257) to select passages from the guide based on what NetHack prints.

We also kept track of the stairs leading up as we came down. But with the Amulet, a “mysterious force” in Gehennom, the lower part of the dungeon, can send you elsewhere on the same level or even further down when you try to climb those stairs. So the strategy guide tells the agent to check both the level and the square before following the next part of the route. And if it decides to rewind and try the stairs again, it should vary the timing, just as we did when we were trying to get a wish out of the throne.

You can see what advice the agent gets when the game mentions that mysterious force. From `examples/nethack`, after [installing the dependencies](https://github.com/testflows/Machine/blob/main/examples/nethack/HARNESS.md#install-and-test), you can run the following command without a Machine session or a model.

```bash
./run.py strategy amulet-movement
```

And if you think you have better advice to give, you can change the guide and let the agent try it at the very staircase that gives it trouble.

## An open door predicament

By the time we got to the Astral Plane, we had another problem with what we considered progress. Fighting our way into a temple could cost Hero enough hit points for the program to prefer the healthy Valkyrie we'd left outside. The trouble was that the altar we needed was inside. Here it helped that the agent could take over from the program and play one move at a time.

On turn 20,668, Hero was blind, levitating and down to 33 hit points. We sent `b` three times to move her southwest through the open door of the west temple, and there she was, still at (14, 10). We hadn't even spent a turn. So why couldn't she get through the open door?

It turns out that in NetHack you can't walk diagonally through an open door. Could we zap it with our wand of digging? Codex [looked up the rule in NetHack's source](https://github.com/NetHack/NetHack/blob/ed600d9f0f3c37677418f0150f59363ca641f3dc/src/dig.c#L1505-L1517) and found that the code for removing a door checks whether it's closed or secret.

So, to get through the open door, we closed it.

```text
The door resists!
The door closes.  It hits!  It hits!  It hits!  It hits!  It hits!
```

We zapped the door, checked our inventory and tried `b` again. This time Hero stepped through with 20 hit points left. One more step west put her three squares from the altar, and it was from that position, at entry `3980703`, that we started the branch on which we finally won.

```text
i    h    h    h    h    #offer
```

With `i` we checked her inventory. And there, three squares from the altar, was the very reason we'd allowed 40 commands to move six squares in our `advance` example. The first `h` got the answer “You hit it.” It took the other three to get her to the altar. When asked what she wanted to sacrifice, Hero answered `F`, the Amulet of Yendor.

```text
You offer the Amulet of Yendor to Tyr...
An invisible choir sings, and you are bathed in radiance...
The voice of Tyr thunders: "Mortal, thou hast done well!"
"In return for thy service, I grant thee the gift of Immortality!"
You ascend to the status of Demigoddess...
```

And there it was, the moment we'd been waiting for. You can watch the whole winning path below, from character creation to the offering on turn 20,675, or select *West temple* to go straight to the door.

{% html div data-term-frames="/casts/using-ai-to-beat-nethack-with-a-deterministic-hypervisor-full.json" data-term-title="NetHack · Full winning path" data-term-poster="610.458" %}
The recording plays with JavaScript enabled.
{% endhtml %}

## Back to the staircase

There's one little thing to look at in the video. On turn 574, when Hero came down the first staircase, there was some gold on the floor, one square to the southwest. How much gold did our Hero leave behind?

We could stop the video and look at the `$` for as long as we liked, but with the machine's run log we could actually [go back](/docs/machine/#replay) and pick it up!

If you've been following along in the example, `p30431` is the name the program gave the winning path. The Machine run in which we won was `nh-d6/p30418`. At entry `33325`, Hero was standing on the stairs about to go down, so we asked Machine to start a branch there.

```bash
$ machine fork nh-d6/p30418 --at '#33325' --name staircase-log --unpublished
```

We hadn't taken a checkpoint on the stairs, so Machine restored the one at entry `30284` and replayed the run up to `33325`. We then asked it to replay the next 43 entries of the winning run, checking each one against the recording as it went along.

```text
$ machine replay nh-d6/staircase-log nh-d6/p30418 --to '#33368'
✔ Replayed 43 entries to entry 33368. Converged.
```

And there was our gold, with all 24 lines of the terminal matching the original screen. This time, though, we were on a branch and could play a little ourselves, so we sent `b` to go southwest and `,` to pick up what we found.

```bash
$ machine send nh-d6/staircase-log --device ttyS1 -n b
$ machine run nh-d6/staircase-log --within 1s
$ machine send nh-d6/staircase-log --device ttyS1 -n ','
$ machine run nh-d6/staircase-log --within 1s
$ machine output nh-d6/staircase-log screen --source ttyS1
```

Here are the messages we got after the two moves and the status line after the second one.

```text
You see here 3 gold pieces.
$ - 3 gold pieces.
Dlvl:2 $:3 HP:17(18) Pw:1(1) AC:6 Xp:1/15 T:576
```

So we were three gold pieces better off and still had our winning game intact. We had just replayed 43 entries of it. How about the other four million?

For the whole game, we started at the first checkpoint, entry `1` (entry `0` records the CPU configuration), and asked Machine to follow the winning run's lineage all the way to the offering. Because the winning path was made up of portions of different runs, there were 251 segments of recorded execution to replay.

```text
$ machine fork nh-d6/p30418 --at '#1' --name full-log --unpublished
$ machine replay nh-d6/full-log nh-d6/p30418 --to '#3984583'
✔ Replayed 3984582 entries to entry 3984583. Converged.
```

On turn 20,675, still blind, still levitating and with the same 29 hit points, Hero got this message again.

```text
You ascend to the status of Demigoddess...--More--
```

We read the terminal screen at entry `3984583` in both runs and compared the output byte for byte. As expected, it was identical.

## A test we hadn't thought of writing

Finding our way to the altar took 6,775 tries and 16,380 rewinds, so it's tempting to look at those numbers and wonder how much of NetHack's state space we managed to cover, until you remember that 101 of those tries started with the very same blind Valkyrie.

But winning the game didn't tell us whether NetHack behaved correctly along the way. Suppose we now want to test what a wand of digging does to an open door and a closed one. How much test code would we have to write just to put a blind, levitating Valkyrie diagonally across from that door on the Astral Plane?

We already have her there. From the first checkpoint onwards we can start a branch at any entry in the winning run. So we can leave the door open and zap it, go back to exactly the same position, close the door and try again. And the best part is that we didn't even have to think of taking a checkpoint at the door.

That's what I find particularly useful about exploring a program's state space with an AI agent and a deterministic hypervisor. We gave the agent a goal, helped it out when it got stuck and, in the process, found a path through the program from which we can start tests we hadn't thought of writing.
