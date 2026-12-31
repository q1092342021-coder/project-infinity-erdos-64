// Verification of a matching of size 15 on the alternating 64-cycle.
// No search heuristics from the discovery program are used here.
import assert from 'node:assert/strict'

const chords=[
  [0,17],[2,19],[3,22],[4,49],[5,52],
  [7,54],[9,56],[11,58],[13,60],[15,62],
  [23,48],[24,29],[27,36],[34,39],[40,45]
]
const n=64
const edges=Array.from({length:n},(_,i)=>[i,(i+1)%n]).concat(chords)
const adj=Array.from({length:n},()=>[])
for(const [a,b] of edges){
  assert.ok((a+b)%2===1&&!adj[a].includes(b))
  adj[a].push(b);adj[b].push(a)
}
assert.equal(new Set(chords.flat()).size,30)

// Each odd-degree correction can be made by toggling an arc of the ring.
// With the chords fixed there are just two choices of ring edges.
const cycles=Array(n+1).fill(0), ring=64
const incident=Array.from({length:n},()=>[])
const active=new Uint8Array(edges.length)
for(let subset=0;subset<(1<<16);subset++){
  active.fill(subset&1,0,ring)
  for(let i=0;i<chords.length;i++){
    const take=active[ring+i]=(subset>>(i+1))&1
    if(take)for(let j=chords[i][0];j<chords[i][1];j++)active[j]^=1
  }
  for(const a of incident)a.length=0
  let first=-1,count=0
  for(let i=0;i<edges.length;i++)if(active[i]){
    const [a,b]=edges[i]
    incident[a].push(b);incident[b].push(a)
    first=a;count++
  }
  if(first===-1)continue
  assert.ok(incident.every(a=>a.length===0||a.length===2))
  let now=first,prev=-1,size=0
  do{
    const [a,b]=incident[now]
    const next=a===prev?b:a
    prev=now;now=next;size++
  }while(now!==first)
  if(size!==count)continue
  cycles[size]++
  if([4,8,16,32,64].includes(size))assert.equal(subset,1)
}
console.log('single cycles',cycles.reduce((a,b)=>a+b,0))
console.log('length and count',JSON.stringify(cycles.flatMap((v,i)=>v?[[i,v]]:[])))
assert.equal(cycles[64],1)

// A direct or external path can be appended at two unused endpoints only
// if it creates no forbidden short cycle (2 excludes duplicate edges).
const free=adj.flatMap((a,i)=>a.length===2?[i]:[])
const seen=new Uint8Array(n), has=Array(n).fill(0)
function paths(x,d){
  has[x]|=1<<d
  if(d===31)return
  seen[x]=1
  for(const y of adj[x])if(!seen[y])paths(y,d+1)
  seen[x]=0
}
const ok=[[],[],[],[]], repeated=[]
for(const x of free){
  has.fill(0)
  paths(x,0)
  for(let y=0;y<n;y++)for(let d=1;d<=3;d++){
    if(x===y||(x+y+d)%2!==0)continue
    if([2,4,8,16,32].some(t=>t>d&&(has[y]&(1<<(t-d)))))continue
    if(adj[y].length===2&&x<y)ok[d].push([x,y])
    if(adj[y].length===3&&d===1)repeated.push([x,y])
  }
}
assert.deepEqual(ok,[[],[],[],[[30,33],[41,44]]])
assert.deepEqual(repeated,[])
console.log('attachments at unused endpoints',JSON.stringify(ok))
console.log('additional chord using a previous endpoint',JSON.stringify(repeated))
