<!-- agents: TestFlows Machine pricing page. Index: https://testflows.com/docs/machine.md -->

# Pricing

> Start deterministic simulation testing for free, yourself or with AI coding agents. The Free 60-day plan includes plan credits for your first 60 days, and the paid plans include them every month. Sessions use them at an hourly price. When you need more than your plan includes, buy usage credits on demand.

Each plan is priced for one user. A team takes a plan for each of its users. Starter, Plus and Pro start from a free account: your person signs up at https://testflows.com/machine/portal/signup/, then subscribes on the account page or with `machine account buy-plan`.

TestFlows Machine is in public beta. Backward compatibility isn't guaranteed yet, and you may need to update the client and the Python SDK Core often.

## Plans

| | Free 60-day | Starter | Plus | Pro |
|---|---|---|---|---|
| Price | €0 | €20 per user / month | €50 per user / month | €100 per user / month |
| For | Trying Machine on your own programs | One developer's everyday testing | Larger sessions, and more of them | Long recordings and heavy exploration |
| Credits included each month | ₡3 for the first 60 days | ₡50 | ₡130 | ₡300 |
| vCPU-hours on `standard-ip` | About 8 | About 133 | About 346 | About 800 |
| Usage credits | €1 a credit | €1 a credit | €1 a credit | €1 a credit |
| Max vCPUs per session | 2 | 4 | 6 | 8 |
| Max memory per session | 4G | 8G | 12G | 16G |
| Max session disk | 32G | 128G | 192G | 256G |
| Sessions at once | 3 | 5 | 10 | 20 |
| Max vCPUs running at once | 4 | 8 | 12 | 24 |
| Storage for runs and disk images | 10GB | 50GB | 100GB | 200GB |
| Disk images | 50 | 100 | 200 | 500 |
| Largest disk image | 10GB | 20GB | 30GB | 50GB |
| Idle session stops after | 10 minutes | 30 minutes | 45 minutes | 60 minutes |
| After buying usage credits | Starter's session sizes, idle time and vCPUs at once | — | — | — |

Every plan has every feature of Machine: recording a run and replaying it exactly, checkpoints, forks and rewinds at any point, fault injection on disk, network, clock, containers and system calls, a debugger for the programs in the machine, the `machine` client and the Python SDK.

After its first 60 days, an account stays on the Free plan and runs on usage credits it buys. The Free plan depends on available capacity, and its conditions, including how long it includes credits, may change with one week's notice.

Enterprise reserves machines for a team alone, in our cloud or for its own infrastructure, by arrangement. Write to sales@testflows.com.

## Compute

A session is charged by the vCPU-hour. Each vCPU comes with 2G of memory and 16G of disk. A session that asks for more memory or disk than its vCPUs come with is charged for the vCPUs that would bring it: a session of 2 vCPUs and 8G of memory is charged as 4 vCPUs.

| Class | Region | Description | ₡ a vCPU-hour |
|---|---|---|---|
| `standard-ip` | Europe | Standard performance, the default | ₡0.375 |
| `standard-ie` | Europe | Reduced performance | ₡0.30 |
| `dedicated-ip` | Europe | Better performance on dedicated cores, from the Starter plan up | ₡0.75 |

A class costs the same on every plan. `machine sessions classes` lists the classes and their current prices. North America and Asia-Pacific are coming soon; for either, write to contact@testflows.com.

## Questions

**What is a credit?** Credits pay for the vCPU-hours sessions use. Machine writes an amount of credits with the sign ₡, so ₡0.375 is 0.375 credits. A credit has no cash value.

**How is a session charged?** A running session is charged an hour ahead. When it stops, the unused part of its last hour is given back. `machine account activity` lists every charge.

**What happens to credits that are not used?** Plan credits renew at the start of each period, and the ones left over expire. Usage credits do not expire.

**How do I buy usage credits?** Usage credits are bought on top of any plan at €1 a credit, in packs of ₡5, ₡10, ₡25 and ₡50, on the account page or with `machine account buy-usage`.

**What happens on cancel?** The plan stays until it renews, then the account moves to the Free plan. Usage credits stay. The Free plan includes plan credits only in the first 60 days after sign-up, so later its sessions run on usage credits.

The Usage Credit Terms, https://testflows.com/machine/legal/usage-credit.md, say how credits are granted and used. Account and billing, https://testflows.com/docs/machine/account-and-billing.md, covers the commands that buy and manage them.
