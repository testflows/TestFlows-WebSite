---
post: true
title: "How Fast Can Bombadil Run in a Deterministic Hypervisor?"
seo_title: "How Fast Can Bombadil Run in a Deterministic Hypervisor?"
description: "An investigation story on how to run Bombadil almost as fast inside a deterministic hypervisor as on a laptop with one CPU."
date: 2026-12-08 10:00:00
author: Vitaliy Zakaznikov
tags: [Case studies, Deterministic simulation, Bombadil]
keywords: Bombadil, browser testing, performance, deterministic hypervisor, virtual time, vCPU, deterministic simulation testing, DST, TestFlows Machine
card_art: _card_art/how-fast-can-bombadil-run-in-a-deterministic-hypervisor.jpg
card_art_x: 40%
icon: fas fa-tachometer-alt pt-5 pb-5
---
In [Many Paths From One Run: Exploring Bombadil's Choices](/blog/many-paths-from-one-run-exploring-bombadils-choices/), we opened a lock with a twelve-letter code by exploring 36 branches of one action each. It took us about eight minutes of real time. Left to its own devices, [Bombadil](https://github.com/antithesishq/bombadil) would need, by our estimate, about 2.4 million actions to find the right sequence of presses of the three buttons, A, B and C. But this left us with a question. How long would that take on a laptop, and what is the performance price of running Bombadil inside a deterministic hypervisor?<!-- more -->

On a laptop, Bombadil took about 27 actions a second. Inside TestFlows Machine, our deterministic hypervisor, with the default time rate and the two vCPUs we used in Part 3, it took just about 3. At first sight, it seemed that running Bombadil deterministically came at quite a cost. To understand where the difference came from, we had to look more closely at what happens to time inside the machine. Along the way, we also wanted to find out how much confidence we could put in our estimate of 2.4 million actions. As it turned out, we could run Bombadil inside the machine at much the same pace as on a laptop with one CPU's worth of time, and only about one and a half times slower than on the laptop without a CPU limit.

## Bombadil on a laptop

To investigate performance differences, we used the same lock page from [the example](https://github.com/testflows/Machine/tree/main/examples/compose/bombadil-antithesis-lock) that can also run with Docker Compose without Machine, and started there. We built the page with the twelve-letter code and ran Bombadil for a minute on a laptop with an AMD Ryzen 7 5700U, 8 cores and 16 threads, leaving the container free to use all of them:

```
$ CODE=BCAACBBACABC docker compose build
$ CODE=BCAACBBACABC docker compose run app 60s
```

In the first minute, Bombadil took 1,603 actions, and in another run, 1,597. At about 27 actions a second, it would take about a day to get through 2.4 million of them. To see how far Bombadil would get at this pace, we let one run go on for 41 minutes, during which Bombadil took 59,142 actions and got as far as the ninth letter, but the lock remained closed. We stopped it there. Even if we had waited for it to open the lock, we would have had only one observation from which to judge our estimate of the average. So we decided to come back to this with shorter locks. But these runs did give us a measure of how fast Bombadil runs on the laptop.

## The same minute in Machine

To dig deeper, we next gave Bombadil the same 60 seconds in Machine, first with the settings from Part 3: a cloud session of class `standard-ip`, with 2 vCPUs and everything else left at its default. Bombadil ran slow and took only 200 actions, and its 60 seconds inside the machine took about 64 seconds of real time. This was way below the 27 actions a second we saw on the laptop. Instead, we were seeing just 3.

We reasoned that there are fundamentally two ways in which a program can run slowly inside a deterministic hypervisor. It can get less work done in a second of the machine's time, or we can spend more than a second of real time waiting for that second to pass. In our run, the two clocks kept much the same pace. It was the amount of work Bombadil got done in its minute that was so different. To see why, we need to look at what makes the machine's clock advance.

## How much work fits in a second?

The machine keeps its own time, advancing its clock according to the work its vCPUs do rather than the time that passes on the host. We measure that work in progress counts, and by default, each count advances the machine's clock by 10 nanoseconds. We call the amount of time assigned to each count the time rate. A core on the host makes that much progress in less than 10 nanoseconds, so from the point of view of a program inside the machine, the processor appears to be slower than the one it is actually running on.

It is by the machine's virtual clock that Bombadil measures both its 60-second run and the time it waits for the page to settle. So if we advance the clock by fewer nanoseconds for each progress count, Bombadil can do more work before its minute is up. Whether that also means more work for each second we spend waiting is another matter.

That made the time rate our first suspect. But we wanted to check another setting before we changed it: the number of vCPUs the machine has. Originally, we had given the machine two vCPUs. Would Bombadil do any better with more or fewer?

## Does Bombadil need more vCPUs?

On the laptop, Chromium can put the laptop's CPUs to work in parallel. In Machine, the vCPUs of a single machine run one at a time, so giving the machine a second vCPU does not give Chromium a second host core on which to do its work concurrently. On the contrary, with more vCPUs the scheduler has more work to do, as it has more vCPUs to switch between, and each switch involves an exit from the machine.

Leaving the time rate at 10 nanoseconds per progress count, we tried four vCPUs and then just one. With four, Bombadil took 191 actions in its minute, a few fewer than the 200 it took with two. But with one vCPU we saw an improvement: it took 240. The more interesting difference, though, was in the time we spent waiting. The whole run with one vCPU, from boot to Bombadil's exit, took 69 seconds by the machine's virtual clock, but only 37 seconds of real time.

How did we get through more than a minute in little more than half a minute of real time? Because when the vCPU is halted, waiting for the next event, the machine need not wait for time to pass on the host. Its clock can move straight on to that event. With two vCPUs, the time we waited was close to the machine's time, and with four, it was longer. For Bombadil, then, one vCPU was better in both respects: more actions fit into its minute, and that minute took less real time. So running with one vCPU, we were up from about 3 actions a real second to 7.5.

Now that we knew that one vCPU performed much better, we could return to our first suspect. What happens when we give each progress count less time by lowering the time rate?

## Giving Bombadil more work in its minute

We reduced the time rate from the original 10 to just 2 nanoseconds per progress count, and where Bombadil had taken 240 actions in its minute, it now took 770. At 1 nanosecond, it took 1,226, about five times as many as at the original rate. The improvement in real time was smaller, but still substantial: from about 7.5 actions a second to 13 at 2 nanoseconds and 17 at 1 nanosecond.

One other setting was worth trying. On this session class, the `--repeatable` flag is on by default. It makes the recording stop exactly where it is told to, so that recording the run again repeats it. Replay is exact either way: a run recorded with it off replays just the same. At a time rate of 1 nanosecond, Bombadil took 1,224 actions with the setting on and 1,226 with it off, but the run with it on cost us about 8 percent more real time.

By now, we were seeing about 17 actions a second in Machine, compared with 27 on the laptop. But in coming back to one vCPU, we had made the difference between the two configurations greater in another respect: Chromium on the laptop still had all 16 hardware threads available to it. How much did it gain from having them instead of just one?

## Back to the laptop

We went back to the laptop and limited the container using `docker run --cpus 1`, giving it one CPU's worth of time. Now, Bombadil took 935 actions in a minute, or 15.6 a second. With two CPUs' worth of time it took 1,150, or 19.2 a second, and with no limit, about 27. Having more CPU time certainly helped, though the gain was modest compared with the number of threads available.

So, what we measured on the laptop with a one-CPU quota was close to what we had measured in Machine with one vCPU at 1 nanosecond per progress count. The processors are different, and limiting a container to one CPU's worth of time is not quite the same as giving a machine one vCPU. We cannot, therefore, take the difference between these two measurements as the overhead of deterministic execution. But the large gap that prompted our investigation was gone in this comparison.

Here are our measurements from the one-minute runs:

| Where | vCPUs or CPU quota | Time rate | Actions in Bombadil's 60 s | Real time ÷ machine time | Actions a real second |
|---|---|---|---|---|---|
| Machine | 2 | 10 ns | 200 | 1.06 | about 3 |
| Machine | 4 | 10 ns | 191 | 1.24 | about 2.6 |
| Machine | 1 | 10 ns | 240 | 0.54 | about 7.5 |
| Machine | 1 | 2 ns | 770 | 0.97 | about 13 |
| Machine | 1 | 1 ns, `--no-repeatable` | 1,226 | 1.20 | about 17 |
| Laptop | 1 CPU | | 935 | | 15.6 |
| Laptop | 2 CPUs | | 1,150 | | 19.2 |
| Laptop | all 16 threads | | 1,597 | | 26.6 |

We made only one or two runs with each configuration, so the differences in the last decimal place are of little interest here. What was interesting to us is that we more than doubled Bombadil's pace by taking away a vCPU, and that changing the time rate let it do considerably more work in the time it gave itself. But would we see much the same pace if we let it run for half an hour?

## Running fast inside Machine

For the longer runs, we settled on one vCPU and a time rate of 1 nanosecond per progress count, with `--repeatable` off:

```
$ machine create lock12 --disk bombadil-antithesis-lock-12 --cpus 1 --mem 3072 --vtime-rate 1 --no-repeatable
```

There is one thing to keep in mind when choosing the time rate. We can replay a run recorded at any rate, and when we fork it, the new branch keeps the rate of its parent. But if we start a new run at a different rate, we may change the behavior of a program that reads the clock. In Bombadil's case, the time it gives itself and the time it waits for things to happen are part of what determines the course of its exploration.

With the optimized settings above, we ran the twelve-letter lock and three shorter versions of it for 30 minutes of machine time each, running two at a time. Bombadil took about 36,500 actions in each run, or 20 actions for every second of the machine's time. The first pair ran at 19.6 and 19.9 actions a second of real time, and the second pair at 15.9 each. On the twelve-letter lock, Bombadil made it as far as it had on the laptop: to the ninth letter.

Here is the pace of the longer runs alongside what we saw in the short ones:

<figure class="post-figure">
<svg viewBox="0 0 760 340" role="img" aria-labelledby="sp-title sp-desc" style="width:100%;height:auto;max-width:760px;display:block;margin:0 auto;font-family:inherit">
<title id="sp-title">Bombadil's actions a real second, in Machine and on a laptop</title>
<desc id="sp-desc">In Machine with 2 vCPUs and the default time rate of 10 ns per progress count, Bombadil took about 3.1 actions a real second, and 2.6 with 4 vCPUs. With 1 vCPU it took 7.4, at a rate of 2 ns 13.2, and at 1 ns with repeatable recording disabled 17.1. Four 30-minute runs at 1 vCPU and 1 ns took 15.9 to 19.9. On the laptop, Bombadil took 15.6 actions a second on 1 CPU, 19.2 on 2, and 26.6 on all 16 threads.</desc>
<style>.sp-g{stroke:currentColor;stroke-opacity:.12;stroke-width:1}.sp-a{stroke:currentColor;stroke-opacity:.45;stroke-width:1}.sp-m{fill:var(--tf-cta)}.sp-l{fill:currentColor;fill-opacity:.35}.sp-w{stroke:currentColor;stroke-opacity:.75;stroke-width:1.5;fill:none}.sp-k{fill:currentColor;fill-opacity:.65;font-size:11.5px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}.sp-v{fill:currentColor;font-size:11.5px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}</style>
<path class="sp-g" d="M270.0,24 V300"/><text class="sp-k" x="270.0" y="316" text-anchor="middle">0</text>
<path class="sp-g" d="M341.7,24 V300"/><text class="sp-k" x="341.7" y="316" text-anchor="middle">5</text>
<path class="sp-g" d="M413.3,24 V300"/><text class="sp-k" x="413.3" y="316" text-anchor="middle">10</text>
<path class="sp-g" d="M485.0,24 V300"/><text class="sp-k" x="485.0" y="316" text-anchor="middle">15</text>
<path class="sp-g" d="M556.7,24 V300"/><text class="sp-k" x="556.7" y="316" text-anchor="middle">20</text>
<path class="sp-g" d="M628.3,24 V300"/><text class="sp-k" x="628.3" y="316" text-anchor="middle">25</text>
<path class="sp-g" d="M700.0,24 V300"/><text class="sp-k" x="700.0" y="316" text-anchor="middle">30</text>
<path class="sp-a" d="M270,24 V300"/>
<text class="sp-k" x="258" y="48.0" text-anchor="end">Machine, 2 vCPUs, 10 ns</text>
<rect class="sp-m" x="270" y="36.0" width="44.4" height="16" rx="2"><title>Machine, 2 vCPUs, 10 ns: about 3.1 actions a real second</title></rect>
<text class="sp-v" x="322.4" y="48.0">3.1</text>
<text class="sp-k" x="258" y="76.0" text-anchor="end">Machine, 4 vCPUs, 10 ns</text>
<rect class="sp-m" x="270" y="64.0" width="37.3" height="16" rx="2"><title>Machine, 4 vCPUs, 10 ns: about 2.6 actions a real second</title></rect>
<text class="sp-v" x="315.3" y="76.0">2.6</text>
<text class="sp-k" x="258" y="104.0" text-anchor="end">Machine, 1 vCPU, 10 ns</text>
<rect class="sp-m" x="270" y="92.0" width="106.1" height="16" rx="2"><title>Machine, 1 vCPU, 10 ns: about 7.4 actions a real second</title></rect>
<text class="sp-v" x="384.1" y="104.0">7.4</text>
<text class="sp-k" x="258" y="132.0" text-anchor="end">Machine, 1 vCPU, 2 ns</text>
<rect class="sp-m" x="270" y="120.0" width="189.2" height="16" rx="2"><title>Machine, 1 vCPU, 2 ns: about 13.2 actions a real second</title></rect>
<text class="sp-v" x="467.2" y="132.0">13.2</text>
<text class="sp-k" x="258" y="160.0" text-anchor="end">Machine, 1 vCPU, 1 ns</text>
<rect class="sp-m" x="270" y="148.0" width="245.1" height="16" rx="2"><title>Machine, 1 vCPU, 1 ns: about 17.1 actions a real second</title></rect>
<text class="sp-v" x="523.1" y="160.0">17.1</text>
<text class="sp-k" x="258" y="188.0" text-anchor="end">Machine, 1 vCPU, 1 ns, 30 min</text>
<rect class="sp-m" x="270" y="176.0" width="255.1" height="16" rx="2"><title>Machine, 1 vCPU, 1 ns, 30 min: 19.6, 19.9, 15.9, 15.9 actions a real second in four runs, 17.8 on average</title></rect>
<path class="sp-w" d="M497.9,184.0 H555.2 M497.9,178.0 V190.0 M555.2,178.0 V190.0"/>
<text class="sp-v" x="563.2" y="188.0">15.9–19.9</text>
<text class="sp-k" x="258" y="228.0" text-anchor="end">Laptop, 1 CPU</text>
<rect class="sp-l" x="270" y="216.0" width="223.6" height="16" rx="2"><title>Laptop, 1 CPU: about 15.6 actions a real second</title></rect>
<text class="sp-v" x="501.6" y="228.0">15.6</text>
<text class="sp-k" x="258" y="256.0" text-anchor="end">Laptop, 2 CPUs</text>
<rect class="sp-l" x="270" y="244.0" width="275.2" height="16" rx="2"><title>Laptop, 2 CPUs: about 19.2 actions a real second</title></rect>
<text class="sp-v" x="553.2" y="256.0">19.2</text>
<text class="sp-k" x="258" y="284.0" text-anchor="end">Laptop, all 16 threads</text>
<rect class="sp-l" x="270" y="272.0" width="381.3" height="16" rx="2"><title>Laptop, all 16 threads: about 26.6 actions a real second</title></rect>
<text class="sp-v" x="659.3" y="284.0">26.6</text>
<text class="sp-k" x="700" y="334" text-anchor="end">actions a real second</text>
</svg>
<figcaption>Bombadil's actions in each second of real time, on the lock page. The Machine bars show the configurations we tried, from Part 3's 2 vCPUs at the default rate of 10 ns per progress count to 1 vCPU at 1 ns. The 1 ns runs used <code>--no-repeatable</code>. The 30-minute bar is the average of our four 30-minute runs, and its whisker spans them. The gray bars are the laptop without Machine.</figcaption>
</figure>

At 16 to 20 actions a second of real time, it would take about 33 to 41 hours to get through the estimated 2.37 million actions in Machine, compared with about a day on the laptop without a CPU limit. The difference in time is roughly one and a half times, not the original ten, and in Machine we would have a record of the execution from which to explore other paths, which you don't get by running locally.

That gave us a better idea of how long we might have to wait for Bombadil to open the lock. But it still rests on the estimate we made in Part 3. Would Bombadil really need so many actions to open the lock?

## Is 2.4 million right?

As we saw on the laptop, waiting for the twelve-letter lock to open is not a particularly good way of checking an estimate of the average. What we can check is the model from which we obtained it. In [`odds.py`](https://github.com/testflows/Machine/blob/main/examples/compose/bombadil-antithesis-lock/odds.py), we calculate the expected number of actions from the weights Bombadil assigns to them, treating the random draws as independent samples. The same calculation works for shorter locks, which Bombadil can open often enough for us to make a more useful comparison.

We took the first four, five and six letters of the code, `BCAA`, `BCAAC` and `BCAACB`, and ran Bombadil on the three locks at once for 30 minutes on the laptop. These were also the three shorter locks in our half-hour runs in Machine. Each time a lock opens, it starts over, so we could count how many actions Bombadil took from one opening to the next:

| Code | `odds.py` | Laptop | Openings | Machine | Openings |
|---|---|---|---|---|---|
| `BCAA` | 168.3 | 168.5 ± 12.1 | 216 | 181.8 ± 13.4 | 200 |
| `BCAAC` | 558.3 | 480.7 ± 56.3 | 72 | 725.5 ± 103.4 | 50 |
| `BCAACB` | 1,844 | 2,353 ± 300 | 14 | 2,267 ± 495 | 16 |

Alongside each measured mean we give one standard error of the mean, and in all six cases the prediction lies within two estimated standard errors of what we measured. We also looked at the actions Bombadil took. After a click, each of the three buttons came up about 30 percent of the time, a reload about 8 percent, and a wait about 1 percent, close to what the model assumes.

The agreement on the shorter locks gave us some confidence in the calculation. It does not tell us directly what the average is for the twelve-letter lock, but we have more reason now to trust our estimate of 2.4 million than when we made it.

## What we learned

We began with a difference of nearly 10 to 1 between Bombadil's pace on a laptop and its pace inside our deterministic hypervisor. Much of it came from the way we had configured the machine: we had given each progress count more time than this workload needed, and had given the machine more vCPUs than Bombadil benefited from. With one vCPU and a rate of 1 nanosecond per progress count, we saw much the same pace as on the laptop when we gave it one CPU's worth of time.

What we have learned about measuring that pace is perhaps of more general interest. In a deterministic hypervisor, how much work a program does before a second has passed on its clock depends in part on the clock we give it. How long we wait for that second to pass is a separate question. To understand how fast a program runs, we need to answer both.

And so, if we were to leave Bombadil to find the twelve letters on its own, we would expect to wait about a day on the laptop, or a day and a half in Machine with the settings we arrived at here. But even with the default settings, in Part 3, we opened the lock in about eight minutes by choosing which paths to explore. We can make Bombadil run faster, but we can also choose where it spends its time.

<div style="text-align: center; margin-bottom: 1.5rem">
<img alt="Bombadil in a blue robe and feathered hat, running along a glowing path past rows of servers toward a glowing hourglass" style="width: 60%; display: block; margin: 0 auto 0.5rem" src="/images/how-fast-can-bombadil-run-in-a-deterministic-hypervisor-run.jpg">
<em>Bombadil had been told the hourglass ran slow. It did not; it was only set that way. So he turned it, and ran faster.</em>
</div>
