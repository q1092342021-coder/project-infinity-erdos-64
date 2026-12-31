// P length 32, beta=1. Node.js 22+, no dependencies.
import assert from 'node:assert/strict'
const A = Array.from({length:32},(_,i)=>i)
const ev = A.filter(x=>x%2===0)
const od = A.filter(x=>x%2===1)
const ring = A.map(x=>[x,(x+1)%32])
const adj= A.map(x=>[(x+31)%32,(x+1)%32])
const dist = (a,b)=>Math.min(Math.abs(a-b), 32-Math.abs(a-b))
const okd=(a,b)=>[5,9,11,13].includes(dist(a,b))
function* comb(a,n){
  if(!n){yield [];return}
  for(let i=0;i<=a.length-n;i++)
     for(let x of comb(a.slice(i+1),n-1))yield [a[i],...x]
}
const counts={base:0,QR:0,QRDone:0,PR:0,h:0,chords:0,parity:0,d1:0,d2:0,d3:0}
function* enumP(){
 for(const z of ev.filter(x=>x>=4&&x<=28))for(const hw of comb(ev.filter(x=>x&&x!==z),3))for(const y of od.slice(1,-1)){
   const high=hw.concat(y)
   if(high.some((u,i)=>high.slice(i+1).some(v=>dist(u,v)<3)))continue
   const dbl=[1]
   for(let i=1;i<32;i++)dbl[i]=(i===z?2:high.includes(i)?0:1)-dbl[i-1]
   if(dbl.at(-1)!==1||dbl.some(t=>t<0||t>1))continue
   const free=A.filter(u=>dbl[u]&&![0,31,z-1,z].includes(u))
   assert.equal(free.length,11)
   for(let choose of comb(free,4)){
     let pq=[0,31,z,...choose],pr=[z-1,...free.filter(t=>!choose.includes(t))]
     let a=A.filter(x=>x&&x!==z&&(pr.includes(x)||pr.includes(x-1)))
     let b=A.filter(x=>!a.includes(x)&&x&&x!==z)
     assert(a.length===15&&b.length===15)
     yield {z,hw,y,a,b,pq,pr}
   }
 }
}

// A cache entry is keyed by the full set. The old graph has already passed.
const lookup=new Map()
function canAdd(ch,u,v){
 let key=ch.map(([x,y])=>Math.min(x,y)*32+Math.max(x,y)).concat([Math.min(u,v)*32+Math.max(u,v)]).sort((x,y)=>x-y).join(',')
 if(lookup.has(key))return lookup.get(key)
 for(const [x,y] of ch){adj[x].push(y);adj[y].push(x)}
 function path(x,k,used){
  if(x===v)return ![3,7,15,31].includes(k)
  for(const y of adj[x])if(!(used>>y&1)&&!path(y,k+1,used|1<<y))return false
  return true
 }
 const ok=path(u,0,1<<u)
 for(const [x,y] of ch){adj[x].pop();adj[y].pop()}
 if(lookup.size<400000)lookup.set(key,ok)
 return ok
}
function* options(ch,hh,subset){
  if(!hh.length){yield ch;return}
  const r=hh[0]
  for(const [u,v] of comb(subset.filter(x=>x%2!==r%2&&okd(x,r)),2)){
      if(!canAdd(ch,r,u))continue
      if(!canAdd([...ch,[r,u]],r,v))continue
      yield*options([...ch,[r,u],[r,v]],hh.slice(1),subset.filter(k=>k!==u&&k!==v))
  }
}

function* match(ch,can,i=0){
 yield ch
 for(let j=i;j<can.length;j++){
   const [a,b]=can[j]
   if(ch.some(e=>e.includes(a)||e.includes(b))||!canAdd(ch,a,b))continue
   yield*match([...ch,[a,b]],can,j+1)
 }
}

// Suppress all unknown external neighbors. Each one is a distinct QR vertex.
function deletion(b,hw,y,ch){
 const graph=A.map(()=>[])
 const high=hw.concat(y,0)
 const color=A.map(x=>x%2)
 for(const [x,v] of ring.concat(ch)){
    graph[x].push(v);graph[v].push(x)
 }
 for(let t of b)while(graph[t].length<(high.includes(t)?4:3)){
    graph[t].push(color.length)
    color.push(1-t%2)
 }
 for(let k=1;k<=3;k++)for(const rm of comb(b,k)){
   const out=new Map()
   for(let v of rm)for(let u of graph[v])if(!rm.includes(u))out.set(u,(out.get(u)??0)+1)
   const lows=[...out].filter(([v,n])=>n>Number(high.includes(v))).map(([v])=>v)
   if(lows.some(v=>b.includes(v)))continue
   if(lows.length===2&&color[lows[0]]===color[lows[1]])continue
   if(lows.length===1||lows.length===2)return {rm,lows}
 }
}
for(const {z,hw,y,a,b} of enumP()){
 counts.base++
 const touched=hw.flatMap(t=>adj[t]).filter(t=>b.includes(t))
 // Both R-neighbors of h in QR. Eight Q chords must be present.
 if(adj[y].every(v=>a.includes(v))&&touched.length<=1){
   counts.QR++
   const W=b.filter(t=>t!==y&&!hw.includes(t)&&!touched.includes(t))
   for(const ch of options([],[y,...hw],W))counts.QRDone++
 }
 // Both R-neighbors in PR. All high vertices must use PQ neighbors on P.
 if(touched.length!==6||!adj[y].every(v=>b.includes(v)))continue
 counts.PR++
 const can=b.filter(t=>t%2&&t!==y).flatMap(t=>b.filter(w=>!(w%2)&&okd(t,w)&&
   (!hw.includes(w)||!touched.includes(t))).map(w=>[t,w]))
 for(const root of options([],[0],a)){
   counts.h++
   for(const cb of match(root,can)){
     counts.chords++
     const edges=ring.concat(cb)
     const sent=v=>(hw.includes(v)||v===y?4:3)-edges.filter(e=>e.includes(v)&&e.every(x=>b.includes(x))).length
     if(b.filter(v=>!(v%2)&&sent(v)%2).length<2)continue
     if([1,31].some(t=>b.filter(v=>v%2&&((sent(v)-(v===t))&1)).length<2))continue
     counts.parity++
     const sol=deletion(b,hw,y,cb.slice(2))
     assert(sol)
     counts['d'+sol.rm.length]++
     if(process.argv.includes('--detail'))console.log(JSON.stringify({z,hw,y,b,cb,...sol}))
   }
 }
}
console.log(counts)

assert.deepEqual(counts,{base:1321320,QR:43512,QRDone:0,PR:96,h:660,chords:7472,parity:5132,d1:4891,d2:232,d3:9})

