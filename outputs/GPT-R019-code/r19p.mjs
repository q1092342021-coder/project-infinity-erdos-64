// Independent checks for the 12-vertex graph in r19p.md. Run using Node.js.
import assert from 'node:assert/strict'
const vertices = Array.from({length:12}, (_, i) => i)
const T = [8, 10, 9, 11] // a b c d
const G = vertices.map(() => new Set())
for (let v=0; v<8; v++) {
  G[v].add((v+1)%8)
  G[v].add((v+7)%8)
  G[v].add(8+v%4)
}
for (let i=0; i<4; i++) {
  G[8+i].add(i)
  G[8+i].add(i+4)
}
// Independently form the edge list from the cyclic distance and terminal indices.
const edges = []
const color = v => (v%2) ^ Number(v>=8)
for (const u of vertices) {
  assert.equal(G[u].size, T.includes(u) ? 2 : 3)
  assert(!G[u].has(u))
  for (const v of vertices) if (v>u) {
    const edge = v<8 ? [1,7].includes(v-u) : u<8 && u%4===v-8
    assert.equal(G[u].has(v), edge)
    assert.equal(G[v].has(u), edge)
    if (edge) {
      assert.notEqual(color(u), color(v))
      edges.push([u,v])
    }
  }
}
function* simplePaths(source, target, banned=[]) {
  const path = [source]
  const seen = new Set([...banned,source])
  function* walk(u) {
    if (u===target) { yield path.slice(); return }
    for (const v of G[u]) if (!seen.has(v)) {
      path.push(v)
      seen.add(v)
      yield* walk(v)
      seen.delete(v)
      path.pop()
    }
  }
  yield* walk(source)
}
const cycles = []
for (const [u,v] of edges) for (const p of simplePaths(u,v)) {
  // The closing edge goes from the smallest cycle vertex to its larger cycle neighbor.
  if (p.length>=3 && Math.min(...p)===u && v>p[1]) cycles.push(p)
}
const byLength = objects => {
  const result = {}
  for (const x of objects) result[x.length] = (result[x.length]??0)+1
  return result
}
const cycleCounts = byLength(cycles)
assert(!cycleCounts[4] && cycleCounts[8]>0)
const minima = Array(13).fill(Infinity)
for (let m=0; m<4096; m++) {
  const U = vertices.filter(x => m & (1<<x))
  const degreeSum = U.reduce((d,v) => d+Math.max(0,3-[...G[v]].filter(w=>U.includes(w)).length),0)
  const edgeCount = edges.filter(([x,y])=>(m&(1<<x)) && (m&(1<<y))).length
  assert.equal(degreeSum, 3*U.length-2*edgeCount)
  minima[U.length] = Math.min(minima[U.length],degreeSum)
  if (U.length>=2) assert(degreeSum>=4)
  if (U.length>=3 && U.length<12) assert(degreeSum>=5)
}
assert.deepEqual(minima.slice(2),[4,5,6,7,6,7,6,7,6,5,4])
const routes = {}
for (const x of T) for (const y of T) if (x<y) {
  const paths = [...simplePaths(x,y,T.filter(t=>t!==x && t!==y))]
  routes[[x,y]] = byLength(paths.map(p=>p.slice(1)))
}
assert.deepEqual(routes[[8,10]], {4:4,8:4})
assert.deepEqual(routes[[9,11]], {4:4,8:4})
const [a,b,c,d] = T
const pairingCounts = {}
for (const [name,s,t,r,w] of [['ab|cd',a,b,c,d],['ac|bd',a,c,b,d],['ad|bc',a,d,b,c]]) {
  const counts = {}
  for (const p of simplePaths(s,t,[r,w])) for (const q of simplePaths(r,w,p)) {
    assert(!p.some(v=>q.includes(v)))
    const key = [p.length-1,q.length-1].join(',')
    counts[key] = (counts[key]??0)+1
  }
  assert.deepEqual(counts, name==='ab|cd' ? {'4,4':8} :
    {'3,3':4,'3,5':2,'5,3':2,'3,7':2,'7,3':2})
  pairingCounts[name]=counts
}
console.log(JSON.stringify({vertices:12,edges:edges.length,subsets:4096,minima,cycleCounts,routes,pairingCounts},null,2))
