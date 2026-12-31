// Check two simultaneous single-cycle switches on the R017 candidate graphs. 
import fs from 'node:fs'
import assert from 'node:assert/strict'
function paths(g,a,b,c,d,K) {
 const out=Array.from({length:K+1},()=>[]),used=g.map(()=>false),P=[]
 function walk(u,bits){
   if(u===c||u===d||used[u])return
   used[u]=true; P.push(u);bits|=1n<<BigInt(u)
   if(u===b)out[P.length-1].push({bits,p:[...P]})
   else if(P.length<=K)for(const v of g[u])walk(v,bits)
   used[u]=false;P.pop()
 }
 walk(a,0n);return out
}
function* switches(pool,K){
  for(let i=1;i<=K-2;i++)for(const x of pool[i])for(const y of pool[i+2]){
    let l=0,r=0
    while(x.p[l]===y.p[l])l++
    while(x.p.at(-1-r)===y.p.at(-1-r))r++
    if(l+r>x.p.length)continue
    if(x.p.slice(l,x.p.length-r).some(v=>(y.bits&(1n<<BigInt(v)))!==0n))continue
    yield {bits:x.bits|y.bits,pair:[x.p,y.p]}
  }
}
function search(g,a,b,c,d,K){
 const A=paths(g,a,b,c,d,K),B=paths(g,c,d,a,b,K)
 let right
 for(const x of switches(A,K)){
   right??=Array.from(switches(B,K))
   for(const y of right)if(!(x.bits&y.bits))return {K,P:x.pair,Q:y.pair}
 }
}
function checkCycle([x,y]){
 // The edge difference must form just one cycle. Check that all shared
 // vertices belong to the common initial and final portions.
 const edges=new Map()
 for(const P of [x,y])for(let i=1;i<P.length;i++){
   const a=P[i-1],b=P[i],k=Math.min(a,b)+','+Math.max(a,b)
   if(edges.has(k))edges.delete(k);else edges.set(k,[a,b])
 }
 const H=new Map()
 for(const [a,b] of edges.values())for(const [u,v] of [[a,b],[b,a]]){
   if(!H.has(u))H.set(u,[]);H.get(u).push(v)
 }
 assert(H.size>=6 && H.size===edges.size)
 const seen=new Set()
 function visit(v){
    if(seen.has(v))return
    seen.add(v);assert.equal(H.get(v).length,2)
    for(const w of H.get(v))visit(w)
 }
 visit(H.keys().next().value)
 assert.equal(seen.size,H.size)
 assert.equal(x.filter(v=>seen.has(v)&&y.includes(v)).length,2)
}
function verifySupport(g,A,B,P){
 assert.equal(P.length,2);assert.equal(P[1].length-P[0].length,2)
 for(const path of P){
   assert.equal(path[0],A);assert.equal(path.at(-1),B)
   assert.equal(new Set(path).size,path.length)
   for(let i=1;i<path.length;i++)assert(g[path[i-1]].includes(path[i]))
 }
 checkCycle(P)
 return new Set(P.flat())
}
function certify(rows,n,A){
 let seen=0
 const histogram={}
 for(const row of rows){
   if(row.startsWith('total')||row.startsWith('P='))continue
   const make=row.match(/^\d+ (\[.*\])$/); assert(make)
   const blocks=JSON.parse(make[1]),p=n-blocks.length
   const g=Array.from({length:n},()=>[])
   for(const [j,B] of blocks.entries())for(const x of B){assert(x<p);g[x].push(j+p);g[j+p].push(x)}
   const D=g.map((L,i)=>L.length===2?i:-1).filter(x=>x>=0)
   assert.equal(D.length,4)
   const a=D.filter(x=>x<p).length
   assert.equal(Math.max(a,4-a),A)
   for(const [u,L] of g.entries()){
     assert.equal(new Set(L).size,L.length)
     assert(L.length>=2)
     if(L.length!==3)for(const v of L)assert.equal(g[v].length,3)
   }
   const used=g.map(()=>false)
   function walk(s,u,h){
     used[u]=true
     for(const v of g[u]){
       if(v===s)assert(h!==3&&h!==7)
       if(v>s&&!used[v]&&h<7)walk(s,v,h+1)
     }
     used[u]=false
   }
   for(let s=0;s<n;s++)walk(s,s,0)
   for(let k=1;k<4;k++){
     const a=D[0],b=D[k],[c,d]=D.filter(t=>t!==a&&t!==b)
     let res
     for(let K=8;K<=18&&!res;K+=2)res=search(g,a,b,c,d,K)
     assert(res,JSON.stringify({n,seen,k,D,blocks}))
     const A=verifySupport(g,a,b,res.P),B=verifySupport(g,c,d,res.Q)
     for(const v of A)assert(!B.has(v))
     histogram[res.K]=(histogram[res.K]||0)+1
   }
   seen++
 }
 return {seen,histogram}
}
let count=0,pairs=0
for(const id of [235,36,37,38,39,40,338,339,340,439,440]){
 const path='../GPT-R017-code/r17mreduced'+id+'.log'
 const lines=fs.readFileSync(new URL(path,import.meta.url),'utf8').trim().split(/\r?\n/)
 let rows=[],last,seen=0,calls=0,branches=0
 const histogram={}
 for(const row of lines){
   if(!row.startsWith('total ')){rows.push(row);continue}
   const match=row.match(/^total A=(\d+) n=(\d+) mode=31 rows=(\d+) calls=(\d+) time=/)
   assert(match)
   const [A,n,m,c]=match.slice(1).map(Number)
   if(last)assert.equal(n,last+1)
   last=n
   const counts=rows.filter(r=>r.startsWith('P=')).map(r=>Number(r.match(/calls=(\d+)$/)[1]))
   assert.equal(counts.length,m)
   assert.equal(counts.reduce((x,y)=>x+y,0),c)
   const summary=certify(rows,n,A)
   seen+=summary.seen;calls+=c;branches+=m
   for(const [k,num] of Object.entries(summary.histogram))histogram[k]=(histogram[k]||0)+num
   rows=[]
 }
 assert(last&&rows.length===0)
 count+=seen;pairs+=Object.values(histogram).reduce((x,y)=>x+y,0)
 console.log(JSON.stringify({path,branches,calls,seen,histogram}))
}
assert.equal(count,598);assert.equal(pairs,1794)
console.log(JSON.stringify({count,pairs}))
