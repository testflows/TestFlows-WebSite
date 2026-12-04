<!-- agents: TestFlows Machine docs, one section. Index: https://testflows.com/docs/machine.md -->

# Steering programs

By default the scheduler of the machine's kernel decides which thread runs when. A bug
that needs one thread to run past another will not show up if the scheduler
never picks that order, so Machine lets you pick it.

Every command on this page is recorded in the run, so a replay repeats it
exactly.

## Looking at tasks

```bash
machine tasks app
```

That lists the tasks in the machine, one row per task by its tid, with the
tgid each one belongs to. You will want a tid, or a program's path, in the
commands below. [`machine syscalls app`](commands.md#machine-syscalls) and [`machine ints app`](commands.md#machine-ints) list the kernel's
system calls and interrupt vectors.

## Focus

[`machine focus`](commands.md#machine-focus-add) tells Machine which programs
to watch and steer. It matches a program by its absolute path in the machine:

```bash
machine focus app add /app
machine run app --until /app:exit
```

Focus also takes a cgroup (`cgroup=/path`), a single process (`tgid=12`), or
the processes with a task of a given name (`comm=cat`). A name picks out one
tool of a multi-call binary such as busybox, or a script, which a path cannot.
[`machine tasks app exist comm=cat`](fault-injection.md#which-calls-fail) lists the tasks with
that name; focus takes every thread of their processes.

A program that renames itself after it starts, with `prctl(PR_SET_NAME)` or
`/proc/self/comm`, is focused by its new name at its next fork, exec or exit,
not at the rename, and until then `--until comm=worker:on` keeps waiting. To
steer such a program from the start, focus it by its path.

```bash
machine focus app add comm=cat
machine run app --until comm=cat:exit
```

`focus remove` stops steering one program, named as it was added, and
`focus clear` stops steering them all.

Whatever you focus by, the conditions below and a plan's `when` name it the
same way: `/app:exit`, `cgroup=/path:on`, `comm=cat:kernel`.

Once a program is focused you can wait for things that happen to it. The task
conditions take the form `program:what`, where `what` is one of:

| What | Means |
|---|---|
| `exec` | the program started |
| `exit` | the program exited |
| `sched` | one of its threads was given a CPU |
| `desched` | one of its threads gave its CPU up |
| `on` | a thread is running its own code |
| `kernel` | a thread is running in the kernel |
| `off` | the thread is not on a CPU at all |

A run can also stop where a thread reaches a location, or after it writes or
touches bytes. These conditions need no focus, because they name a tid or a
tgid:

```bash
machine run app --until 'tid=56:at=parse'          # until tid 56 reaches parse
machine run app --until 'tid=56:write=counter'     # until tid 56 writes counter
machine run app --until 'tgid=12:access=buf[0]'    # until any task of tgid 12 reads or writes buf[0]
```

Each condition takes one of the run's 3 hardware breakpoints and watchpoints,
for that `machine run` alone. [Debugging](debugging.md#running-to-a-place) says what they take and
what the run says when it stops.

## Holding threads

```bash
machine tasks app hold 56         # take tid 56 off the run queue
machine tasks app release 56      # put it back
machine tasks app yield 56        # let its peers go first
machine tasks app slice 56 10us   # how long it runs between decisions
```

Each of these takes effect at the next scheduling decision. If you hold the
last task that could run, the machine has nothing to run. Release it, then
force a decision with [`machine irq app preempt --vcpu all`](commands.md#machine-irq).

There is also `pin`, which places a thread on the vCPUs you choose the next
time it wakes:

```bash
machine tasks app pin 56 2      # on vCPU 2
machine tasks app pin 56 0-1    # on vCPU 0 or 1
machine tasks app pin 56 none   # on no vCPU, so it does not run
machine tasks app pin 56 free   # on any vCPU again
```

A set is one vCPU or a range, both ends included. A pin decides where the
thread goes when it wakes, so a thread already queued on another vCPU stays
there until then. `none` keeps a thread from running at all, until you pin it
somewhere again.

`tasks` has two more lists. [`machine tasks app exits`](commands.md#machine-tasks-exits) lists the
tasks that have left and how each one ended, and [`machine tasks app cgroups`](commands.md#machine-tasks-cgroups)
groups them by cgroup. `machine tasks app --focused` shows only the tasks you
are steering.

From Python, the same verbs are `run.tasks.hold(56)`, `run.tasks.release(56)`,
`run.tasks.yield_(56)`, `run.tasks.slice(56, "10us")` and
`run.tasks.pin(56, "2")`. `run.tasks.exits()` and `run.tasks.cgroups()` read
the other two lists.

## Plans

When one rule isn't enough, write a plan file. A plan is a list of clauses,
and each one says when it applies and what to do.

```
when /test:on       mode step,fast   fast=1:100k step=1:200
when /test:kernel   task-sched hold
else                mode fast
```

Machine tries the clauses in order and the last match wins, so a later
clause overrides an earlier one. `else` covers whatever nothing matched.

Each `when` names a state of a program (`/test:on` is the program running its
own code, and `/test:kernel` is the program running in the kernel). After the
condition come the choices the clause makes for each dispatch it covers, such
as the mode, how many conditional branches to run, or what to do with the
scheduler. [`machine plan`](commands.md#machine-plan)
`--help` lists all of them.

```bash
machine plan app plan.txt
machine run app
```

A clause draws any of these, once per dispatch, and `irq-delay` once per
interrupt:

| Axis | Draws |
|---|---|
| `mode` | how the machine runs: `fast`, `step`, `step-into`, `free`, `fence` or `keep`, with the length of a stretch as `fast=1:100k` |
| `task-sched` | what the task on the vCPU does: `keep`, `hold`, `yield`, `drain`, `drain-all` |
| `task-int` | whether to preempt that task: `none` or `preempt` |
| `task-slice` | how long that task runs between decisions: `keep,default,10us:600us` |
| `task-pin` | where a task goes when it next wakes: a vCPU set, `free` or `none` |
| `vtime-rate` | how fast the machine's clock passes, as in [Clock rate](#clock-rate) |
| `vtime-add` | time added to the clock before the dispatch, such as `10us:2ms` |
| `timer-slack` | how late a timer may be, such as `0:20ms` |
| `irq-delay` | how long each interrupt is held, as in [Holding interrupts](#holding-interrupts) |

Every axis is a comma list of choices, and `[N]` makes a
choice N times as likely: `mode step[3],fast[1]` draws step three times as
often as fast. `keep` draws nothing and leaves the axis as it was, so a clause
can leave an axis alone part of the time. A range such as `1:200` draws one
value from it, and the plan's `--seed` makes every draw repeatable.

A `when` names what a task is doing: `/path:on` for a program running its own
code, `/path:kernel` in the kernel, `/path:syscall=openat` in one system call. The
subject can also be `tid=N`, `tgid=N`, `comm=NAME` or `cgroup=PATH`, and
`vcpu=1` narrows it to one vCPU. Braces may group a clause, `#` starts a
comment, and a file named `-` is read from standard input.

```
# Find the race: interrupt the writer, and move it between vCPUs.
when /usr/bin/app:on            mode step[3],fast[1] step=1:200 fast=1:50k
when tid=56:on                  task-int none[4],preempt[1]
else                            mode fast  task-pin 56=golden:2[3],3[1]
```

The plan applies only to that `machine plan`. A later `machine run` does not
use it.

From Python, `run.plan("plan.txt", seed=3)` runs a plan from a file, and the
`RunResult` it returns lists each clause with the iterations it applied to. The
`plan_file.py` example shows one.

## Interrupts

Inject an interrupt by name or number.

```bash
machine irq app preempt --vcpu 1
```

The interrupt is queued, then delivered at the next boundary and recorded
there, so a replay delivers it at the same place.

`--nmi` delivers a non-maskable interrupt instead, which reaches a vCPU even
while it has interrupts turned off, so you can test how a program or
the kernel handles one:

```bash
machine irq app --nmi --vcpu 0
```

### Holding interrupts

[`machine run`](commands.md#machine-run) can hold each interrupt a drawn time
before it is delivered, at most one second:

```bash
machine run app --irq-delay 0:2ms
machine run app --irq-delay timer=0:2ms,blk=1ms
```

A bare span holds every interrupt. Name a target to hold one kind: `timer`,
`ipi`, `init`, `blk`, `rng`, `console`, `serial`, `keyboard`, `device` or
`all`. The most specific target wins. An interrupt is never delivered before
one held earlier on its line, its MSI vector, or its vCPU's timer, IPI
vector, or INIT and SIPI.

[`machine irqs`](commands.md#machine-irqs) lists every interrupt the machine
owes or holds, then the vectors [`machine irq`](commands.md#machine-irq)
injects. An owed interrupt was raised by a device or a timer and is injected
at the next dispatch. A held one waits for the time the draw gave it. The
state hash `irq_pending` covers the held interrupts, and
[`machine state`](commands.md#machine-state) shows how many are held.

```bash
machine irqs app
```

The run log keeps each hold, and a checkpoint keeps what is held. At the
[control prompt](running-a-machine.md#interactive-mode) the same option is
`irq-delay` on `/run`. From Python it is `run.run(irq_delay="0:2ms")`, and
`run.irq.pending()` lists them.

## Machine time

Machine time is not the host's. [`machine vtime app rate`](commands.md#machine-vtime-rate)
changes how fast it passes, and [`machine vtime app add`](commands.md#machine-vtime-add) pushes it forward
without running anything.

```bash
machine vtime app add 5s
```

Neither command moves the clock back, because the machine's clock only goes
forward. To return to an earlier time, branch there with [`machine go app 1.5s`](commands.md#machine-go).

### Starting date

Every machine's clock starts at 2026-03-01 00:00 UTC, whatever the date is on
your computer, so a program that reads the date reads the same one in every
run. To test code that depends on the date, such as a certificate that
expires or a job that runs at the end of a month, give the start as a Unix
timestamp when you create the run:

```bash
machine create app --disk app --vtime-base 1893456000   # 2030-01-01 00:00 UTC
machine create app --disk app --vtime-base "$(date -d 2030-01-01T00:00:00Z +%s)"
```

The run keeps its starting date, and every branch of it has the same one.

### Clock rate

The machine's clock moves with the work its vCPUs do: 10 nanoseconds for
each conditional branch a vCPU retires, unless the run was created with
`--vtime-rate`. A higher rate makes the same work take more machine time,
which brings timeouts closer, and a lower one makes it take less. The rate
is a number or a fraction:

```bash
machine vtime app rate 20      # the same work takes twice as long
machine vtime app rate 1/2     # 0.5 ns a branch
```

The change is recorded, so a replay changes the rate at the same point. Idle
time is a separate matter: [Time compression](running-a-machine.md#time-compression)
skips it whatever the rate.

From Python, `client.create("app", disk="app", vtime_base=1893456000)` sets
the starting date, `run.vtime.rate("20")` the rate, and `run.vtime.add("5s")`
pushes the clock forward.

## The Machine SDK

A program in the machine can also take part in its own test. The Machine SDK
is the interface a program calls from inside the machine for three things: a
random value or a choice when the program makes a decision, an event when it
checks an assertion or finishes its setup, and coverage of the code it
reaches. The run records the answers, so a replay gives the program the same
values.

The Machine SDK is compatible with the Antithesis SDK. A program built with an
Antithesis SDK, in Go, Rust, Python, C++, Java or another language, runs in
the machine unchanged. The Machine SDK serves its calls when the program
loads libraries at run time. A statically linked program, a 32-bit program
and a Go program built without cgo cannot load it. Their Antithesis SDK
answers its decisions itself and writes its events to `sdk.jsonl`, which
`machine events` reads too.

Three commands read what the Machine SDK records:

| Command | Shows |
|---|---|
| [`machine decisions`](commands.md#machine-decisions) | the program's decisions, the seed of their default answers, and the rules that answer them with values you choose |
| [`machine events`](commands.md#machine-events) | the events the program reported: assertions that passed or failed, its setup, and events of its own |
| [`machine coverage`](commands.md#machine-coverage) | the modules of an instrumented program and the code edges it reached |

A decision no rule answers takes a value from the default stream, which
`machine create --rng-seed` seeds. Each site of each program draws from it on
a count of its own, so one site drawing more changes no other site's
answers. `machine decisions seed` and `machine fork --rng-seed` seed the
stream again. To see what the program does with another answer, fork the run
before the decision and add a rule on the branch with
[`machine decisions add`](commands.md#machine-decisions-add).

A program names the site of a decision with `fuzz_get_random_id`, such as
`level1/enemy`, and a rule on `level1` answers every site under it. A draw
that names no site, such as `fuzz_get_random`, is at a site its caller names,
`antithesis/main.py:42/<id>`, so each call site of the program draws on its
own. [`machine decisions sites`](commands.md#machine-decisions-sites) lists
the sites, and a rule takes a site's name as the list shows it.

A program that never calls the Machine SDK can still be steered. With
`machine decisions <run> --intercept`, the random draws of programs started
after it become decisions. It takes libc's `rand`, `random`, `lrand48`,
`drand48`, `mrand48`, `arc4random` and `arc4random_uniform`. It also takes
Python's `random`, Perl's `rand`, Node's `Math.random`, `java.util.Random`
and `std::random_device`. With no rule each draw keeps its own value. For a program's own generator, or a statically linked
program, [`machine decisions functions add`](commands.md#machine-decisions-functions-add)
makes a function's return value a decision.

Decisions, events and new edges are also points of the run. `decisions:4321`
is the 4321st decision, `events:57` the 57th event the Machine SDK wrote and
`coverage:812` the 812th new edge. An event a program wrote to `sdk.jsonl`
is not counted there: a line of that file is a point by the file's path and
the line, the path as `machine events sources` lists it. So `machine fork <run> --at decisions:4321` branches right
before that decision is answered, and `machine run <run> --until coverage=+1`
runs until the program reaches code it has not reached before.

From Python, `run.decisions()` reads the decisions and the rules,
`run.decisions.add("random", values=[1, 2, 3], site="level1/boss")` adds a
rule, `run.events()` lists the events, and `run.coverage()` lists the modules.

[Fault injection](fault-injection.md) makes things fail: system calls, the
kernel and the disk, a service's container, and the date the machine and its
containers read.
