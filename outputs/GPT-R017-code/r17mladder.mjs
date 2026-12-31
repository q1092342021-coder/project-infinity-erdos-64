// Run node work/r17mladder.mjs 0 [certificate.json] [7|9].
// k=7+8t or 9+8t. This file checks explicit C4,C8-free graphs only.
import assert from 'node:assert/strict'
import fs from 'node:fs'
const t=Number(process.argv[2]||0)
assert(Number.isInteger(t)&&t>=0)
const family=Number(process.argv[4]||7)
assert(family===7||family===9)
const k=family+8*t
const F=[[1,5,6],[0,2,7],[1,3,8],[2,4,9],[3,5,10],[0,4,11],[0,12,13],[1,14,15],[2,16,17],[3,18,19],[4,20,21],[5,22,23],[6,14,24],[6,22,25],[7,12,26],[7,16,27],[8,15,28],[8,18,29],[9,17,30],[9,20,31],[10,19,32],[10,23,33],[11,13,34],[11,21,35],[12,30,31],[13,31,36],[14,33,37],[15,32,33],[16,34,36],[17,34,35],[18,24,37],[19,24,25],[20,27,36],[21,26,27],[22,28,29],[23,29,37],[25,28,32],[26,30,35]]
const choices={
 7:[0,6,12,14,7,1],
 11:[0,6,13,25,36,32,27,15,7,1],
 13:[0,6,13,25,36,32,27,33,26,14,7,1]
}
const H=F.map((N,u)=>N.filter(v=>u+v!==1))
function reachFrom(G,start,excluded=[]){
 const forbidden=new Set(excluded),seen=new Set([start])
 assert(!forbidden.has(start))
 for(const u of seen)for(const v of G[u])if(!forbidden.has(v))seen.add(v)
 return seen
}
for(const [u,N] of F.entries()){
 assert.equal(N.length,3)
 assert.equal(new Set(N).size,3)
 assert(!N.includes(u))
 for(const v of N)assert(F[v].includes(u))
 assert.equal(H[u].length,u<2?2:3)
 assert.equal(reachFrom(H,(u+1)%38,[u]).size,37)
}
for(const [len,P] of Object.entries(choices)){
 assert.equal(P.length+1,Number(len))
 assert.equal(new Set(P).size,P.length)
 assert.equal(P[0],0);assert.equal(P.at(-1),1)
 for(let i=1;i<P.length;i++)assert(H[P[i-1]].includes(P[i]))
}
const dist=H.map(()=>-1),pending=[0];dist[0]=0
for(const u of pending)for(const v of H[u])if(dist[v]<0){
 dist[v]=1+dist[u];pending.push(v)
}
assert.equal(dist[1],5)
function checkCore(P){
 for(const v of F[P.at(-1)]){
   if(v===P[0])assert(P.length!==4&&P.length!==8)
   else if(P.length<8&&!P.includes(v))checkCore(P.concat(v))
 }
}
for(let u=0;u<38;u++)checkCore([u])
const [A,B,C,D,z,w]=[0,1,2,3,4,5]
const a=Array.from({length:k},(_,i)=>6+2*i)
const b=a.map(x=>x+1)
const g=Array.from({length:2*k+6},()=>[])
function link(x,y){g[x].push(y);g[y].push(x)}
function chain(P){for(let i=1;i<P.length;i++)link(P[i-1],P[i])}
function connector(x,y){
 const base=g.length
 for(let u=0;u<38;u++)g.push(H[u].map(v=>base+v))
 link(x,base);link(y,base+1)
 return len=>choices[len].map(v=>base+v)
}
chain([A,...a,B]);chain([A,z,B]);chain([C,w,D]);link(C,b[0]);link(D,b[k-1])
for(let i=0;i<k;i++)link(a[i],b[i])
const J=connector(z,w)
const L=b.slice(0,-1).map((x,i)=>connector(x,b[i+1]))
assert.equal(g.length,40*k+6)
const n=g.length,colors=g.map(()=>-1),Q=[0];colors[0]=0
for(const u of Q){
 assert.equal(g[u].length,u<4?2:3)
 assert.equal(new Set(g[u]).size,g[u].length)
 for(const v of g[u]){
   assert(g[v].includes(u))
   if(colors[v]<0){Q.push(v);colors[v]=1-colors[u]}
   assert.notEqual(colors[u],colors[v])
 }
}
assert.equal(Q.length,n)
assert.deepEqual(colors.slice(0,4),[0,0,1,1])
for(let u=0;u<4;u++)assert(g[u].every(v=>v>=4))
assert.deepEqual(g[A].slice().sort((x,y)=>x-y),[z,a[0]])
assert.deepEqual(g[B].slice().sort((x,y)=>x-y),[z,a.at(-1)])
assert.deepEqual(g[C].slice().sort((x,y)=>x-y),[w,b[0]])
assert.deepEqual(g[D].slice().sort((x,y)=>x-y),[w,b.at(-1)])
const central=reachFrom(g,z,[A,B,C,D])
assert(central.has(w)&&central.size===40)
assert(![...a,...b].some(v=>central.has(v)))
for(let i=0;i<k;i++){
 const left=reachFrom(g,A,[z,w,a[i],b[i]])
 assert(!left.has(B)&&!left.has(D))
 const lowerLeft=reachFrom(g,C,[z,w,a[i],b[i]])
 assert(!lowerLeft.has(B)&&!lowerLeft.has(D))
 assert(g[a[i]].includes(b[i]))
}
const used=g.map(()=>false),counts=Array(17).fill(0)
for(let s=0;s<n;s++){
 assert.equal(reachFrom(g,(s+1)%n,[s]).size,n-1)
 function walk(u,d){
   used[u]=true
   for(const v of g[u]){
     if(v===s&&d>=2)counts[d+1]++
     if(v>s&&!used[v]&&d<15)walk(v,d+1)
   }
   used[u]=false
 }
 walk(s,0)
}
assert.equal(counts[4]+counts[8],0)
function bottom(first){
 const P=[C,b[0]]
 for(let i=0;i<k-1;i++)P.push(...L[i](i===0?first:7),b[i+1])
 return P.concat(D)
}
const lens=[11,13],shortAB=[A,z,B],shortCD=[C,w,D]
const cert=[
 {name:family===7?'AB/CD independent modulo 4':'AB/CD short and straight routes',P:[shortAB,[A,...a,B]],Q:[shortCD,bottom(7)]},
 {name:'AB changes by two with CD fixed',P:lens.map(x=>[A,a[0],b[0],...L[0](x),b[1],...a.slice(1),B]),Q:[shortCD]},
 {name:'CD changes by two with AB fixed',P:[shortAB],Q:lens.map(bottom)},
 {name:'AC/BD independent changes by two',P:lens.map(x=>[A,a[0],a[1],b[1],...L[0](x).reverse(),b[0],C]),Q:lens.map(x=>[B,a[k-1],a[k-2],b[k-2],...L[k-2](x),b[k-1],D])},
 {name:'AD/BC independent changes by two',P:lens.map(x=>[A,z,...J(x),w,D]),Q:lens.map(x=>[B,...a.slice(1).reverse(),b[1],...L[0](x).reverse(),b[0],C])}
]
function lengths(P){return P.map(R=>R.length-1)}
for(const [i,{name,P,Q}] of cert.entries()){
 for(const group of [P,Q]){
   for(const R of group){
     assert.equal(new Set(R).size,R.length)
     assert.equal(R[0],group[0][0]);assert.equal(R.at(-1),group[0].at(-1))
     for(let j=1;j<R.length;j++)assert(g[R[j-1]].includes(R[j]))
   }
   if(group.length===2){
     const [x,y]=lengths(group)
     if(i===0)assert.equal((y-x)%4,family===7?2:0)
     else assert.equal(y-x,2)
   }
 }
 assert.deepEqual([P[0][0],P[0].at(-1),Q[0][0],Q[0].at(-1)].sort(),[0,1,2,3])
 const p=new Set(P.flat())
 assert(!Q.flat().some(v=>p.has(v)))
 console.log(name,lengths(P),lengths(Q))
}
console.log(JSON.stringify({t,k,n,cycleCounts:counts.map(c=>c/2)}))
if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify({t,k,a,b,z,w,g,cert})+'\n')
