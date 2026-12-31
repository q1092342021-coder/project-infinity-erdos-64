// A length-129 two-route replacement for a shared edge, with an explicit mixed 16-cycle defect.
import assert from 'node:assert/strict'
const A=Array.from({length:65},(_,i)=>i)
const B=[0,52,36,49,61,12,38,14,48,35,29,13,9,23,37,7,57,4,40,24,10,62,56,21,19,50,30,54,42,22,59,53,41,27,11,47,43,15,20,28,6,17,46,32,25,16,63,31,58,5,60,26,45,51,44,3,39,18,1,33,55,2,34,8,64]
const g=Array.from({length:130},()=>[])
function connect(a,b){
 assert(a%2!==b%2&&!g[a].includes(b))
 g[a].push(b);g[b].push(a)
}
for(const i of A)connect(2*i,2*i+1)
for(const p of [A,B]){
 assert.deepEqual(p.slice().sort((a,b)=>a-b),A)
 assert.equal(p[0],0); assert.equal(p.at(-1),64)
 for(let i=1;i<=64;i++)connect(2*p[i-1]+1,2*p[i])
}
const d=Array(130).fill(-1), q=[0];d[0]=0
for(const x of q)for(const y of g[x])if(d[y]<0){d[y]=1+d[x];q.push(y)}
assert.equal(d[129],11)
let n16=0,witness
const path=[],used=new Uint8Array(130)
function dfs(x,s){
 path.push(x);used[x]=1
 for(const y of g[x]){
   if(y===s){
     assert(path.length!==4&&path.length!==8)
     if(path.length===16&&path[1]<path[15]){n16++;witness??=path.slice()}
   }
   if(path.length<16&&y>s&&!used[y])dfs(y,s)
 }
 path.pop();used[x]=0
}
for(let x=0;x<130;x++){
 assert.equal(g[x].length,x===0||x===129?1:3)
 dfs(x,x)
}
assert(n16>0)
console.log(JSON.stringify({distance:d[129],n16,witness}))
