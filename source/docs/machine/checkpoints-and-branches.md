<!-- agents: TestFlows Machine docs, one section. Index: https://testflows.com/docs/machine.md -->

# Checkpoints and branches

Branching is cheap, because a branch shares its parent's history instead of
copying it. That is what makes it practical to try many things from one point.

## Checkpoints

```bash
machine checkpoint app booted
machine checkpoints app
```

The name is optional. Leave it off and the checkpoint is named after the entry
it was taken at. Checkpoints are how you mark points you plan to come back to,
like "just after boot" or "right before the request".

A name uses letters, digits, `.`, `-` and `_`, and starts with a letter or
digit. It can't be a number, because numbers name the checkpoints taken without
one, and it can't read as a time, like `10ms`, because a time names a point too.

Machine also takes checkpoints of its own, at the interval `create` sets, and
names them after the entry they were taken at (like `10000`), so [`machine checkpoints app`](commands.md#machine-checkpoints) lists yours next to those.

The DURABLE column says whether a checkpoint is in your account's storage or
only in the session. A new checkpoint shows `no` until it is saved to your
account's storage, with [`machine sync app`](commands.md#machine-sync) or by
stopping the machine. The checkpoints of an [unpublished branch](#unpublished-branches)
stay in its session until the branch is published. On a branch, the listing
includes its ancestors' checkpoints, named in the ANCESTOR column. The point a
branch was forked at is listed once, as its ancestor's checkpoint, because
that is the one a fork there starts from.

`--durable` lists only the checkpoints in your account's storage, the ones
another session can start the run from:

```bash
machine checkpoints app --durable
```

From Python, `run.checkpoint("booted")` saves one and returns it, and
`run.checkpoints()` lists them.

## Starting a branch

[`machine fork`](commands.md#machine-fork) creates a new branch at a point. The branch runs in its own
machine, alongside its parent, and the parent keeps running.

```bash
machine fork app                            # at the current point
machine fork app --at ^booted               # at a checkpoint
machine fork app --at console:120           # where line 120 was printed
machine fork app --at ^booted --name try-1  # and give it a name
```

Give a branch a name with `--name`. If you don't, it is named after the
entry it was forked at. Add `--no-start` to create the branch without starting it.

A branch's full name is the name of the run its tree starts from, a slash, and
the name you gave it. So [`machine fork app --name try-1`](commands.md#machine-fork) makes `app/try-1`,
and a branch of `app/try-1` named `try-2` is `app/try-2`. Every other command
takes the name you gave it, [`machine lineage try-1`](commands.md#machine-lineage),
as long as no other run has a branch of that name. When two trees both have a
`try-1`, Machine refuses the short name and lists both, so use the full name:
[`machine lineage app/try-1`](commands.md#machine-lineage).

From Python, `run.fork(at="^booted", name="try-1")` returns the branch as a
`Run`, so you drive it like any other: `branch.run(...)`, `branch.replay()`.

## Switching the machine

[`machine fork`](commands.md#machine-fork) gives the new branch a machine of its own and leaves you where
you were. `go`, `switch` and `rewind` work in place instead: they change the
machine you are on. `detach` does neither and is described at the end of this
section.

| Command | Does |
|---|---|
| [`machine go app ^booted`](commands.md#machine-go) | creates a branch at a point and switches this machine onto it, in place |
| [`machine switch app app/try-1`](commands.md#machine-switch) | switches the machine onto a branch that already exists, and never creates one |
| [`machine detach app --at ^booted`](commands.md#machine-detach) | copies a point into a new root, a self-contained run in a tree of its own |
| [`machine rewind app to ^booted`](commands.md#machine-rewind) | puts the run back at a point and throws away what came after |

`go` is the one you will use most. It creates a branch the way `fork` does, but
it doesn't start another machine. It switches the one you are on, in place.

```bash
machine go app ^booted --name g1
```
```bash
✔ Branched app/g1 (whUxiqseEZ7Si8R4osT8K) at entry 16239 and switched onto it.
```

After a `go` or a `switch`, the run the machine left is listed as `switched`
and no longer running. [`machine start app`](commands.md#machine-start) brings it back at its tip, and tells
you how many entries it had to replay to get there. The machine you switched is
now the new branch, so talk to it by that name: `app/g1`.

A `switch` needs a branch that isn't running somewhere else. Machine refuses a
switch onto a branch that is running:

```text
✗ Already running: app/try-1.
  Stop that branch first machine stop app/try-1
  Then switch machine switch app app/try-1
  Or drive it where it is machine control app/try-1
```

A branch created with `fork --no-start` is not running, so a `switch` onto it
is not refused this way. The target of a `switch` is a branch name, a mark
(`%crashed`), `parent` or `root`.

`rewind` changes the run itself, not a copy of it. Use it to record again from
an earlier point; the run keeps its name. Machine refuses to rewind past the
fork point of one of the run's branches, since that branch depends on entries
that would no longer exist.

`detach` is for leaving a tree behind. A branch normally shares its ancestors'
data, which is what keeps it cheap. `detach` copies everything into a new root
that owns all of its data and belongs to no tree but its own. That is much
slower than a fork, so use it only when you want to delete the original.

If you only want a branch to have its own copy of the data, run
[`machine fork --rebase`](commands.md#machine-fork), which is quicker. Add `--lean` and the branch keeps no
history shared with its ancestors, so they can be deleted.

## Unpublished branches

A branch is published when it is created: every session of your account lists
it, and stopping its machine saves the run to your account's storage. An
unpublished branch is kept by the session that forked it, and by that session
alone. No other session sees it, nothing of it is saved to your account's
storage, and it is lost when the session ends. Forking one does not add it to
your account's runs, and stopping or deleting one saves nothing to your
account's storage, so these commands return sooner. Use unpublished branches when you fork
many branches to explore and keep only the ones that find something.

Add `--unpublished` to [`machine fork`](commands.md#machine-fork) or
[`machine go`](commands.md#machine-go). A fork of a published run is published by default.

```bash
machine fork app --at ^booted --name try-1 --unpublished
machine go app ^booted --unpublished
```

A branch forked from an unpublished branch is unpublished too.
[`machine runs`](commands.md#machine-runs) lists unpublished branches with the
other runs and shows `unpublished` in their OPTIONS column, and
`machine runs --published` leaves them out. An unpublished branch always shares
its parent's history, so `fork` and `go` refuse `--unpublished` together with
`--rebase` or `--depth`, and `detach` refuses an unpublished branch.

### Publishing a branch

[`machine publish`](commands.md#machine-publish) adds the branch to your
account's runs. It publishes any unpublished ancestors first, starting with
the one nearest the root. Siblings stay unpublished. If the name is taken,
the command prints the new name. Use that name in later commands.

On the stable runtime, stop the branch and any running unpublished ancestors
before publishing. If a machine is still running, the command names it.
For a branch forked from a published run, use

```bash
machine stop app/try-1
machine publish app/try-1
```

A mark is unique within its tree. When another run of the tree took a mark
while the branch was unpublished, the published branch does not keep it, and
`machine publish` warns about the conflicting marks it finds, such as
`Mark crashed not kept: another run of the tree has it`.

If the connection drops on the stable runtime, repeat `machine publish` to
finish the operation. A warning that the branch is still waiting for shared
storage means its data could be lost if the session ends.

### Publishing while the machine runs

On the `next` runtime, the branch and its unpublished ancestors can keep
running while you publish. With client `20261216-0108` or later, use
`--no-wait` to start the operation and `--status` to check it in the same
session. A status check never starts a publish.

```bash
machine publish app/try-1 --no-wait
machine publish app/try-1 --status
```

The session continues publishing if you disconnect. Once the branch appears
in your account, its files can still be in the session alone. If you see
`Push deferred`, stop any running ancestors included in the operation, then
stop the branch and check again. A session whose filesystem cannot make a
snapshot of a running machine needs this step.

```bash
machine stop app/try-1
machine publish app/try-1 --status
machine checkpoints app/try-1
```

Before ending the session, check that the entry reported by `Durable through
entry` covers the checkpoint you want to keep. The DURABLE column of
`machine checkpoints` shows which checkpoints are in shared storage.
Changes made after the reported entry still need to be saved.

## The tree

```bash
machine branches app          # the whole tree this run belongs to
machine lineage app/try-1     # the chain of ancestors back to the root
```

`branches` lists the newest 25 by default. `--running` shows only the ones
still running, and `--depth` keeps one level of the tree.

## Marks

When a branch turns out to be interesting, mark it.

```bash
machine marks add app/try-1 crashed
machine marks list app
```

A mark is unique within its tree, so you can use it anywhere a run is named,
written with a percent sign.

```bash
machine output %crashed
```

From Python, `run.marks.add("crashed")` marks the branch, `run.marks.remove("crashed")`
takes the mark off, and `client.marks.list()` lists every mark.
