// Finite certificates for the entire cyclic family. No external packages are needed.
import assert from 'node:assert/strict'
const M = [9,26,7,28,13,34,19,2,17,0,31,16,29,4,35,24,11,8,23,6,33,30,27,18,15,36,1,22,3,12,21,10,37,20,5,14,25,32]
const base = M.map((j,i)=>[(i+37)%38,(i+1)%38,j])
const shifts = [[2,7],[3,4],[28,29],[27,22],[15,16],[22,23]]
const P = [2,3,28,27,26,25,36,35,34,33,32]
const T = [1,37,2,32]
const core = new Set([...P,1,0,37])
const cycles = [[0,1,2,7,8,9],[11,12,13,14,15,16],[18,19,20,21,22,23]]
const shift = (u,v)=>Number(shifts.some(([x,y])=>x===u&&y===v))-Number(shifts.some(([x,y])=>x===v&&y===u))
const exists = (u,v)=>base[u].includes(v)
for (let i=0;i<38;i++) {
  assert.equal(M[M[i]],i)
  assert.equal(new Set(base[i]).size,3)
  for (const j of base[i]) assert((i+j)%2===1 && exists(j,i))
}
for (const [u,v] of shifts) assert(exists(u,v) && shift(u,v)===1)
for (const u of T) assert.equal(base[u].filter(v=>T.includes(v)).length,1)
assert(exists(1,2) && exists(37,32))
const countCycles = {}
function cycle(path) {
  for (const y of base[path.at(-1)]) {
    if (y===path[0] && path.length>=3 && path[1]<path.at(-1)) {
      countCycles[path.length]=(countCycles[path.length]??0)+1
    } else if (path.length<8 && y>path[0] && !path.includes(y)) cycle([...path,y])
  }
}
for (let i=0;i<38;i++) cycle([i])
assert(!countCycles[4] && !countCycles[8])
assert.equal(new Set(cycles.flat()).size,18)
for (const C of cycles) {
  let sum=0
  for (let i=0;i<6;i++) {
    const u=C[i],v=C[(i+1)%6]
    assert(exists(u,v))
    sum+=shift(u,v)
  }
  assert.equal(sum,1)
}
// Each possible small cut is represented by a set of two or four cycle boundaries.
const cases = {2:0,4:0}
function cut(events) {
  const inside=i=>events.filter(j=>j<=i).length%2===1
  const U=M.map((_,i)=>i).filter(inside)
  if (U.length<3 || U.length>35) return
  cases[events.length]++
  const boundary = U.reduce((s,i)=>s+base[i].filter(v=>!inside(v)).length,0)
  assert.equal(boundary,events.length+U.filter(i=>!inside(M[i])).length)
  assert(boundary>=5)
}
for (let i=0;i<38;i++) for(let j=i+1;j<38;j++) {
  cut([i,j])
  for(let k=j+1;k<38;k++) for(let l=k+1;l<38;l++) cut([i,j,k,l])
}
function reachable(graph,start,forbidden) {
  const seen=new Set([start])
  for (const u of seen) for (const v of graph[u]) if (!forbidden.has(v)) seen.add(v)
  return seen
}
assert.equal(core.size,14)
assert.equal(reachable(base,9,core).size,24)
assert.equal(reachable(base,2,new Set(M.map((_,i)=>i).filter(x=>!core.has(x)))).size,14)
assert(cycles[1].every(i=>!core.has(i)))
assert(exists(0,9))
for (let i=1;i<P.length;i++) assert(exists(P[i-1],P[i])&&shift(P[i-1],P[i])===0)
for (const x of core) for (const y of base[x]) if (core.has(y)) assert.equal(shift(x,y),0)
assert.deepEqual(base[1].slice().sort((a,b)=>a-b),[0,2,26])
assert.deepEqual(base[37].slice().sort((a,b)=>a-b),[0,32,36])
const shorter = {}
// Projections of simple paths can repeat vertices. Do not prune repeated vertices.
function walk(p,total) {
  if (p.at(-1)===32) {
    const k=p.length-1
    const row=shorter[k]??={all:0,deleted:0,shiftOne:0}
    row.all++
    if (p[1]===1 || p.at(-2)===37) row.deleted++
    else { assert.equal(total,1); row.shiftOne++ }
  }
  if (p.length===9) return
  for (const v of base[p.at(-1)]) if (v!==p.at(-2)) walk([...p,v],total+shift(p.at(-1),v))
}
walk([2],0)
// Direct finite instances are regression checks only.
const samples=[]
for (const n of [2,3,5,11]) {
  const G=Array.from({length:n*38},(_,x)=>{
    const k=Math.floor(x/38),u=x%38
    return base[u].map(v=>38*((k+shift(u,v)+n)%n)+v)
      .filter(y=>!(Math.min(x,y)===1&&Math.max(x,y)===2 || Math.min(x,y)===32&&Math.max(x,y)===37))
  })
  for (const [u,N] of G.entries()) {
    assert.equal(N.length,T.includes(u)?2:3)
    for (const v of N) assert(G[v].includes(u))
  }
  const dist=new Map([[2,0]])
  for (const [u,du] of dist) for (const v of G[u]) if(!dist.has(v))dist.set(v,du+1)
  assert.equal(dist.get(32),10)
  const outsideP=new Set(P)
  assert.deepEqual(G[1].filter(y=>!outsideP.has(y)),[0])
  assert.deepEqual(G[37].filter(y=>!outsideP.has(y)),[0])
  assert.equal(reachable(G,0,outsideP).size,38*n-P.length)
  samples.push({n,vertices:n*38,distance:dist.get(32),connectedAfterDeletion:38*n-P.length})
}
console.log(JSON.stringify({countCycles,cases,shorter,samples},null,2))
