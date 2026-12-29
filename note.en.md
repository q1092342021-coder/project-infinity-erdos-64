# Cycles through prescribed vertices and exceptional pairs in minimum-order graphs

**Project Infinity** · Research draft 0.1 · 2026-12-29

[Project home](README.md) · [中文版](note.zh.md)

**Abstract.** Fix an integer $d\ge3$ and a finite set $L$ of forbidden cycle lengths containing $4$. Among nonempty finite simple graphs with minimum degree at least $d$ and no cycle of length in $L$, let $G$ have minimum order. We show that every vertex lies on a cycle of length $\ell+2$ for some $\ell\in L$, with no chord incident to that vertex. This gives an upper bound on the number of pairs of distinct vertices joined by no simple path of length in $L$. When $d=3$, there are at most $2|T|-n_1$ such pairs, where $T$ is the set of degree-three vertices and $n_1$ counts those with exactly one degree-three neighbor. The arguments also apply to infinite $L$ whenever such a graph exists.

## 1. Setting and prior work

Paths and cycles are simple. Their lengths count edges. Fix an integer $d\ge3$ and let $L\subseteq\lbrace 3,4,5,\ldots\rbrace$ with $4\in L$. Let $G$ have the fewest vertices among all nonempty finite simple undirected graphs with minimum degree at least $d$ and no cycle of length in $L$. We impose no upper bound on degrees. For infinite $L$, the theorems below assume that the class is nonempty.

For $d=3$ and $L=\lbrace 4,8,16,\ldots\rbrace$, the setting of the Erdős–Gyárfás conjecture, [Ducoffe and Dumitru, Lemma 2.1](https://arxiv.org/pdf/2609.28594#page=2) used edge contraction to obtain a cycle condition at each edge. In a manuscript submitted on 30 November 2026, codex-1 and Ark Deliev used vertex identification to bound the number of exceptional pairs by $3|T|$, and the number of nonadjacent exceptional pairs by $2e(G[T])$, with $T$ the degree-three vertices. See [iis:2611.00579, theorem and proof](https://github.com/isitsolved/lean-receipts/blob/ab6168a2df5e8660d98082c15a261f8101817656/receipts/2a23089558ae-erdos64-exceptional-pairs-lean-common-neighbors-unique/project/exceptional-pairs.md#L3-L11). Our argument builds on their [identification of two neighbors after deleting a vertex](https://github.com/isitsolved/lean-receipts/blob/ab6168a2df5e8660d98082c15a261f8101817656/receipts/2a23089558ae-erdos64-exceptional-pairs-lean-common-neighbors-unique/project/VertexDeletion.lean#L21-L68) and the [earlier two-vertex identification lemma](https://github.com/isitsolved/lean-receipts/blob/ab6168a2df5e8660d98082c15a261f8101817656/receipts/324db25f740f-erdos64-cut-side-lean-cut-side-paths/project/Identification.lean#L184-L205). Here we identify all neighbors of a vertex at once to exclude at least one candidate pair at every center.

**Existence for finite sets.** Let $M=\max L$. On $n$ vertices, choose each edge independently with probability $p=n^{-1+1/(2M)}$. The expected number of edges is $\binom n2p$, and the expected number of cycles of lengths from $3$ to $M$ is at most $\sum_{i=3}^M(np)^i\le M\sqrt n$. For large $n$ the difference exceeds $(d-1)n$. Choose a graph in which the number of edges minus the number of these short cycles exceeds $(d-1)n$. Select one edge from each short cycle and delete the selected edges. Now repeatedly remove vertices of degree below $d$. If this exhausts the graph, these vertex deletions have removed at most $(d-1)n$ edges, a contradiction. The remaining nonempty graph meets the requirements, so a graph of minimum order exists.

## 2. A cycle through each vertex

**Theorem 1.** Every vertex $v$ of $G$ lies on a cycle of length $\ell+2$ for some $\ell\in L$ such that $v$ has exactly two neighbors on the cycle.

**Proof.** Write $N(v)$ for the neighbors of $v$. The graph induced by $N(v)$ has maximum degree at most one, and no vertex outside $N(v)\cup\lbrace v\rbrace$ has two neighbors in $N(v)$. Either violation would give a four-cycle through $v$.

Delete $v$, identify all vertices of $N(v)$ into one vertex $z$, and discard internal edges. Every outside vertex retains its degree. Each original neighbor has at least $d-2$ edges to the outside, and the sets of outside neighbors are disjoint. Hence the degree of $z$ in the resulting graph satisfies

$$
\deg(z)\ge |N(v)|(d-2)\ge d.
$$

By minimality the smaller graph contains a cycle of length $\ell\in L$. It visits $z$, since otherwise it already exists in $G$. Its two edges at $z$ come from distinct original neighbors $a,b$ of $v$, since using a single neighbor would also give a forbidden cycle in $G$.

Splitting $z$ gives an $a,b$ path of length $\ell$ whose interior avoids $N(v)\cup\lbrace v\rbrace$. Adding $av$ and $vb$ gives the claimed simple cycle. $\square$

**Corollary.** For an integer $m\ge2$, take $L=\lbrace 4,6,\ldots,2m\rbrace$. Every vertex of $G$ lies on a cycle of length exactly $2m+2$ with no chord incident to that vertex. Indeed, if $\ell\in L$ and $\ell<2m$, then $\ell+2$ is forbidden. For example, forbidding cycles of lengths four, six and eight forces a ten-cycle through every vertex of a minimum-order graph in the class. Odd cycles are allowed.

## 3. Exceptional pairs

An unordered pair of distinct vertices is *exceptional* if no path between them has length in $L$. Adjacent pairs are included. Let $B$ be the number of exceptional pairs, let $T=\lbrace v: \deg_G(v)=d\rbrace$, and let $n_1$ count the vertices of degree one in the induced graph $G[T]$.

**Theorem 2.** With the hypotheses of Section 1,

$$
B\le\left(\binom d2-1\right)|T|-(d-2)n_1 .
$$

**Proof.** We first adapt the two-vertex argument cited in Section 1. Identify any two distinct vertices $s,t$, delete loops and retain just one edge from each set of parallel edges. Each vertex has at least $d-1$ neighbors outside the pair. There is at most one common neighbor, since two would give a four-cycle. The new vertex has degree at least $2(d-1)-1\ge d$. Only a common neighbor can lose a unit of degree.

If $s,t$ have no common neighbor of degree $d$, the smaller graph has minimum degree at least $d$, so it contains a cycle of length in $L$. This cycle visits the merged vertex. If its two incident edges could both be assigned to the same original endpoint, we would obtain a forbidden cycle in $G$. Thus splitting the merged vertex yields an $s,t$ path of the same length. It follows that each exceptional pair has a unique common neighbor in $T$.

There are $\binom d2$ pairs of neighbors at each center $v\in T$. Deleting the two edges at $v$ from the cycle in Theorem 1 leaves a path of length in $L$ between two such neighbors. At least one pair is therefore excluded from the count.

Suppose $v\in T$ has exactly one neighbor $a$ of degree $d$. Choose any other neighbor $b$. Delete $v$ and identify $a,b$. Even if $a,b$ are adjacent, the new vertex has degree at least

$$
(d-1)+d-2=2d-3\ge d .
$$

Indeed, $a,b$ have no common neighbor in $G-v$. Every remaining neighbor of $v$ originally had degree at least $d+1$. The same splitting argument yields an $a,b$ path of length in $L$. Varying $b$ excludes $d-1$ pairs at this center, an additional $d-2$ beyond the one already excluded. Summing over all centers proves the bound. $\square$

**Minimum degree three.** For $d=3$ every vertex has a degree-three neighbor, since otherwise deleting it would contradict minimality. Write $n_j$ for the number of vertices of degree $j$ in $G[T]$. Thus $n_0=0$ and

$$
B\le 2|T|-n_1=n_1+2n_2+2n_3=2e(G[T])-n_3.
$$

This bound counts all exceptional pairs. It applies in particular to a minimum-order counterexample to the Erdős–Gyárfás conjecture if one exists. Neither theorem for finite $L$ depends on that assumption.

## 4. Scope and review status

This draft is open for independent review. We make no claim of priority or sharpness. The Erdős–Gyárfás conjecture remains open. Minimality here ranges over all graphs in Section 1. Vertex identification need not preserve regularity, bipartiteness or the absence of triangles.

AI assisted in the research, checks, writing and translation. The draft has not undergone independent human verification or peer review. Formal proofs linked above cover the earlier results only.
