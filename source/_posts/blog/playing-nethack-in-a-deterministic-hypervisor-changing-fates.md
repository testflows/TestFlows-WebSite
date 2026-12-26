---
post: true
title: "Playing NetHack in a Deterministic Hypervisor: Changing Fates"
seo_title: "Playing NetHack in a Deterministic Hypervisor: Changing Fates"
description: "A Valkyrie dies to a snake on level 9 of the Gnomish Mines. We go back to her last move and give her three other fates, from the terminal, in TestFlows Machine."
date: 2026-12-09 10:00:00
author: Vitaliy Zakaznikov
tags: [Deterministic hypervisor, Deterministic simulation]
keywords: NetHack, terminal, screen, serial port, interactive control, checkpoints, go, fork, branches, replay, repeatability, deterministic simulation testing, DST, deterministic hypervisor, AI agents, TestFlows Machine
card_art: _card_art/playing-nethack-in-a-deterministic-hypervisor-changing-fates.jpg
card_art_x: 48%
icon: fas fa-terminal pt-5 pb-5
---

We spend much of our time using a deterministic hypervisor to test software, but there is no reason why we cannot use one to play games. And what better game to play in a machine that lets us go back in time than [NetHack](https://www.nethack.org/), a game in which death is permanent? When your character dies, the game deletes the save, prints a tombstone, and you have to start all over again. That is, unless you happen to be playing inside a deterministic hypervisor.<!-- more -->

But first we must confess that we are not good at playing NetHack. So we let Claude Opus 5.5 play NetHack for us inside [TestFlows Machine](/machine/). There was no special interface for the agent. It played from the terminal using our machine CLI client, sending keys to the game and reading the screen as text, much as we would read it ourselves. To play, Claude chose a dwarven Valkyrie, took her down into the Gnomish Mines, and, as often happens in NetHack, got her killed on dungeon level 9. But instead of starting another game, having a deterministic hypervisor with full time travel at its disposal, it went back to where she had one last choice to make and explored three other ways in which things could have turned out.

<figure class="post-figure game-quote">
<a href="/images/playing-nethack-in-a-deterministic-hypervisor-changing-fates.webp"><img loading="eager" src="/images/playing-nethack-in-a-deterministic-hypervisor-changing-fates.webp" width="1254" height="1254" alt="A terminal in a blue stone dungeon displays the end of Hero’s game beside a sword and dice."></a>
<figcaption>
<span>Gnomish Mines · Level 9</span>
<q>You die...</q>
<em>Canst thou yet change thy fate?</em>
</figcaption>
</figure>

The nice thing about playing a game this way is that going back in time, replaying a game and exploring different paths are all things we get from the machine, whether the game itself lets us save and restore a particular moment or not. Among other things, we can even play the same game from the beginning by giving a new run the same commands, with the same initial conditions and repeatable recording enabled. We tried that too: the game played out exactly the same, and we can repeat it as many times as we want.

In a real-world test, we often need to go back to find out why a program failed or to see what else could have happened. In NetHack, we might simply want to see what is behind the next door without losing our character in the attempt. Both are a matter of exploration, of making choices and seeing where they lead. And who says we cannot have a little fun while exploring software? Multiverse NetHack, here we come! 

## Playing NetHack

But why just read about our adventure when you can play along? You can use our [NetHack example](https://github.com/testflows/Machine/tree/main/examples/nethack), which builds NetHack 3.6.7 from its official source without any changes to the game. NetHack runs on the machine's second serial port, `ttyS1`, through which we can both send keys and read the screen. Following the example's README, we built a disk named `nethack-readme`, created a run called `fate` that keeps the screen of that port, and ran the machine until the game asked us who we were:

```
$ machine create fate --disk nethack-readme --screen ttyS1 --rng-seed 1
✔ Started fate (wj2ZcXPiKZpmz2mLqjQ5D)
$ machine run fate --until 'ttyS1~Who are you' --within 2m
iterations: 22345  run ic: 2531264740  vtime: +4.491066684s  checkpoints: 1
```

Once the game is waiting for a key, making a move takes three commands. With `send` we type a key, with `run` we give the game time to respond, and with `output screen` we see what a terminal attached to the port would show us. To move one square to the right, for example, we send an `l`:

```bash
machine send -n fate l --device ttyS1
machine run fate --until 'ttyS1~.' --within 2s
machine output fate screen --source ttyS1
```

The condition `--until 'ttyS1~.'` lets the machine run until the game has written something to the port and the machine goes idle. In NetHack, this usually brings us to the point where the game is waiting for another key. There are only a few milliseconds of machine time in a move like this, and we get an answer to each command in about a second of real time.

For its adventure, as we mentioned, Claude picked a lawful dwarven Valkyrie, a sturdy character with which to venture into the dungeon, and named her Hero. Here she is in her first room:

<div class="compact-screen">

```
$ machine output fate screen --source ttyS1
ttyS1 at #26655, last updated at #26653
Velkommen Hero, welcome to NetHack!  You are a lawful dwarven Valkyrie.




                                   ------------
                                   |..?........
                                   -.......f..|
                                   |........@..
                                   ------------












Hero the Stripling             St:15 Dx:16 Co:20 In:7 Wi:9 Ch:8 Lawful
Dlvl:1 $:0 HP:18(18) Pw:1(1) AC:6 Xp:1
```

</div>

Notice the two numbers above the screen. One is the entry in the recorded execution at which we read the screen, and the other is the entry at which the screen was last changed. With `fork`, `go` or `rewind` we can return to either of these points, and with `output screen --at` we can look at the screen as it was then without going there ourselves. As we will see, being at a point where the screen still looks the way we remember it is not necessarily the same as being at the point where we can still make a different move.

As we played, we found a few ways to make things a little easier. We could send several keys with one `send` and use `--within 1s` to give the game time to take them all, since the serial port delivers the keys one byte at a time and the machine can go idle between them. An Escape before a command helped us get past a waiting `--More--` without having to check for it first. We also set NetHack's `runmode` option to `teleport`, so that when our character runs or travels, we see where she ends up rather than having to wait for the drawing of each step along the way. And when we got to the Gnomish Mines, where most gnomes and dwarves are peaceful to a dwarf, we used the `m` prefix to walk without attacking them.

## Meeting our fate

Hero had been doing reasonably well. She had found a wand of cold, though an unknown scroll she read on level 3 turned out to be a scroll of amnesia. She found her way into the Gnomish Mines, and on level 5 killed a werejackal that dropped a rather useful wand of digging. With it, she dug her way down to level 9. Along the way we made checkpoints before some of the more dangerous moments, not because we needed one at every place we might want to return to, but because having one nearby saves us replaying from further back.

You can watch her adventure below, from that first room to her rather unfortunate encounter on level 9. The recording comes from the bytes the run kept of `ttyS1`. Each burst of drawing is a step in the recording, and the buttons let you skip to the different moments in the story:

{% html div data-term-frames="/casts/nethack-fates-game.json" data-term-title="ttyS1 of fate" data-term-poster="56.4" %}
The recording plays with JavaScript enabled.
{% endhtml %}

It was a potion that led her into trouble. On level 9, as she walked toward it, she came upon a snake she had not seen. Its bites took her from 34 hit points down to 13, and then to 7. She kept fighting. By the time we got to entry 49138, she had only 3 hit points left. The game was waiting for her next move:

<div class="compact-screen">

```
$ machine output fate screen --source ttyS1 --at '#49138'
ttyS1 at #49138, last updated at #49138
You hit the snake!  The snake bites!  The snake bites!





                                                             ---
                                                             ..
                                                          ---.-
                                                         -.|...
                                                       --.....--
                                                        .......--
                                                       -......?.|
                                                      --....G..--
                                    --  -            --h........--
                                    |....          ---...........--
                                    |..........   --..............|
                                       |............S@.......| ...|
                                       -- |..........G.....---    |
                                          --...*!.....|.|.--
                                           -----.--..------
                                               -- ---
Hero the Skirmisher            St:15 Dx:16 Co:20 In:7 Wi:9 Ch:8 Lawful
Dlvl:9 $:9 HP:3(46) Pw:5(5) AC:6 Xp:3
```

</div>

Perhaps it was time to try something other than fighting the snake. Claude, however, had queued up several attacks without checking her hit points between them. Hero missed, the snake did not, and that was that:

<div class="compact-screen">

```
$ machine output fate screen --source ttyS1 --at '#49290'
ttyS1 at #49290, last updated at #49286
You die...--More--





                                                             ---
                                                             ..
                                                          ---.-
                                                         -.|...
                                                       --.....--
                                                        .......--
                                                       -......?.|
                                                      --....G..--
                                    --  -            --h........--
                                    |....          ---...........--
                                    |..........   --..............|
                                       |............S@.......| ...|
                                       -- |..........G.....---    |
                                          --...*!.....|.|.--
                                           -----.--..------
                                               -- ---
Hero the Skirmisher            St:15 Dx:16 Co:20 In:7 Wi:9 Ch:8 Lawful
Dlvl:9 $:9 HP:0(46) Pw:5(5) AC:6 Xp:3
```

</div>

The keys we had queued behind the attack went on to answer the end-of-game questions. NetHack exited, and the machine shut down. Had we been playing NetHack on a laptop in the usual way, this would have been the end of Hero's story. But although the game was gone, we still had the run in which it had played out.

## Going back in time

What we wanted to do was not to bring Hero back to life after she had died, but to go back to when she was still alive and could have made a different choice. We could do this with `machine go`, which creates a branch at a point in a recorded run and switches the machine onto that branch. The original run remains as it was, including the rather unhappy end of our game.

At first, we thought it would be enough to go back to the last screen that showed her with 3 hit points. That was at entry 49212:

```
$ machine go fate '#49212' --name cold
✔ Branched fate/cold (wj2bf7gZZSAnLcV4zueQP) at entry 47613, switched onto it and replayed to entry 49212.
```

This time we tried to zap the snake with the wand of cold. Much to our surprise, the screen came back with `HP:0` again. We had gone back to a time when the screen still showed Hero alive, but not far enough back to change what happened to her. At entry 49212 the game had already taken her last attack, and the snake's second bite was waiting behind a `--More--`. Our keys merely dismissed the message. Her fate had already been decided; the screen had yet to tell us.

So we needed to go back a little further, to entry 49138, where she also had 3 hit points but the game was still waiting for her to decide what to do:

```
$ machine go fate/cold '#49138' --name zap
✔ Branched fate/zap (wj2bgyZutIpNElPT7FAgg) at entry 47613, switched onto it and replayed to entry 49138.
```

## Changing our fate

The first thing we wanted to try was what we had tried too late on the previous branch. Hero had been carrying that wand of cold since level 1. This seemed as good a time as any to put it to use:

<div class="compact-screen">

```
$ machine send -n fate/zap zgh --device ttyS1
$ machine run fate/zap --within 1s
$ machine output fate/zap screen --source ttyS1
ttyS1 at #49232, last updated at #49210
You kill the snake!  Welcome to experience level 4.





                                                             ---
                                                             ..
                                                          ---.-
                                                         -.|...
                                                       --.....--
                                                        .......--
                                                       -......?.|
                                                      --....G..--
                                    --  -            --.........--
                                    |....          ---h..........--
                                    |..........   --..............|
                                       |.............@.......| ...|
                                       -- |..........G.....---    |
                                          --...*!.....|.|.--
                                           -----.--..------
                                               -- ---
Hero the Skirmisher            St:15 Dx:16 Co:20 In:7 Wi:9 Ch:8 Lawful
Dlvl:9 $:9 HP:17(60) Pw:6(6) AC:6 Xp:4
```

</div>

Not only did the wand kill the snake, but the experience gained from killing it took Hero to level 4, leaving her with 17 hit points. A rather better fate than the one we had first given her.

## Exploring different paths

Now that we had found a way out, we could simply have played on. But there were a couple of other things we were curious about. Could a prayer to Tyr have saved her? And what if she had written Elbereth in the dust instead? We did not have to give up the game in which she had killed the snake to find out. With `fork`, we could start two more branches from the same point in the original game and keep all three going independently of one another:

```
$ machine fork fate --at '#49138' --name pray
✔ Forked fate/pray (wj2bj1j7mlXoT55DYXqwV)
  From checkpoint 47613 of fate, replayed to entry 49138
$ machine fork fate --at '#49138' --name elbereth
✔ Forked fate/elbereth (wj2bjOK5slsfadvFyOxvD)
  From checkpoint 49138 of fate/pray, nothing replayed
```

On `fate/pray`, Hero called upon Tyr. We had some doubts about whether he would come to her aid. Earlier in the game, a peaceful gnome had stepped into the place of a fox just as Claude attacked with `F`, which fights without asking. Killing the gnome had cost Hero some alignment. Tyr, it seemed, was willing to forgive her:

<div class="compact-screen">

```
$ machine output fate/pray screen --source ttyS1
ttyS1 at #49378, last updated at #49376
You feel much better.





                                                             ---
                                                             ..
                                                          ---.-
                                                         -.|...
                                                       --.....--
                                                        .......--
                                                       -...G..?.|
                                                      --.G.....--
                                    --  -            --.........--
                                    |....          ---...........--
                                    |..........   --.h............|
                                       |............S@.......| ...|
                                       -- |................---    |
                                          --...*!.....|G|.--
                                           -----.--..------
                                               -- ---
Hero the Skirmisher            St:15 Dx:16 Co:20 In:7 Wi:9 Ch:8 Lawful
Dlvl:9 $:9 HP:46(46) Pw:5(5) AC:6 Xp:3
```

</div>

A prayer left her with all 46 hit points, though the snake was still there. On our third branch, `fate/elbereth`, we tried something else. Hero wrote the name Elbereth in the dust with her finger. Engraving takes a turn, and with just 3 hit points left she could hardly afford another bite. Fortunately for Hero, the snake took notice of what she had written:

<div class="compact-screen">

```
$ machine output fate/elbereth screen --source ttyS1 --at '#49252'
ttyS1 at #49252, last updated at #49252
The snake turns to flee.





                                                             ---
                                                             ..
                                                          ---.-
                                                         -.|...
                                                       --.....--
                                                        .......--
                                                       -......?.|
                                                      --....G..--
                                    --  -            --.........--
                                    |....          ---h..........--
                                    |..........   --..............|
                                       |.............@.......| ...|
                                       -- |..........G.....---    |
                                          --...*!.S...|.|.--
                                           -----.--..------
                                               -- ---
Hero the Skirmisher            St:15 Dx:16 Co:20 In:7 Wi:9 Ch:8 Lawful
Dlvl:9 $:9 HP:3(46) Pw:5(5) AC:6 Xp:3
```

</div>

We now had five runs of what had once been a single game. In two of them Hero was dead, in one the snake was dead, in another she had her health back, and in the last the snake was fleeing. Here are all the runs as Machine sees them:

```
$ machine runs fate
NAME           STATE       CPUS  MEMORY  DISK            OPTIONS     SESSION  CREATED       ID
fate/elbereth  ● running   1     256M    nethack-readme  daemon|rng  fates    Dec 09 12:13  wj2bjOK5
fate/pray      ● running   1     256M    nethack-readme  daemon|rng  fates    Dec 09 12:13  wj2bj1j7
fate/zap       ● running   1     256M    nethack-readme  daemon|rng  fates    Dec 09 12:13  wj2bgyZu
fate/cold      ● switched  1     256M    nethack-readme  daemon|rng  fates    Dec 09 12:12  wj2bf7gZ
fate           ● switched  1     256M    nethack-readme  daemon|rng  fates    Dec 09 11:38  wj2ZcXPi
```

{% html div class="styled-table" %}

| Run | At 3 hit points, she | Fate |
|---|---|---|
| `fate` | attacks again | dies at entry 49290 |
| `fate/cold` | tries to zap the wand, too late to change her move | dies |
| `fate/zap` | zaps the wand of cold | kills the snake, reaches experience level 4 |
| `fate/pray` | prays to Tyr | is healed to 46 of 46 |
| `fate/elbereth` | writes Elbereth | the snake flees |

{% endhtml %}

## Playing on in the control prompt

Having given Hero three ways out of her predicament, we still had that potion to pick up. By now, typing `machine` and the name of the run before every command was getting a little tiresome. With `machine control` we can open a prompt on one of the runs, where the same commands are available as slash commands and we no longer need to name the run each time. So we opened one on `fate/zap`, made a checkpoint with the snake out of the way, and finally walked over to pick up the potion. Here is how it looked at the control prompt:

{% html div data-term-frames="/casts/nethack-fates-control.json" data-term-title="machine control fate/zap" data-term-poster="33.5" %}
The recording plays with JavaScript enabled.
{% endhtml %}

Between commands, the prompt tells us where we are in the run, giving its entry and the machine's time, along with how much memory and disk space the machine is using. The rule above that line shows how long the last command took. All the commands here answered in a second or less, and we shortened pauses between commands longer than 1.5 seconds in the recording. As for the potion, it came with a bugbear. There is always something else in NetHack!

## The same game, every time

All our changes of fate so far relied on having a recording of the game. When we go back to a point in a run, we replay the recorded execution to get there. But suppose we had no such recording and only knew the commands we had typed while playing. Could we start a new machine, type them all again, and find ourselves in the same dungeon, with the same Valkyrie facing the same snake?

We had kept the commands that made up our first game, from creating the machine to the death of our Valkyrie, in the order we typed them. There are 676 in all: one `create`, 286 sends, 382 runs and 7 checkpoints. You can find them in [changing-fates.sh](https://github.com/testflows/Machine/blob/main/examples/nethack/changing-fates.sh), beside the NetHack example, should you wish to relive Hero's first adventure. The first few are:

```bash
machine create fate --disk nethack-readme --screen ttyS1 --rng-seed 1
machine run fate --until ttyS1~Who\ are\ you --within 2m
machine send fate Hero --device ttyS1
machine run fate --until ttyS1~. --within 2s
machine send -n fate n --device ttyS1
```

We gave all 676 commands to a new run, named `again`, in the same session. Sure enough, at every point where we compared their screens, from the first room to the rather less pleasant `You die...`, the two games looked the same. And it was not just the screens: both machines shut down at the same entry, with the same machine time and state hash:

```
$ machine now fate
vtime=353.092395308s  entry=50483  vcpu=0  rip=0xffffffff8103f4fc  EXIT_SHUTDOWN  hash=0xdb5e8c0a11c75873
$ machine now again
vtime=353.092395308s  entry=50483  vcpu=0  rip=0xffffffff8103f4fc  EXIT_SHUTDOWN  hash=0xdb5e8c0a11c75873
```

The reason we can do this without NetHack itself having to know anything about repeatability is that it lives in the machine. The randomness it gets from the machine depends on the run's seed, and the time it sees is the machine's own time. So we need more than just the same keys to play the same game: we also need to start with the same machine configuration. A different `--rng-seed` gives us a different game, as one might expect. But so can a different time rate. We tried creating a run with `--vtime-rate 1` and the same seed and found ourselves with a Valkyrie whose attributes were different.

There is also a distinction between replaying a recording and making the same recording again. For the latter, we need our commands to stop the machine at the same instruction each time. On the `standard-ip` session class we used, repeatable recording is enabled by default; on other classes we can ask for it with `create --repeatable`. However, exact replay of a recorded run does not depend on this setting.

## Playing and exploring

While we did not get very far by NetHack standards, we had rather more fun with the snake than we would have had if it had simply ended our game. And in trying to save Hero, we came across something that is familiar from testing software. When we first went back, the screen looked as though there was still a choice to make, but we were already too late to make it. It was only by going back further that we could change the outcome. Once we found that point, we could try several things and see what difference each made, without having to find our way through nine dungeon levels again.

And the same is true when we are investigating a bug. Where we first see a failure may not be where things went wrong, and replaying the failure is not always enough to tell us why it happened. Sometimes we want to go back to an earlier point and see what happens if we do something differently. A game gives us a rather enjoyable way of thinking about this. There are many paths through the dungeon, just as there are many paths through a program, and what we learn on one may help us decide which of the others to explore.

What is also interesting about this little adventure is that Claude played it with the very same commands we use when working with Machine ourselves. It read the screen, chose what to do, made mistakes and went back to try other choices. We did not need to teach NetHack about Machine, or build a special interface to the game for the agent. In the next post, if we ever find our way out of the dungeon, we want to look more closely at how an agent might use these controls not just to play a game, but to explore it.

For now, though, Hero is still alive in three different futures, and somewhere in the Gnomish Mines there is still a bugbear to deal with.

If you would like to take on the Mines yourself, [sign up](/machine/portal/signup/) for the Free 60-day plan, build the disk from our [NetHack example](https://github.com/testflows/Machine/tree/main/examples/nethack), and see how far your own character gets. And when it meets a snake of its own, you will know what to do.
