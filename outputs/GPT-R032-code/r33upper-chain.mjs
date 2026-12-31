// A 64-cycle with fourteen matching chords, and all individually
// possible attachments of lengths 1, 2 or 3 at its unmatched vertices.
import assert from 'node:assert/strict'
const N=64, adj=Array.from({length:N},()=>[])
function add(a,b){
  assert.ok(!adj[a].includes(b))
  adj[a].push(b);adj[b].push(a)
}
for(let i=0;i<N;i++)add(i,(i+1)%N)
for(let i=1;i<=14;i++)add(4*i,4*i+5)
const hist=Array(33).fill(0), seen=Array(N).fill(false)
function cycles(root,x,size){
  seen[x]=true
  for(const y of adj[x]){
    if(y===root&&size>=3)hist[size]++
    if(y>root&&!seen[y]&&size<32)cycles(root,y,size+1)
  }
  seen[x]=false
}
for(let i=0;i<N;i++)cycles(i,i,1)
assert.deepEqual(hist.map(v=>v/2),Array.from({length:33},(_,i)=>i>=6&&i%4===2?15-(i-2)/4:0))
console.log('cycles of lengths 6 to 30 in steps of 4',hist.filter(v=>v).map(v=>v/2))
const bad=[2,4,8,16,32]
const free=adj.flatMap((a,i)=>a.length===2?[i]:[])
const lengths=Array.from({length:N},()=>new Set())
function paths(x,d){
  lengths[x].add(d)
  if(d===31)return
  seen[x]=true
  for(const y of adj[x])if(!seen[y])paths(y,d+1)
  seen[x]=false
}
const ok=[[],[],[],[]]
for(const x of free){
  for(const s of lengths)s.clear()
  paths(x,0)
  for(const y of free)if(x<y)for(let w=1;w<=3;w++){
    if((x+y+w)%2!==0)continue
    if(bad.every(t=>!lengths[y].has(t-w)))ok[w].push([x,y])
  }
}
for(let w=1;w<=3;w++)console.log('length',w,JSON.stringify(ok[w]))
assert.deepEqual(ok,[[],[],[[0,60],[1,5],[3,7],[58,62]],[[0,3],[1,62],[2,5],[2,63],[60,63]]])
const candidates=new Set(ok.flat(2))
assert.equal(candidates.size,10)
console.log('upper bound on disjoint paths of length at most 3 including the 14 chords:',14+candidates.size/2)
