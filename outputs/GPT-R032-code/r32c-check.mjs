// Checks the 16-point local constraints only; no assignment of exterior lengths.
import assert from 'node:assert/strict'
const D=[[0,1],[2,3],[0,2,4],[0,3,6],[1,4,5],[2,6,7],[1],[3]]
const V=Array.from({length:16},(_,i)=>i)
const E=D.flatMap((S,i)=>S.map(x=>[x,8+i]))
const g=V.map(x=>E.filter(e=>e.includes(x)).map(([a,b])=>a===x?b:a))
function* match(i=0,L=[]){
 if(i===8){yield L;return}
 for(const x of D[i])if(!L.includes(x))yield*match(i+1,L.concat(x))
}
const M=[...match()]
assert.deepEqual(M,[[0,2,4,6,5,7,1,3]])
const shared=M[0].map((x,i)=>[x,8+i])
const free=E.filter(([a,b])=>M[0][b-8]!==a)
const select=n=>free.filter((e,i)=>n>>i&1)
const independent=E=>new Set(E.flat()).size===E.length*2
const masks=[]
for(let n=0;n<1024;n++)if(independent(select(n))&&independent(select(1023-n)))masks.push(n)
assert.deepEqual(masks,[356,421,602,667])
const graph=E=>V.map(x=>E.filter(e=>e.includes(x)).map(([a,b])=>a===x?b:a))
function connected(E){
 const G=graph(E)
 if(G.some(U=>U.length!==2))return false
 const reached=new Set([0])
 for(const x of reached)for(const y of G[x])reached.add(y)
 return reached.size===16
}
function* perm(L){
 if(!L.length){yield [];return}
 for(const x of L)for(const R of perm(L.filter(t=>t!==x)))yield [x,...R]
}
const target={
 356:[[4,9],[5,15],[6,8],[7,14]],
 421:[[5,9],[6,14],[7,15]],
 602:[[4,14],[5,8],[7,15]],
 667:[[5,14],[7,15]]
}
for(const n of masks){
 const H=shared.concat(select(n)), ends=V.filter(v=>graph(H)[v].length===1)
 const X=ends.filter(u=>u<8),Y=ends.filter(u=>u>=8)
 let eligible=0,keep=[]
 for(const W of perm(Y)){
    const K=X.map((x,i)=>[x,W[i]])
    if(!connected(H.concat(K)))continue
    eligible++
    const G=graph(E.concat(K))
    const forced=new Map(K.flatMap(([x,y])=>[[x,y],[y,x]]))
    let cycles=0
    const start=X[0],first=forced.get(start)
    function walk(v,L){
      if(L.length===16){
         if(G[v].includes(start))cycles++
         return
      }
      let next=G[v]
      if(forced.has(v)&&L.at(-2)!==forced.get(v))next=[forced.get(v)]
      for(const u of next){
          if(L.includes(u))continue
          if(forced.has(u)&&L.includes(forced.get(u))&&forced.get(u)!==v)continue
          walk(u,L.concat(u))
      }
    }
    for(const [x,y] of K)assert(!g[x].includes(y))
    walk(first,[start,first])
    assert(cycles>=1)
    if(cycles===1)keep.push(K)
 }
 assert.deepEqual(keep,[target[n]])
 console.log({n,eligible,forced:JSON.stringify(keep[0])})
}
function lengths(s,t){
 const seen=new Set()
 function walk(L){
   const x=L.at(-1)
   if(x===t){seen.add(L.length-1);return}
   for(const y of g[x])if(!L.includes(y))walk(L.concat(y))
 }
 walk([s])
 return [...seen].sort((a,b)=>a-b)
}
const possible=[]
for(let i=4;i<8;i++){
 for(let j=i+1;j<8;j++)assert(lengths(i,j).includes(6))
 for(const f of [8,9,14,15]){
   const d=lengths(i,f)
   if(!d.some(n=>[1,5,13].includes(n)))possible.push([i,f])
 }
}
assert.deepEqual(possible,[[4,8],[5,14],[5,15],[7,14]])
console.log({possible})
