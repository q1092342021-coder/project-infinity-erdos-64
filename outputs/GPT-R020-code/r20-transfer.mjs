// Direct exhaustive check of GPT-R020's two path identities. Run with Node.js.
// Graphs are labelled. Bit (b*w + a) means the edge from black b to white a.
import assert from 'node:assert/strict';

function arrangements(size, length) {
  const out = [];
  function visit(list, used) {
    if (list.length === length) { out.push(list); return; }
    for (let x = 0; x < size; x++)
      if (!(used & (1 << x))) visit([...list, x], used | (1 << x));
  }
  visit([], 0);
  return out;
}

function check(k, w) {
  assert(k >= 2 && k <= w && k * w <= 20);
  const edge = (b, a) => 1 << (b*w + a);
  const graphCount = 1 << (k*w), full = graphCount - 1;
  const orders = arrangements(k, k);

  // The cyclic order starts at black 0. Reversing the order exchanges the
  // first and last whites, so the strict inequality removes exactly one copy.
  const cycles = new Map();
  for (const B of orders) if (B[0] === 0)
    for (const W of arrangements(w, k)) if (W[0] < W[k-1]) {
      let mask = 0, whites = 0;
      for (let i = 0; i < k; i++) {
        mask |= edge(B[i], W[i]) | edge(B[(i+1)%k], W[i]);
        whites |= 1 << W[i];
      }
      assert(!cycles.has(mask));
      cycles.set(mask, whites);
    }
  // 0 = no cycle, -1 = at least two, positive = the unique cycle's edge mask.
  const unique = new Int32Array(graphCount);
  for (const C of cycles.keys()) {
    const rest = full ^ C;
    for (let extra = rest; ; extra = (extra - 1) & rest) {
      const G = C | extra;
      unique[G] = unique[G] === 0 ? C : -1;
      if (extra === 0) break;
    }
  }

  // Keep both path directions for the fixed-first-edge formula. In the
  // two-even-black case select exactly one direction by start < end.
  const paths = [];
  for (const B of orders) for (const W of arrangements(w, k-1)) {
    let mask = 0, whites = 0;
    for (let i = 0; i < k-1; i++) {
      mask |= edge(B[i], W[i]) | edge(B[i+1], W[i]);
      whites |= 1 << W[i];
    }
    paths.push({mask, whites, start:B[0], end:B[k-1], first:edge(B[0], W[0])});
  }

  const stats = {
    black:k, white:w, labelledGraphs:graphCount, uniqueCycle:0, eligible:0,
    eligibleWithPositiveDegreeOmittedWhite:0, byEvenBlackCount:Array(k+1).fill(0),
    section4:{graphs:0, paths:0, edgeTests:0, failures:0},
    section5:{graphs:0, paths:0, edgeTests:0, failures:0},
    graphsFailingSection5IfOmissionFilterDropped:0,
  };
  const dB = new Int32Array(k), dW = new Int32Array(w);
  for (let G = 0; G < graphCount; G++) {
    const C = unique[G];
    if (C <= 0) continue;
    stats.uniqueCycle++;
    dB.fill(0); dW.fill(0);
    let edgeCount = 0;
    for (let b = 0; b < k; b++) for (let a = 0; a < w; a++)
      if (G & edge(b,a)) { dB[b]++; dW[a]++; edgeCount++; }
    let oddW = 0, positiveW = 0, evenB = 0;
    for (let a = 0; a < w; a++) {
      if (dW[a] & 1) oddW |= 1 << a;
      if (dW[a]) positiveW |= 1 << a;
    }
    if (oddW & ~cycles.get(C)) continue;
    if (positiveW & ~cycles.get(C)) stats.eligibleWithPositiveDegreeOmittedWhite++;
    for (const d of dB) if (!(d & 1)) evenB++;
    stats.eligible++;
    stats.byEvenBlackCount[evenB]++;

    // XOR keeps all edge parities simultaneously. All weights use the
    // original graph G. No synthetic vertices or rotation formula are used.
    let allEdges = 0, firstEdges = 0, rawFirstEdges = 0, total = 0;
    for (const p of paths) {
      if ((G & p.mask) !== p.mask || (dB[p.end] & 1)) continue;
      rawFirstEdges ^= p.first;
      if (oddW & ~p.whites) continue;
      firstEdges ^= p.first;
      stats.section5.paths++;
      if (evenB === 2 && !(dB[p.start] & 1) && p.start < p.end) {
        total++;
        allEdges ^= p.mask;
      }
    }
    if (evenB === 2) {
      stats.section4.graphs++;
      stats.section4.paths += total;
      stats.section4.edgeTests += edgeCount;
      if ((total & 1) || allEdges !== C) {
        stats.section4.failures++;
        throw Error(JSON.stringify({section:4,k,w,G,C,total,allEdges}));
      }
    }
    stats.section5.graphs++;
    stats.section5.edgeTests += edgeCount;
    if (firstEdges !== C) {
      stats.section5.failures++;
      throw Error(JSON.stringify({section:5,k,w,G,C,firstEdges}));
    }
    if (rawFirstEdges !== C) stats.graphsFailingSection5IfOmissionFilterDropped++;
  }
  assert(stats.section4.graphs > 0 && stats.section5.graphs > stats.section4.graphs);
  assert(stats.graphsFailingSection5IfOmissionFilterDropped > 0);
  if (w > k) assert(stats.eligibleWithPositiveDegreeOmittedWhite > 0);
  return stats;
}

console.log(JSON.stringify([check(4,4), check(4,5)], null, 2));
