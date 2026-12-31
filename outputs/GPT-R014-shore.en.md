# Detecting a 4-, 8- or 16-cycle when one side of a bipartite graph has at most 37 vertices

Project Infinity · GPT-R014 · 29 December 2026 · Computational draft for review

**Claim supported by exhaustive search.** Let $G=(P,B;E)$ be a nonempty finite simple bipartite graph of minimum degree at least three. If $|P|\le 37$, then $G$ contains a simple cycle of length 4, 8 or 16. There is no restriction on $|B|$ or the maximum degree. In particular, the Erdős–Gyárfás conjecture holds for bipartite graphs of order at most 75, subject to the computational verification below.

[Ducoffe and Dumitru, Theorem 5.1(2)](https://arxiv.org/pdf/2609.28594#page=7) report a verification through order 66 for the unrestricted bipartite class. We do not claim priority. Bounds for cubic bipartite graphs concern a smaller class. No general resolution is claimed.

## Reduction to a finite search

Call the vertices of $P$ points and those of $B$ blocks. Assume the proposed counterexample avoids the three cycle lengths, and fix a cap $M$ on the number of points. We show how to follow a branch of the search using only incidences in this graph.

Start at any point, numbered 0. Number new points in discovery order, and number blocks independently. Process points in order. At a point $p$ of current degree less than three, do the following until its degree reaches three.

1. Take any still missing incidences with already discovered blocks of the proposed graph in increasing block order. Stop at degree three even if some incidences remain unused.
2. If more incidences are needed, choose a new block through $p$. Among the candidate blocks choose the one with the smallest already numbered partner of $p$, breaking ties arbitrarily. If none contains a numbered partner, choose any candidate. Within that block take the two lowest numbered partners $a<c$, assigning consecutive fresh numbers as necessary. Add exactly these three incidences for now. Each block has at least two partners available. The ordering constraint compares $a$ with $c$, and does not constrain $p$ relative to them.
3. Any omitted partner has a label greater than $c$ or will receive one later. Thus an old block never needs to be extended at a point numbered at most $c$. A point that has finished its turn may still be chosen as a partner in a new block. Degrees in both parts can exceed three.

Blocks through $p$ are disjoint outside $p$, since a common partner would give a 4-cycle. Consequently discovering partners in one such block cannot label any partners of the other candidates. In step 2, successive first partners $a$ strictly increase while processing $p$. These observations justify the two ordering tests on old and new blocks.

The partial graph is always a subgraph of the proposed graph. Every point processed has degree at least three afterwards, and each block has degree at least three at creation. At most $M$ points are discovered. Each processed point creates at most three blocks, so $3M$ block slots suffice even when the source graph has many more blocks. When the discovered points have all been processed, the subgraph is itself a valid nonempty witness. It need not span the source graph. No connectedness assumption is required.

## Symmetry and the cycle tests

We retain just the first eligible member of a pair of unprocessed points of degree one in the same block. They were introduced together with consecutive numbers and have not since appeared in any other incidence. Their roles in the proposed graph can be exchanged. A past first-partner or last-partner bound in a different block could distinguish them only if one had appeared in that other block, contradicting degree one. Their own common block already contains them. If the first partner and the proposed second partner are such a pair, the existing two-edge path already rules out that choice.

An old block may receive a new incidence from $p$ exactly when no simple path from $p$ to that block has length 1, 3, 7 or 15. Length 1 prevents a repeated incidence. A new block on three distinct points may be added exactly when no pair of them is joined by a simple path of length 2, 6 or 14. Any newly created simple cycle uses that block once and uses just two of its three incidences. Conversely either failing test gives a repeated edge or an actual forbidden simple cycle.

The first implementation visits simple paths in the incidence graph. The second and the Java implementation visit alternating sequences of points and blocks, keeping track of both kinds of visited vertices. After $j$ point-to-point steps the current point is at distance $2j$ along the path. Any incident unused block extends the simple path to length $2j+1$. The Java code uses a bit mask for points and a separate array for blocks. The programs share the search argument. Agreement does not exclude a common error in it.

## Replication

Run in the unpacked directory with Node.js and JDK 21. The first command checks a positive control and two smaller negative tests. The next three perform the main search separately.

~~~sh
node GPT-R014-control.mjs
node GPT-R014-shore.mjs 37 16
node GPT-R014-levi.mjs 37 16
java InfinityShore.java 37 16
~~~

All three full searches terminated with no witness after 19,196,785 recursive calls each. These counts include partial states. The two JavaScript implementations counted 15,495,911 candidate first partners each. At $M=33$ the ordinary search took 2,090,234 calls. Disabling only the old-block last-partner bound took 8,234,300 calls with the same negative outcome.

When only 4- and 8-cycles are excluded, the search has no witness at $M=18$ and finds one with 19 points and 19 blocks at $M=19$. A separate simple-cycle traversal checks this graph and counts 1,995 cycles of length 16. This control gives no counterexample to the original conjecture.

The full search and its coverage argument have not been independently certified or formally verified. This draft was developed with AI assistance. [Chinese version](GPT-R014-shore.md).
