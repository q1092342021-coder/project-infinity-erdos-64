// node core.mjs   -- check the deficit test against subset enumeration, then replay the seven examples.
import fs from 'node:fs'
import assert from 'node:assert/strict'
function deficit(g,U) {
 const S=new Set(U)
 return U.reduce((a,x)=>a+Math.max(0,3-g[x].filter(v=>S.has(v)).length),0)
}
function peel(g) {
 const n=g.length, V=g.map((_,v)=>v),T=V.filter(v=>g[v].length===2)
 assert(T.length===4&&g.every(r=>r.length>=2))
 const d0=g.map(r=>r.length),lo=new Int16Array(n).fill(3)
 const live=new Uint8Array(n), degree=new Int32Array(n),queue=new Int32Array(n)
 let trials=0
 function core(ban){
  trials++
  live.fill(1);degree.set(d0)
  let head=0,tail=0
  for(let x=0;x<n;x++)if(degree[x]<lo[x]||x===ban){queue[tail++]=x;live[x]=0}
  while(head<tail)for(const y of g[queue[head++]])if(live[y]&& --degree[y]<lo[y]){
   live[y]=0;queue[tail++]=y
  }
  return n-tail>=3?V.filter(x=>live[x]):null
 }
 function choose(k,first){
  if(!k){
   if(T.every(t=>lo[t]===2)){
    for(const x of V){const u=core(x);if(u)return u}
    return null
   }
   return core(-1)
  }
  for(let x=first;x<=n-k;x++){
   lo[x]=2
   const u=choose(k-1,x+1)
   lo[x]=3
   if(u)return u
  }
  return null
 }
 for(const budget of [3,4]){
  const u=choose(budget,0)
  if(u){
   const cost=deficit(g,u)
   assert(cost<=budget&&u.length>=3&&u.length<n)
   return {kind:budget===3?'violates':'reduces',trials,cost,remove:V.filter(x=>!u.includes(x))}
  }
 }
 return {kind:'strict',trials}
}
function brute(g) {
 let min=Infinity
 for(let mask=1;mask<(1<<g.length)-1;mask++){
  const u=g.flatMap((_,x)=>mask>>x&1?[x]:[])
  if(u.length>=3)min=Math.min(min,deficit(g,u))
 }
 return min<=3?'violates':min===4?'reduces':'strict'
}
const hist={violates:0,reduces:0,strict:0}
for(let bits=0;bits<1<<15;bits++){
 const g=Array.from({length:6},()=>[])
 let k=0
 for(let i=0;i<6;i++)for(let j=0;j<i;j++)if(bits>>k++&1){g[i].push(j);g[j].push(i)}
 if(g.filter(a=>a.length===2).length!==4||g.some(a=>a.length<2))continue
 const ref=brute(g);assert.equal(peel(g).kind,ref);hist[ref]++
}
const src=fs.readFileSync(new URL('./r16mD.jsonl',import.meta.url),'utf8').trim().split(/\r?\n/).flatMap(x=>JSON.parse(x).data)
const results=src.map(({D,blocks},i)=>{
 const w=Math.max(...blocks.flat())+1
 const g=Array.from({length:w+blocks.length},()=>[])
 for(const [j,B] of blocks.entries())for(const x of B){g[x].push(w+j);g[w+j].push(x)}
 assert.deepEqual(g.flatMap((a,v)=>a.length===2?[v]:[]),D)
 return {i,n:g.length,...peel(g)}
})
const theta=JSON.parse(fs.readFileSync(new URL('./r17mtheta.json',import.meta.url),'utf8'))
const check=peel(theta.g)
assert.equal(check.kind,'violates')
console.log(JSON.stringify({hist,results,theta:check}))
