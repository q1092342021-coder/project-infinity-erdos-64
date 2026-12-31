// Enumerate the smallest graphs avoiding 4 and 8. Run with node GPT-R013-four.mjs
import assert from 'node:assert/strict'
const seen=Array(24).fill(false)
const g=Array.from({length:24},()=>[])
function add(u,v){g[u].push(v);g[v].push(u)}
function del(u,v){g[u].pop();g[v].pop()}
const order=new Int32Array(24),bad=Array.from({length:73},()=>new Float64Array(24))
function iso(A,B){
 const m=Array(24).fill(-1),b=Array(24).fill(-1)
 function dfs(k){
   if(k===24)return true
   let x=-1,v=-1
   for(let i=0;i<24;i++)if(m[i]<0){
     const f=A[i].length+10*A[i].filter(z=>m[z]>=0).length
     if(f>v){x=i;v=f}
   }
   for(let y=0;y<24;y++)if(b[y]<0&&A[x].length===B[y].length&&A[x].every(u=>m[u]<0||B[y].includes(m[u]))&&B[y].every(u=>b[u]<0||A[x].includes(b[u]))){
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
 for(let i=0;i<24;i++){
   const ok=Array(24).fill(true)
   function go(v,k,m){
     if(k===1||k===3||k===7)ok[v]=false
     if(k===7)return
     for(const u of A[v])if(!(m>>u&1))go(u,k+1,m|1<<u)
   }
   go(i,0,1<<i)
   for(let j=i+1;j<24;j++)if(ok[j])E.push([i,j])
 }
 return E
}
function examine(A){
 let exc=[],spectra=new Set,tri=0
 for(let i=0;i<24;i++){
   const ok=Array(24).fill(true)
   function go(v,k,m){
     if(k===4||k===8)ok[v]=false
     for(const u of A[v]){
       if(u===i&&k>=2){spectra.add(k+1);if(k===2)tri++}
       if(!(m>>u&1))go(u,k+1,m|1<<u)
     }
   }
   go(i,0,1<<i)
   for(let j=i+1;j<24;j++)if(ok[j])exc.push([i,j,A[i].filter(v=>A[j].includes(v))])
 }
 return {tri:tri/6,exc,spectra:[...spectra].sort((a,b)=>a-b)}
}
const classes=[],counts=[]
const policy=Number(process.argv[2]??3)
assert(Number.isInteger(policy)&&policy>=0&&policy<=3)
let calls=0
function scan(u,d,B,id){
 seen[u]=true
 for(let i=0;i<g[u].length;i++){
   const v=g[u][i]
   if(seen[v])continue
   if(d===0||d===2||d===6)B[v]=id
   if(d<6)scan(v,d+1,B,id)
 }
 seen[u]=false
}
function extend(u,n,lo){
 const t=++calls
  if(u===n){
   assert.equal(n,24)
   const i=classes.findIndex(A=>iso(g,A))
   if(i<0){classes.push(g.map(X=>X.slice()));counts.push(1)}
   else counts[i]++
   return
 }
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
 if(n<24){add(u,n);extend(u,n+1,n+1);del(u,n)}
}
for(let i=1;i<4;i++)add(0,i)
extend(1,4,1)
console.log(JSON.stringify({policy,calls}))

assert.equal(classes.length,4)
const triangles=[]
for(let i=0;i<classes.length;i++){
 const A=classes[i]
 for(let a=0;a<24;a++){
   assert.equal(A[a].length,3)
   assert.equal(new Set(A[a]).size,3)
   for(const v of A[a])assert(a!==v&&A[v].includes(a))
 }
 assert.deepEqual(freeEdges(A),[])
 const {exc,spectra,tri}=examine(A)
 triangles.push(tri)
 const spectrum=Array.from({length:22},(_,k)=>k+3).filter(s=>s!==4&&s!==8&&(tri!==4||s!==5))
 assert.deepEqual(spectra,spectrum)
 assert.equal(exc.length,tri===6?1:0)
 for(const [a,b,c] of exc)assert(A[a].includes(b)&&c.length===1)
 console.log(JSON.stringify({tri,exc,spectra,branches:counts[i],graph:A}))
}
assert.deepEqual(triangles.sort((a,b)=>a-b),[3,4,6,7])
