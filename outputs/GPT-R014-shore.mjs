// Search for any nonempty C4,C8,C16-free bipartite graph with minimum
// degree >=3 and at most M vertices on ONE specified side. No cap on the
// opposite class is needed: each processed point creates <=3 blocks.
import assert from 'node:assert/strict'
const M=Number(process.argv[2]),lim=Number(process.argv[3]||16)
assert(Number.isInteger(M)&&M>=3&&M<=64)
assert(lim===8||lim===16)
const g=Array.from({length:4*M},()=>[]),seen=new Uint8Array(4*M)
const start=new Int32Array(4*M)
const bad=Array.from({length:3*M+1},()=>new Float64Array(4*M))
const scratch=Array.from({length:3*M+1},()=>new Float64Array(4*M))
let calls=0,epoch=0
function add(u,v){g[u].push(v);g[v].push(u)}
function del(u,v){g[u].pop();g[v].pop()}
// Odd path lengths 1,3,7,15 block adding the final edge to an old block.
// Even lengths 2,6,14 block using a pair inside a proposed new block.
function scan(u,d,B,id){
 seen[u]=1
 const A=g[u]
 for(let i=0;i<A.length;i++){
   const v=A[i]
   if(seen[v])continue
   if(d<=2||d===5||d===6||d>=13)B[v]=id
   if(d<lim-2)scan(v,d+1,B,id)
 }
 seen[u]=0
}
function run(u,n,b,lo,first){
 const t=++calls
 if(u===n){
   console.log(JSON.stringify({M,lim,calls,n,b,blocks:g.slice(M,M+b)}));process.exit(0)
 }
 const degree=g[u].length
 if(degree>=3){run(u+1,n,b,M,0);return}
 const B=bad[u*3+degree],C=scratch[u*3+degree]
 B[u]=t
 scan(u,0,B,t)
 for(let v=lo;v<M+b;v++){
   if(B[v]===t||u<start[v])continue
   add(u,v);run(u,n,b,v+1,first);del(u,v)
 }
 const v=M+b
 let last=-1
 for(let a=first;a<=n&&a<M-1;a++){
   if(B[a]===t)continue
   if(a>u&&a<n&&g[a].length===1){if(g[a][0]===last)continue;last=g[a][0]}
   const na=n+(a===n?1:0),id=++epoch
   let prev=-1,scanned=false
   for(let c=a+1;c<=na&&c<M;c++){
     if(B[c]===t)continue
     if(c<n){
       if(!scanned){scan(a,0,C,id);scanned=true}
       if(C[c]===id)continue
     }
     if(c>u&&c<na&&g[c].length===1){if(g[c][0]===prev)continue;prev=g[c][0]}
     const nc=na+(c===na?1:0)
     add(u,v);add(a,v);add(c,v);start[v]=c+1
     run(u,nc,b+1,v+1,a+1)
     del(c,v);del(a,v);del(u,v)
   }
 }
}
run(0,1,0,M,0)
console.log(JSON.stringify({M,lim,calls,epoch,none:true}))
