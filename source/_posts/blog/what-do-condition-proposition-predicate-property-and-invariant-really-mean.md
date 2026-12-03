---
post: true
title: "What Do Condition, Proposition, Predicate, Property, and Invariant Really Mean?"
seo_title: "Condition, Proposition, Predicate, Property and Invariant"
description: "Condition, proposition, predicate, property and invariant: what each means in software testing, shown on the Die Hard water jug problem."
date: 2025-02-28
author: Vitaliy Zakaznikov
tags: [Formal methods]
card_art: _card_art/what-do-condition-proposition-predicate-property-and-invariant-really-mean.jpg
icon: fas fa-glasses pt-5 pb-5
---

In software testing, you often hear terms like "condition," "proposition," "predicate," "property," and "invariant"—but what do they really mean? In this article, we'll break each of them down by defining them in relation to the states and state transitions that make up state machines. After all, software programs are, at their core, state machines. To aid understanding, we'll use a well-known puzzle: the *Die Hard* water jug problem as our reference system.
To understand these terms, we will first define what a state is, what a sequence of states is, and how a system can be represented as a mathematical formula. As a bonus, we'll also define what an assertion means.<!-- more -->

## The Die Hard Water Jug Problem

In the movie *Die Hard with a Vengeance* (1995), the characters face a logical challenge to defuse a bomb: measure exactly 4 gallons of water using only a 5-gallon jug and a 3-gallon jug, with access to an unlimited water source. This example was popularized by the [TLA+ Video Course](https://www.youtube.com/watch?v=IW0oA3Pxe-Q), and you can watch the scene on [YouTube](https://www.youtube.com/watch?v=2vdF6NASMiE). 

The problem can be represented as a simple state machine. Since we aim to define our terms precisely, we must first establish how these terms apply to states—and the *Die Hard water jug problem* will serve as our framework. In doing so, we will also define what a state is, what a sequence of states is, and how a system can be represented as a mathematical formula.

### Water Jug Problem possible actions

To solve the problem, the trick is to use a sequence of available actions to achieve the goal. 
The possible actions and the resulting states are:

{% html div class="styled-table compact" %}

| Action                                      | State (after action)                  |
|---------------------------------------------|---------------------------------------|
| Fill the 3-gallon jug                       | {%katex%}(small=3, big=big){%endkatex%} |
| Fill the 5-gallon jug                       | {%katex%}(small=small, big=5){%endkatex%} |
| Empty the 3-gallon jug                      | {%katex%}(small=0, big=big){%endkatex%} |
| Empty the 5-gallon jug                      | {%katex%}(small=small, big=0){%endkatex%} |
| Pour from the 5-gallon jug into the 3-gallon jug | {%katex%}(small=min(small + big, 3), big=max(0, small + big - 3)){%endkatex%} |
| Pour from the 3-gallon jug into the 5-gallon jug | {%katex%}(small=max(0, small + big - 5), big=min(small + big, 5)){%endkatex%} |

{% endhtml %}

The initial state is {%katex%}(small=0, big=0){%endkatex%}.

### Water Jug Problem state diagram

To help us understand states better we can visualize the *"Die Hard water jug problem"* using the following state diagram that shows all the reachable states and all possible state transitions:

<figure class="post-figure">
<svg viewBox="0 8 674 506" role="img" aria-labelledby="dh-title dh-desc" style="width:100%;height:auto;max-width:674px;display:block;margin:0 auto;font-family:inherit">
<title id="dh-title">State diagram of the Die Hard water jug problem</title>
<desc id="dh-desc">All 16 reachable states of the water jug problem, each shown as a pair of jug volumes, small and big, laid out like the table of all possible states: the 3-gallon jug from left to right and the 5-gallon jug from top to bottom. Every arrow is a transition made by one of the six actions: fill, empty or pour. Every state also has a transition back to itself. The two states with 4 gallons in the big jug, 0,4 and 3,4, are highlighted.</desc>
<defs><marker id="dh-ah" viewBox="0 0 8 8" refX="8" refY="4" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="dh-ahp" d="M0,1 L8,4 L0,7 z"/></marker><marker id="dh-am" viewBox="0 0 8 8" refX="4" refY="4" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto"><path class="dh-ahp" d="M0,1 L8,4 L0,7 z"/></marker></defs>
<style>
.dh-e{fill:none;stroke:currentColor;stroke-opacity:.42;stroke-width:1.2}
.dh-ahp{fill:currentColor;fill-opacity:.7}
.dh-n{fill:var(--tf-card-bg);stroke:currentColor;stroke-opacity:.55;stroke-width:1.4}
.dh-n.dh-goal{fill:color-mix(in srgb,var(--tf-cta) 32%,var(--tf-card-bg));stroke:var(--tf-cta);stroke-width:1.6}
.dh-t{fill:var(--tf-text-strong);font-size:14px;font-weight:600}
.dh-t.dh-goalt{fill:var(--tf-text-strong);font-weight:700}
</style>
<path class="dh-e" d="M84,66 A71,198 0 0 0 84,462" marker-end="url(#dh-ah)" marker-start="url(#dh-ah)"/>
<path class="dh-e" d="M99,62 A238,40.8 0 0 1 575,62" marker-end="url(#dh-ah)" marker-start="url(#dh-ah)"/>
<path class="dh-e" d="M84,146 A27,27 0 0 1 57,119 A27,27 0 0 1 84,92" marker-mid="url(#dh-am)"/>
<path class="dh-e" d="M84,160 A60,147.8 0 0 0 24,307.8 A60,147.8 0 0 0 84,455.5" marker-mid="url(#dh-am)"/>
<path class="dh-e" d="M84,220 A38,67.2 0 0 1 46,152.8 A38,67.2 0 0 1 84,85.5" marker-mid="url(#dh-am)"/>
<path class="dh-e" d="M84,234 A49,107.5 0 0 0 35,341.5 A49,107.5 0 0 0 84,449" marker-mid="url(#dh-am)"/>
<path class="dh-e" d="M84,294 A49,107.5 0 0 1 35,186.5 A49,107.5 0 0 1 84,79" marker-mid="url(#dh-am)"/>
<path class="dh-e" d="M84,308 A38,67.2 0 0 0 46,375.2 A38,67.2 0 0 0 84,442.5" marker-mid="url(#dh-am)"/>
<path class="dh-e" d="M84,368 A60,147.8 0 0 1 24,220.2 A60,147.8 0 0 1 84,72.5" marker-mid="url(#dh-am)"/>
<path class="dh-e" d="M84,382 A27,27 0 0 0 57,409 A27,27 0 0 0 84,436" marker-mid="url(#dh-am)"/>
<path class="dh-e" d="M99,466 A238,40.8 0 0 0 575,466" marker-end="url(#dh-ah)" marker-start="url(#dh-ah)"/>
<path class="dh-e" d="M255,62 A65,24.2 0 0 0 190,37.8 A65,24.2 0 0 0 125,62" marker-mid="url(#dh-am)"/>
<path class="dh-e" d="M269,62 A146.5,32.5 0 0 1 415.5,29.5 A146.5,32.5 0 0 1 562,62" marker-mid="url(#dh-am)"/>
<path class="dh-e" d="M255,466 A65,24.2 0 0 1 190,490.2 A65,24.2 0 0 1 125,466" marker-mid="url(#dh-am)"/>
<path class="dh-e" d="M269,466 A146.5,32.5 0 0 0 415.5,498.5 A146.5,32.5 0 0 0 562,466" marker-mid="url(#dh-am)"/>
<path class="dh-e" d="M405,62 A146.5,32.5 0 0 0 258.5,29.5 A146.5,32.5 0 0 0 112,62" marker-mid="url(#dh-am)"/>
<path class="dh-e" d="M419,62 A65,24.2 0 0 1 484,37.8 A65,24.2 0 0 1 549,62" marker-mid="url(#dh-am)"/>
<path class="dh-e" d="M405,466 A146.5,32.5 0 0 1 258.5,498.5 A146.5,32.5 0 0 1 112,466" marker-mid="url(#dh-am)"/>
<path class="dh-e" d="M419,466 A65,24.2 0 0 0 484,490.2 A65,24.2 0 0 0 549,466" marker-mid="url(#dh-am)"/>
<path class="dh-e" d="M590,66 A71,198 0 0 1 590,462" marker-end="url(#dh-ah)" marker-start="url(#dh-ah)"/>
<path class="dh-e" d="M590,146 A27,27 0 0 0 617,119 A27,27 0 0 0 590,92" marker-mid="url(#dh-am)"/>
<path class="dh-e" d="M590,160 A60,147.8 0 0 1 650,307.8 A60,147.8 0 0 1 590,455.5" marker-mid="url(#dh-am)"/>
<path class="dh-e" d="M590,220 A38,67.2 0 0 0 628,152.8 A38,67.2 0 0 0 590,85.5" marker-mid="url(#dh-am)"/>
<path class="dh-e" d="M590,234 A49,107.5 0 0 1 639,341.5 A49,107.5 0 0 1 590,449" marker-mid="url(#dh-am)"/>
<path class="dh-e" d="M590,294 A49,107.5 0 0 0 639,186.5 A49,107.5 0 0 0 590,79" marker-mid="url(#dh-am)"/>
<path class="dh-e" d="M590,308 A38,67.2 0 0 1 628,375.2 A38,67.2 0 0 1 590,442.5" marker-mid="url(#dh-am)"/>
<path class="dh-e" d="M590,368 A60,147.8 0 0 0 650,220.2 A60,147.8 0 0 0 590,72.5" marker-mid="url(#dh-am)"/>
<path class="dh-e" d="M590,382 A27,27 0 0 1 617,409 A27,27 0 0 1 590,436" marker-mid="url(#dh-am)"/>
<path class="dh-e" d="M141.5,138.4 L232.5,93.6" marker-end="url(#dh-ah)" marker-start="url(#dh-ah)"/>
<path class="dh-e" d="M141.5,153 L532.5,153" marker-end="url(#dh-ah)" marker-start="url(#dh-ah)"/>
<path class="dh-e" d="M141.5,212.4 L382.5,93.6" marker-end="url(#dh-ah)" marker-start="url(#dh-ah)"/>
<path class="dh-e" d="M141.5,227 L532.5,227" marker-end="url(#dh-ah)" marker-start="url(#dh-ah)"/>
<path class="dh-e" d="M141.5,286.4 L532.5,93.6" marker-end="url(#dh-ah)" marker-start="url(#dh-ah)"/>
<path class="dh-e" d="M141.5,301 L532.5,301" marker-end="url(#dh-ah)" marker-start="url(#dh-ah)"/>
<path class="dh-e" d="M141.5,360.4 L532.5,167.6" marker-end="url(#dh-ah)" marker-start="url(#dh-ah)"/>
<path class="dh-e" d="M141.5,375 L532.5,375" marker-end="url(#dh-ah)" marker-start="url(#dh-ah)"/>
<path class="dh-e" d="M141.5,434.4 L532.5,241.6" marker-end="url(#dh-ah)" marker-start="url(#dh-ah)"/>
<path class="dh-e" d="M262,97.5 L262,430.5" marker-end="url(#dh-ah)" marker-start="url(#dh-ah)"/>
<path class="dh-e" d="M291.5,434.4 L532.5,315.6" marker-end="url(#dh-ah)" marker-start="url(#dh-ah)"/>
<path class="dh-e" d="M412,97.5 L412,430.5" marker-end="url(#dh-ah)" marker-start="url(#dh-ah)"/>
<path class="dh-e" d="M441.5,434.4 L532.5,389.6" marker-end="url(#dh-ah)" marker-start="url(#dh-ah)"/>
<path class="dh-e" d="M103,96 C95,120 129,120 121,97.5" marker-end="url(#dh-ah)"/>
<path class="dh-e" d="M103,170 C95,194 129,194 121,171.5" marker-end="url(#dh-ah)"/>
<path class="dh-e" d="M103,244 C95,268 129,268 121,245.5" marker-end="url(#dh-ah)"/>
<path class="dh-e" d="M103,318 C95,342 129,342 121,319.5" marker-end="url(#dh-ah)"/>
<path class="dh-e" d="M103,392 C95,416 129,416 121,393.5" marker-end="url(#dh-ah)"/>
<path class="dh-e" d="M140,442 C164,434 164,464 141.5,456" marker-end="url(#dh-ah)"/>
<path class="dh-e" d="M234,86 C210,94 210,64 232.5,72" marker-end="url(#dh-ah)"/>
<path class="dh-e" d="M290,442 C314,434 314,464 291.5,456" marker-end="url(#dh-ah)"/>
<path class="dh-e" d="M384,86 C360,94 360,64 382.5,72" marker-end="url(#dh-ah)"/>
<path class="dh-e" d="M440,442 C464,434 464,464 441.5,456" marker-end="url(#dh-ah)"/>
<path class="dh-e" d="M534,86 C510,94 510,64 532.5,72" marker-end="url(#dh-ah)"/>
<path class="dh-e" d="M571,136 C579,112 545,112 553,134.5" marker-end="url(#dh-ah)"/>
<path class="dh-e" d="M571,210 C579,186 545,186 553,208.5" marker-end="url(#dh-ah)"/>
<path class="dh-e" d="M571,284 C579,260 545,260 553,282.5" marker-end="url(#dh-ah)"/>
<path class="dh-e" d="M571,358 C579,334 545,334 553,356.5" marker-end="url(#dh-ah)"/>
<path class="dh-e" d="M571,432 C579,408 545,408 553,430.5" marker-end="url(#dh-ah)"/>
<rect class="dh-n" x="84" y="62" width="56" height="34" rx="9"/><text class="dh-t" x="112" y="84" text-anchor="middle">0,0</text>
<rect class="dh-n" x="234" y="62" width="56" height="34" rx="9"/><text class="dh-t" x="262" y="84" text-anchor="middle">1,0</text>
<rect class="dh-n" x="384" y="62" width="56" height="34" rx="9"/><text class="dh-t" x="412" y="84" text-anchor="middle">2,0</text>
<rect class="dh-n" x="534" y="62" width="56" height="34" rx="9"/><text class="dh-t" x="562" y="84" text-anchor="middle">3,0</text>
<rect class="dh-n" x="84" y="136" width="56" height="34" rx="9"/><text class="dh-t" x="112" y="158" text-anchor="middle">0,1</text>
<rect class="dh-n" x="534" y="136" width="56" height="34" rx="9"/><text class="dh-t" x="562" y="158" text-anchor="middle">3,1</text>
<rect class="dh-n" x="84" y="210" width="56" height="34" rx="9"/><text class="dh-t" x="112" y="232" text-anchor="middle">0,2</text>
<rect class="dh-n" x="534" y="210" width="56" height="34" rx="9"/><text class="dh-t" x="562" y="232" text-anchor="middle">3,2</text>
<rect class="dh-n" x="84" y="284" width="56" height="34" rx="9"/><text class="dh-t" x="112" y="306" text-anchor="middle">0,3</text>
<rect class="dh-n" x="534" y="284" width="56" height="34" rx="9"/><text class="dh-t" x="562" y="306" text-anchor="middle">3,3</text>
<rect class="dh-n dh-goal" x="84" y="358" width="56" height="34" rx="9"/><text class="dh-t dh-goalt" x="112" y="380" text-anchor="middle">0,4</text>
<rect class="dh-n dh-goal" x="534" y="358" width="56" height="34" rx="9"/><text class="dh-t dh-goalt" x="562" y="380" text-anchor="middle">3,4</text>
<rect class="dh-n" x="84" y="432" width="56" height="34" rx="9"/><text class="dh-t" x="112" y="454" text-anchor="middle">0,5</text>
<rect class="dh-n" x="234" y="432" width="56" height="34" rx="9"/><text class="dh-t" x="262" y="454" text-anchor="middle">1,5</text>
<rect class="dh-n" x="384" y="432" width="56" height="34" rx="9"/><text class="dh-t" x="412" y="454" text-anchor="middle">2,5</text>
<rect class="dh-n" x="534" y="432" width="56" height="34" rx="9"/><text class="dh-t" x="562" y="454" text-anchor="middle">3,5</text>
</svg>
<figcaption>The Die Hard Water Jug Problem: State Diagram</figcaption>
</figure>

As we can see, the state diagram becomes quite complex, since at each state the user can execute one of six possible actions, each resulting in different state transitions. Furthermore, the graphical representation of state machines using state diagrams can quickly become messy, even for relatively small systems. Therefore, we will show that mathematics can help us describe this problem in a much more concise and elegant way.

<div class="text-center">

{% html div class="styled-table compact" style="display: inline-block" %}
**All possible states (small, big)**

|  |     |     |     |
|-----|-----|-----|-----|
| (0,0) | (1,0) | (2,0) | (3,0) |
| (0,1) | **~(1,1)~** | **~(2,1)~** | (3,1) |
| (0,2) | **~(1,2)~**  | **~(2,2)~**  | (3,2) |
| (0,3) | **~(1,3)~**  | **~(2,3)~**  | (3,3) |
| (0,4) | **~(1,4)~**  | **~(2,4)~**  | (3,4) |
| (0,5) | (1,5) | (2,5) | (3,5) |

<div class="text-secondary text-bold">States: 24 possible with 8 unreachable</div>
{% endhtml %}
</div>

<br>Nonetheless, the table above shows that there are {%katex%}24{%endkatex%} possible states. Why? Because we have {%katex%}4{%endkatex%} possible values for the small jug ({%katex%}[0, 1, 2, 3]{%endkatex%}) and {%katex%}6{%endkatex%} possible values for the big jug ({%katex%}[0, 1, 2, 3, 4, 5]{%endkatex%}), giving us {%katex%}4 \times 6 = 24{%endkatex%}. However, only {%katex%}16{%endkatex%} of these states are reachable. The states (1,1), (2,1), (1,2), (2,2), (1,3), (2,3), (1,4), (2,4) are not reachable, no matter what sequence of actions we perform. Nonetheless, we can see that using these two jugs, we can measure 0, 1, 2, 3, 4, or 5 gallons of water.

## What's a state?

A **state** is defined as an **assignment of values to variables** and this means that any state is defined by its variables
and the values that those variables have.

> A **state** is an assignment of values to variables.

Therefore, for any system there are only two questions you really need to ask:

* **What are the variables that define the state of the system?**
* **What possible values can each state variable have?**

A *state* in the *Die Hard water jug problem* is simply a snapshot of how much water is in each jug at a given moment. We can represent a state as a pair {%katex%}(small, big){%endkatex%}, where:

- {%katex%}small{%endkatex%} is a variable that defines the amount of water in the 3-gallon jug.

- {%katex%}big{%endkatex%} is a variable that defines the amount of water in the 5-gallon jug.

- **Initial State**: Both jugs are empty: {%katex%}(small=0, big=0){%endkatex%}.

- **Goal State**: The 5-gallon jug contains exactly 4 gallons: {%katex%}(small, big=4){%endkatex%}, where {%katex%}small{%endkatex%} can be any integer value from 0 to 3.

We can also write the initial state using matrix-like notation:

{%katex%}
\begin{bmatrix} 
small=0 \\ 
big=0
\end{bmatrix}
{%endkatex%}

<br>Then, the only two solution states for the problem can be written as:

{%katex%}
\begin{bmatrix} 
small=0 \\ 
big=4
\end{bmatrix}
{%endkatex%}, 
{%katex%}
\begin{bmatrix} 
small=3 \\ 
big=4
\end{bmatrix}
{%endkatex%}

<br>Let's highlight the **variables** (they are in {%katex%}\textcolor{red}{red}{%endkatex%}):

{%katex%}
\begin{bmatrix} 
\textcolor{red}{small}=0 \\ 
\textcolor{red}{big}=4
\end{bmatrix}
{%endkatex%}, 
{%katex%}
\begin{bmatrix} 
\textcolor{red}{small}=3 \\ 
\textcolor{red}{big}=4
\end{bmatrix}
{%endkatex%}

<br>Let's highlight the **values** (they are in {%katex%}\textcolor{green}{green}{%endkatex%}):

{%katex%}
\begin{bmatrix} 
small=\textcolor{green}{0} \\ 
big=\textcolor{green}{4}
\end{bmatrix}
{%endkatex%}, 
{%katex%}
\begin{bmatrix} 
small=\textcolor{green}{3} \\ 
big=\textcolor{green}{4}
\end{bmatrix}
{%endkatex%}

<br>Do you see that each state is indeed **an assignment of values to variables** and nothing else!

{%katex%}
\begin{bmatrix} 
\textcolor{red}{small}=\textcolor{green}{0} \\ 
\textcolor{red}{big}=\textcolor{green}{4}
\end{bmatrix}
{%endkatex%}, 
{%katex%}
\begin{bmatrix} 
\textcolor{red}{small}=\textcolor{green}{3} \\ 
\textcolor{red}{big}=\textcolor{green}{4}
\end{bmatrix}
{%endkatex%}

<br>This principle is universal—it applies to any system and, therefore, to every program you will ever test. Programs have states, and these states are composed of variables that hold specific values. In essence, each state is defined by the unique combination of values assigned to its variables.

### You can always add more variables

There is one more important aspect to understand about states. No matter what you think the state variables are for a given problem, **you can always add more**. In fact, there are infinitely many variables you could list to represent any given state. Of course, for simplicity we'll try to keep the variable count to a minimum, but it's essential to remember that a state might include additional variables beyond those we choose to focus on.

> No matter what you think the state variables are for a given problem, **you can always add more**.

In our case, it's convenient to think of the state as:

{%katex%}
\begin{bmatrix} 
\text{small}=0 \\ 
\text{big}=0
\end{bmatrix}
{%endkatex%}

<br>but more generally, you should think of the state as:

{%katex%}
\begin{bmatrix} 
\text{small}=0 \\ 
\text{big}=0 \\
\vdots
\end{bmatrix}
{%endkatex%}

<br>This generalization will come in handy later when we discuss how a property and an invariant can act as a condition.

## What's a sequence of states?

Knowing exactly what a **state** is helps us clearly understand what a **sequence of states** is—essentially, it's just a series of states.

For example, one solution to the *Die Hard water jug problem* is the following sequence:

{%katex%}
\begin{bmatrix} \text{small} = 0 \\ \text{big} = 0 \end{bmatrix} 
\xrightarrow{}
\begin{bmatrix} \text{small} = 0 \\ \text{big} = 5 \end{bmatrix} 
\xrightarrow{}
\begin{bmatrix} \text{small} = 3 \\ \text{big} = 2 \end{bmatrix} 
\xrightarrow{}
\begin{bmatrix} \text{small} = 0 \\ \text{big} = 2 \end{bmatrix} 
\xrightarrow{}
\begin{bmatrix} \text{small} = 2 \\ \text{big} = 0 \end{bmatrix} 
\xrightarrow{}
\begin{bmatrix} \text{small} = 2 \\ \text{big} = 5 \end{bmatrix} 
\xrightarrow{}
\begin{bmatrix} \text{small} = 3 \\ \text{big} = 4 \end{bmatrix}
{%endkatex%}

<br>Each specific *sequence of states* defines a **behavior**.

## What's an action?

In the *Die Hard water jug problem*, we observed that there are six unique actions you can perform to solve the challenge.

* **Filling a Jug**: Pouring water in until it's full.

   1. Fill the 5-gallon jug
   2. Fill the 3-gallon jug

* **Emptying a Jug**: Dumping all the water out.

   3. Empty the 5-gallon jug
   4. Empty the 3-gallon jug

* **Pouring Water from One Jug to Another**: Transfer water until the source is empty or the destination is full.

   5. Pour from 5-gallon into 3-gallon
   6. Pour from 3-gallon into 5-gallon

However, what exactly is an **action**?

It turns out the answer is simple: an **action** is the act of assigning values to state variables.

> An **action** is the act of assigning values to state variables.

For example, consider the *Fill the 5-gallon jug* action. In this case, the action assigns 5 to the variable {%katex%}big{%endkatex%} and carries over the current value of {%katex%}small{%endkatex%} to the next state as {%katex%}small'{%endkatex%}.

We can write this as:

{%katex%}
\begin{bmatrix} \text{small}' = \text{small} \\ \text{big}' = 5 \end{bmatrix}
{%endkatex%}

<br>Sometimes, you'll read or hear someone define an action as

{% html div class="classic-quote" %}
> *an operation that **transitions** the system from one state to another*
{% endhtml %}

This definition can be confusing because it might lead you to think that a **transition** always results in a different state. However, that's not always the case. For example, starting from the initial state {%katex%}(small=0, big=0){%endkatex%}, performing the *Fill the 5-gallon jug* action gives you the next state {%katex%}(small=0, big=5){%endkatex%}. But if you perform the *Fill the 5-gallon jug* action again, the system remains in the {%katex%}(small=0, big=5){%endkatex%} state—no change occurs! 

Even though the state doesn't change, a new state is still added to the sequence of states. In other words, the system transitions in the sense that each action results in a new state being recorded, even if that new state is identical to the previous one.

{%katex%}
\begin{bmatrix} \text{small} = 0 \\ \text{big} = 0 \end{bmatrix} 
\xrightarrow{\text{fill\_big}}
\begin{bmatrix} \text{small} = 0 \\ \text{big} = 5 \end{bmatrix} 
\xrightarrow{\text{fill\_big}}
\begin{bmatrix} \text{small} = 0 \\ \text{big} = 5 \end{bmatrix} 
\xrightarrow{\text{fill\_big}}
\text{...}
{%endkatex%}

<br>A subtle but crucial difference to catch and understand!

## State transition formula

The last thing we need to understand is that a program—just like any state machine—can be described using a mathematical formula. You might ask, "Why would I ever want to do that?" The answer is simple: as we've seen with the *Die Hard Water Jug Problem*, the state diagram can be extremely complex and hard to follow. Mathematics offers a much more elegant and concise way to express these transitions, as shown below:

{%katex%}
\Bigl[(\text{action} = \text{"fill\_small"}) \land (\text{small}' = 3 \land \text{big}' = \text{big})\Bigr] \lor \\
\Bigl[(\text{action} = \text{"fill\_big"}) \land (\text{small}' = \text{small} \land \text{big}' = 5)\Bigr] \lor \\
\Bigl[(\text{action} = \text{"empty\_small"}) \land (\text{small}' = 0 \land \text{big}' = \text{big})\Bigr] \lor \\
\Bigl[(\text{action} = \text{"empty\_big"}) \land (\text{small}' = \text{small} \land \text{big}' = 0)\Bigr] \lor \\
\Bigl[(\text{action} = \text{"pour\_big\_to\_small"}) \land (\text{small}' = \min(\text{small} + \text{big}, 3) \land \text{big}' = \max(0, \text{small} + \text{big} - 3))\Bigr] \lor \\
\Bigl[(\text{action} = \text{"pour\_small\_to\_big"}) \land (\text{small}' = \max(0, \text{small} + \text{big} - 5) \land \text{big}' = \min(\text{small} + \text{big}, 5))\Bigr]
{%endkatex%}

<br>Where we've added the {%katex%}action{%endkatex%} input variable to help select the action to be performed. While the formula might look intimidating at first, don't be worried—the {%katex%}\land{%endkatex%} represents a logical *`AND`* operation, and {%katex%}\lor{%endkatex%} represents a logical *`OR`* operation. Also, note that since this is a mathematical formula, {%katex%}={%endkatex%} is the equality operator, not an assignment.

Just because a formula representation might be more concise, why do we need it to define **condition**, **proposition**, **predicate**, **property**, and **invariant**? In short, without a precise mathematical representation of the system, these terms would remain abstract. By expressing the system as a collection of states, actions, and transitions in a formula, we can pinpoint exactly **where** and **how** each concept applies.


# Defining the terms precisely

Having laid the foundation with our *Die Hard water jug problem* example, we are now ready to define precisely the terms **condition**, **proposition**, **predicate**, **property**, and **invariant** in terms of how they apply to states.

## What's a **condition**?

A **condition** is a **boolean expression that serves as a guard for a state transition**.
It is the simple yes/no question (that's why it is *boolean*) that determines whether a particular action (act of assigning values to state variables) is applicable in the current state.

> A **condition** is a **boolean expression that serves as a guard for a state transition**.

For example, in the state transition rule for filling the small jug:

{%katex%}
(\text{action} = \text{"fill\_small"}) \land (\text{small}' = 3 \land \text{big}' = \text{big})
{%endkatex%}

<br> the condition is:

{%katex%}
\text{action} = \text{"fill\_small"}
{%endkatex%}

<br>This condition answers the question: **"Is the chosen action 'fill_small'?"** If it evaluates to **true**, the corresponding state transition occurs; if it evaluates to **false**, the transition does not take place.


## What's a proposition

A **proposition** is a statement that has a definite truth value—either **true** or **false** (boolean)—in a given state.
A proposition makes a concrete assertion about the state of the system.

> A **proposition** is a statement that has a definite truth value—either **true** or **false** (boolean)—in a given state. It makes a concrete assertion about the state of the system.

For example, in the *Die Hard water jug problem*, the statement:

{%katex%}
big = 4
{%endkatex%}

<br>is a **proposition**. It asserts that "the big jug contains exactly 4 gallons" and is either true or false in any particular state.

### But wait, what about {%katex%}action = \text{"fill\_small"}{%endkatex%}?

Both {%katex%}big = 4{%endkatex%} and {%katex%}action = \text{"fill\_small"}{%endkatex%} depend on state variables, but the key difference lies in how they are used and interpreted in context.

- **{%katex%}big = 4{%endkatex%}** is typically treated as a **proposition** because it asserts a specific fact about the state (namely, that the big jug contains exactly 4 gallons). When evaluated in any given state, this statement is either true or false.

- **{%katex%}action = \text{"fill\_small"}{%endkatex%}** is used as a **condition** in the transition system. Although it also depends on the variable **action**, it functions as a guard that determines whether a particular state transition is triggered. It is a Boolean expression that tells us if the specified action is being applied.

In summary, while both depend on state variables, {%katex%}big = 4{%endkatex%} is considered a proposition (a fact about the state), whereas {%katex%}action = \text{"fill\_small"}{%endkatex%} serves as a condition (a guard for a transition) in our system.

## What's a predicate?

A **predicate** is a logical formula that includes one or more **free variables** and evaluates to **true** or **false** once those variables are assigned specific values. It can be seen as a function from a domain (such as the states of a system) to Boolean values.

Consider the **fill_big** transition:

{%katex%}
T\big((\text{small}, \text{big}), (\text{small}', \text{big}'), \text{action}\big) \iff \big(\text{action} = \text{"fill\_big"}\big) \land \big(\text{small}' = \text{small} \land \text{big}' = 5\big)
{%endkatex%}

<br>This is a predicate because it has free variables:

- {%katex%}\text{small}{%endkatex%} and {%katex%}\text{big}{%endkatex%}: These represent the values in the current state.
- {%katex%}\text{small}'{%endkatex%} and {%katex%}\text{big}'{%endkatex%}: These represent the values in the next state.
- {%katex%}\text{action}{%endkatex%}: This is also a free variable. Although the predicate includes the clause
  {%katex%}\text{action} = \text{"fill\_big"}{%endkatex%} which restricts the value of {%katex%}\text{action}{%endkatex%} to "fill_big" for this transition, {%katex%}\text{action}{%endkatex%} remains a free variable in the formula—it receives its specific value when the predicate is evaluated in a particular context.

In contrast, a **proposition** is a declarative statement that is unambiguously either **true** or **false** in a given context—it contains no free variables. Once all variables are instantiated, a predicate becomes a proposition.

**Comparison:**

- **Predicate:**
  - Contains free variables.
  - Its truth value depends on the assignment of those variables.
  - Example: {%katex%} (\text{action} = \text{"fill\_small"}) {%endkatex%} is a predicate because its truth depends on the value of **action**.

- **Proposition:**
  - Contains no free variables.
  - Has a fixed truth value in any specific state.
  - Example: If in a given state {%katex%} \text{big} = 4 {%endkatex%} holds, then the statement "big = 4" is a proposition that evaluates to **true**.

In short, a predicate becomes a proposition once all its variables are assigned, turning it into a definite statement with a truth value.

### So, is {%katex%}\text{action} = \text{"fill\_big"}{%endkatex%} a predicate or proposition?

The expression {%katex%}\text{action} = \text{"fill\_big"}{%endkatex%} is a Boolean expression that depends on the free variable {%katex%}\text{action}{%endkatex%}. 

- **As a predicate:** When {%katex%}\text{action}{%endkatex%} is not given a specific value, the expression is a predicate because it can be seen as a function that takes {%katex%}\text{action}{%endkatex%} as input and returns a Boolean value.
- **As a proposition:** Once {%katex%}\text{action}{%endkatex%} is assigned a specific value, the expression becomes a proposition—it then has a definite truth value (either true or false).

Thus, in its general form with {%katex%}\text{action}{%endkatex%} free, {%katex%}\text{action} = \text{"fill\_big"}{%endkatex%} is a predicate. When the variable is instantiated with a specific value, it becomes a proposition.

### But, {%katex%}\text{action} = \text{"fill\_big"}{%endkatex%} is also a condition?

That's right. A **condition** is expressed as a predicate—a Boolean expression with free variables that evaluates to true or false depending on those variable assignments. Thus, in our system, a **condition**—such as {%katex%}\text{action} = \text{"fill\_big"}{%endkatex%}—is fundamentally a predicate. When all free variables are instantiated, it becomes a proposition.

## What's a property?

A **property** is a statement that is either true or false in a set of states or the behavior (sequence of states) of the system as it evolves over time. It is typically a predicate that is meant to hold over multiple states or even throughout an entire execution (for example, along every possible execution path). For instance, consider the property:

{%katex%}
P(small, big) \equiv \big(0 \leq \text{small} \leq 3\big) \land \big(0 \leq \text{big} \leq 5\big)
{%endkatex%}

<br>This property asserts that every state {%katex%} s = (\text{small}, \text{big}) {%endkatex%} of the system must satisfy the jug capacities. It is not limited to a single state but is expected to hold across all (or a significant collection of) states of the system.

### How does it compare to proposition?

A **proposition**, on the other hand, is a statement that makes an assertion about a single state—it has a definite truth value (true or false) in that state. Therefore,

- A **proposition** is a statement about one specific state.
- A **property** is a *condition* or rule that applies to many states (or an entire execution trace) of the system.


## What's invariant?

An **invariant** is a *property* that must hold in **every reachable state of a system throughout its execution**. It is a *condition* that remains unchanged, no matter which transitions occur.

In our water jug system, an example we used for a property is also an invariant:

{%katex%}
0 \leq \text{small} \leq 3 \quad \land \quad 0 \leq \text{big} \leq 5
{%endkatex%}

<br>This invariant guarantees that, regardless of the sequence of actions (filling, emptying, or pouring), the amount of water in the small jug will always be between 0 and 3 gallons, and the amount of water in the big jug will always be between 0 and 5 gallons.

Invariants are critical for ensuring that the system never reaches an invalid state, thus providing a global, unchanging constraint on the system's behavior.

### Covering unreachable states

Another invariant for our system is the statement that the states (1,1), (2,1), (1,2), (2,2), (1,3), (2,3), (1,4), (2,4) are not reachable.

{%katex%}
\big((\text{small} \neq 0 \land \text{small} \neq 3) \implies (\text{big} = 0 \lor \text{big} = 5)\big)
{%endkatex%}

<br>This invariant ensures that whenever the small jug is partially filled (i.e., it has 1 or 2 gallons), the big jug must be either completely empty (0 gallons) or completely full (5 gallons). 

It "covers" the unreachable states by ruling them out:

- If {%katex%}\text{small} = 1{%endkatex%} or {%katex%}\text{small} = 2{%endkatex%}, then the invariant requires {%katex%}\text{big} = 0{%endkatex%} or {%katex%}\text{big} = 5{%endkatex%}.
- Any state where {%katex%}\text{small} \in \{1,2\}{%endkatex%} and {%katex%}\text{big} \notin \{0,5\}{%endkatex%} (for example, (1,1), (2,1), (1,2), (2,2), (1,3), (2,3), (1,4), (2,4)) would violate the invariant.

Because an invariant must hold for every reachable state, we'll enforce that such states cannot be reached.

## How can a property and invariant be a condition?

Wait a second—why do we say that a property or invariant can act as a condition? We defined a **condition** as a Boolean expression that serves as a guard for a state transition. So, where is the state transition that a property serves as a guard for?

A correct way to think about it is to view a property as a mechanism that sets other state variables.
Remember that [you can always add more variables](#you-can-always-add-more-variables)! For example, consider the invariant:

{%katex%}
0 \le \text{small} \le 3 \land 0 \le \text{big} \le 5
{%endkatex%}

<br>You can imagine this invariant as "setting" an additional state variable, say {%katex%}is\_state\_valid{%endkatex%}. When a state transition occurs, the invariant checks the new state and essentially assigns:
- {%katex%}is\_state\_valid = true{%endkatex%} if the invariant is satisfied, or 
- {%katex%}is\_state\_valid = false{%endkatex%} if it is not.

In this sense, the property (or invariant) acts as a global condition on the system. Every time a state transition is attempted, the system "asks" whether the resulting state meets the invariant—i.e., whether {%katex%}is\_state\_valid{%endkatex%} is true. If not, that transition should not occur.

Thus, while a typical condition might directly check an input (like {%katex%}\text{action} = \text{"fill\_big"}{%endkatex%}), a property or invariant imposes a condition on the overall state space by effectively setting an extra variable. This perspective bridges the gap between guarding individual transitions and ensuring the system as a whole behaves correctly.

## A Bonus: What's an assertion?

Lastly, as a bonus, let's define what an assertion is.

An **assertion** is a runtime check that verifies a specific condition—often a property or invariant—holds at a particular point in your program. Think of it as putting our theoretical rules into practice.

> An assertion is a runtime check that verifies a specific condition.

Properties and invariants are global constraints on your system's states. For instance, consider the invariant for our water jug problem:

{%katex%}
0 \le \text{small} \le 3 \land 0 \le \text{big} \le 5
{%endkatex%}

<br>This invariant is a rule that every valid state must satisfy. An assertion enforces this rule during execution. You might write an assertion like:

{%katex%}
\text{assert } \big(0 \le \text{small} \le 3 \land 0 \le \text{big} \le 5\big)
{%endkatex%}

<br>This assertion checks that the current state adheres to the invariant. If it doesn’t, the assertion fails, alerting you that something unexpected has occurred.

In short, while properties and invariants define what the system should always satisfy, assertions actively check these conditions at runtime—helping catch errors early.

## Comparing the terms

Now, let's compare all the terms that we've defined:

{% html div class="styled-table compact" %}

| Term         | Definition                                                                                                                                                                                                                  | Example in the Water Jug System                                                                                                                                                   | Role/Usage                                                                                                                                                            |
|--------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **Condition**    | A Boolean expression (i.e. a predicate with free variables) that serves as a guard for a state transition. It determines whether an action is allowed in a given state.                                                                                                   | {%katex%}\text{action} = \text{"fill\_small"}{%endkatex%}                                                                                                                        | Determines whether a specific transition (e.g., filling the small jug) should occur.                                                                                 |
| **Proposition**  | A declarative statement about a single state that is either true or false. It has no free variables once the state is fixed.                                                                                                                                     | {%katex%}\text{big} = 4{%endkatex%}                                                                                                                                                | Asserts a fact about one state (e.g., in a given state, the big jug contains exactly 4 gallons).                                                                     |
| **Predicate**    | A logical formula that may contain free variables and evaluates to true or false once the variables are instantiated. It becomes a proposition when all its variables are assigned.                                                                              | {%katex%}P(\text{big}) = (\text{big} = 4){%endkatex%}                                                                                                                            | Used to define conditions or properties that depend on state variables.                                                                                             |
| **Property**     | A predicate that expresses a constraint or rule expected to hold over a set of states or along an execution path. It is not confined to a single state but applies to many states in the system.                                                                 | {%katex%}0 \le \text{small} \le 3 \land 0 \le \text{big} \le 5{%endkatex%}                                                                                                        | Describes global constraints (e.g., jug capacities) that guide the system’s behavior over many states.                                                               |
| **Invariant**    | A property that must hold in every reachable state of the system throughout its execution. It is a global, unchanging constraint that prevents the system from entering an invalid state.                                                                        | {%katex%}\big(\text{if } \text{small} \in \{1,2\} \text{ then } \text{big} \in \{0,5\}\big){%endkatex%}                                                                          | Ensures the system never enters an invalid state (e.g., excludes states like (1,1) or (2,4) that no sequence of actions can reach).                                  |
| **Assertion**    | A runtime check that verifies a particular condition (often a property or invariant) holds at a specific point in the execution. If the condition is false, the assertion fails.                                                                                | {%katex%}\text{assert } (0 \le \text{small} \le 3 \land 0 \le \text{big} \le 5){%endkatex%}                                                                                      | Enforces that the system adheres to the stated condition at runtime, helping detect errors early if the condition (property or invariant) is violated.              | 

{% endhtml %}

## Conclusion

The *Die Hard water jug problem* isn’t just a cool puzzle—it offers a fun, hands-on way to understand essential testing concepts. By defining **what a state is**, **what a sequence of states is**, **what an action is**, and **how a system can be represented as a formula**, we laid the groundwork for precisely describing conditions, propositions, predicates, properties, and invariants. Along the way, we also introduced **assertions** as a runtime mechanism to verify that properties and invariants hold.

Grounding all of these terms in states and state transitions not only clarifies what they mean, but also shows how they ensure your system behaves correctly—from the moment an action is taken to the way its entire behavior unfolds over time. This understanding is critical for effective software testing; without a firm grasp of these concepts, testers risk missing key insights into how the systems they work with truly operate.

Until the next time – happy testing!




