// node r17mpeel.mjs r16mD.jsonl
// Run with r17mtheta.json or r17mladder.json instead to test those graphs.
import fs from 'node:fs'
import assert from 'node:assert/strict'
function unpack({blocks}){
 const a=1+Math.max(...blocks.flat())
 const g=Array.from({length:a+blocks.length},()=>[])
 for(const [i,block] of blocks.entries())for(const u of block){
   g[u].push(a+i); g[a+i].push(u)
 }
 return g
}
function test(g){
 const n=g.length,deg=Int32Array.from(g,L=>L.length)
 const T=[]
 for(let u=0;u<n;u++){
   assert(deg[u]>=2)
   if(deg[u]===2)T.push(u)
   assert.equal(deg[u],new Set(g[u]).size)
   for(const v of g[u])assert(v!==u&&g[v].includes(u))
 }
 assert.equal(T.length,4)
 const rem=new Int32Array(n),queue=new Int32Array(n),low=new Int32Array(n).fill(3)
 function core(block=-1){
   let w=0
   rem.set(deg)
   for(let i=0;i<n;i++)if(i===block||rem[i]<low[i]){
     queue[w++]=i;rem[i]=-1
   }
   for(let i=0;i<w;i++)for(const v of g[queue[i]])if(rem[v]>=0&&--rem[v]<low[v]){
     queue[w++]=v;rem[v]=-1
   }
   return n-w
 }
 function remaining(){
   const U=[]
   for(let i=0;i<n;i++)if(rem[i]>=0)U.push(i)
   const deficits=U.filter(v=>rem[v]<3)
   return {U,deficits,D:deficits.reduce((s,v)=>s+3-rem[v],0)}
 }
 // A witness with deficiency <3 is covered by adding extra allowances.
 // Nondecreasing triples allow repeated coordinates.
 let triples=0
 for(let a=0;a<n;a++)for(let b=a;b<n;b++)for(let c=b;c<n;c++){
   low[a]--;low[b]--;low[c]--;triples++
   if(core()>=2){
     const bad=remaining()
     assert(bad.D<=3)
     return {n,T,triples,bad}
   }
   low[a]++;low[b]++;low[c]++
 }
 assert.equal(triples,n*(n+1)*(n+2)/6)
 // Every subset of size >=3 and deficiency 4 now has exactly four
 // degree-two vertices. Its maximal feasible core cannot be the whole
 // graph unless those four are T. For T, force each vertex out in turn.
 let quads=0,forced=0
 const found=new Map()
 function record(){
   const z=remaining()
   assert.equal(z.D,4);assert.equal(z.deficits.length,4);assert(z.U.length<n)
   found.set(z.U.join(','),z)
 }
 for(let a=0;a<n;a++)for(let b=a+1;b<n;b++)for(let c=b+1;c<n;c++)for(let d=c+1;d<n;d++){
   low[a]=low[b]=low[c]=low[d]=2;quads++
   const m=core()
   if(m===n){
     assert.deepEqual([a,b,c,d],T)
     for(let j=0;j<n;j++){
       forced++
       if(core(j)>=3)record()
     }
   }else if(m>=3)record()
   low[a]=low[b]=low[c]=low[d]=3
 }
 assert.equal(quads,n*(n-1)*(n-2)*(n-3)/24);assert.equal(forced,n)
 const items=[...found.values()].sort((p,q)=>p.U.length-q.U.length)
 return {n,T,triples,quads,forced,retainedSizes:items.map(z=>z.U.length),smallestRetained:items[0]}
}
for(const entry of fs.readFileSync(process.argv[2],'utf8').trim().split(/\r?\n/).map(JSON.parse)){
 for(const g of (entry.g?[entry.g]:entry.data.map(unpack)))console.log(JSON.stringify(test(g)))
}
