// Direct independent uniqueness test through 23 for L = {4,9,10}.
// No use of smaller-order spectra or degree-upper bound assumptions.
import assert from 'node:assert/strict'
const G=[[1,2,3],[0,2,4],[0,1,5],[0,6,7],[1,6,8,22],[2,7,9],[3,4,7],[3,5,6],[4,10,11],[5,12,13],[8,11,14],[8,10,15],[9,16,17],[9,18,19],[10,20,21],[11,20,22],[12,17,18],[12,16,21],[13,16,19],[13,18,21],[14,15,22],[14,17,19],[4,15,20]]
const spec=new Set, seen=Array(23).fill(false)
for(let a=0;a<23;a++){
 assert(G[a].length===(a===4?4:3))
 assert(new Set(G[a]).size===G[a].length)
 for(const w of G[a])assert(w!==a&&G[w].includes(a))
 function verify(u,d){
   seen[u]=true
   for(const v of G[u]){
     if(v===a&&d>=2)spec.add(d+1)
     if(v>a&&!seen[v])verify(v,d+1)
   }
   seen[u]=false
 }
 verify(a,0)
}
console.log('witness spectrum',Array.from(spec).sort((a,b)=>a-b))
for(const k of [4,9,10])assert(!spec.has(k))
const g=Array.from({length:23},()=>[])
function add(u,v){g[u].push(v);g[v].push(u)}
function del(u,v){g[u].pop();g[v].pop()}
const order=new Int32Array(23),bad=Array.from({length:70},()=>new Float64Array(23))
function iso(A,B){
 const m=Array(23).fill(-1),b=Array(23).fill(-1)
 function dfs(k){
   if(k===23)return true
   let x=-1,v=-1
   for(let i=0;i<23;i++)if(m[i]<0){
     const f=A[i].length+10*A[i].filter(z=>m[z]>=0).length
     if(f>v){x=i;v=f}
   }
   for(let y=0;y<23;y++)if(b[y]<0&&A[x].length===B[y].length&&A[x].every(u=>m[u]<0||B[y].includes(m[u]))&&B[y].every(u=>b[u]<0||A[x].includes(b[u]))){
     m[x]=y;b[y]=x
     if(dfs(k+1))return true
     m[x]=b[y]=-1
   }
   return false
 }
 return dfs(0)
}
function freeEdges(A){
 let E=[]
 for(let i=0;i<23;i++){
   const ok=Array(23).fill(true)
   function go(v,k,m){
     if(k===1||k===3||k===8||k===9)ok[v]=false
     if(k===9)return
     for(const u of A[v])if(!(m>>u&1))go(u,k+1,m|1<<u)
   }
   go(i,0,1<<i)
   for(let j=i+1;j<23;j++)if(ok[j])E.push([i,j])
 }
 return E
}
assert.deepEqual(freeEdges(G),[])
const policy=Number(process.argv[2]??3)
let calls=0, leaves=0
assert(Number.isInteger(policy)&&policy>=0&&policy<=3)
function scan(u,d,B,id){
 seen[u]=true
 for(let i=0;i<g[u].length;i++){
   const v=g[u][i]
   if(seen[v])continue
   if(d===0||d===2||d===7||d===8)B[v]=id
   if(d<8)scan(v,d+1,B,id)
 }
 seen[u]=false
}
function extend(u,n,lo){
 const t=++calls
 if(u===n){assert.equal(n,23);assert(iso(g,G));leaves++;return}
 if(g[u].length>=3){order[u]=lo;extend(u+1,n,1);return}
 if(lo<n){
   const B=bad[u*3+g[u].length]
   scan(u,0,B,t)
   let last=-1
   for(let v=lo;v<n;v++){
     if(v===u||B[v]===t||((policy&1)&&v<u&&order[v]>u))continue
     if((policy&2)&&v>u&&g[v].length===1){if(last===g[v][0])continue;last=g[v][0]}
     add(u,v);extend(u,n,v+1);del(u,v)
   }
 }
 if(n<23){add(u,n);extend(u,n+1,n+1);del(u,n)}
}
for(let i=1;i<4;i++)add(0,i)
extend(1,4,1)
assert(leaves>0);console.log(JSON.stringify({policy,calls,leaves}))
