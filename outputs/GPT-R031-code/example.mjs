// Control for the sharp bound with eleven two-step detours.
import assert from 'node:assert/strict'
const adj=Array.from({length:75},()=>[])
function link(x,y){
 assert(x>=0&&x<32&&y>=32&&y<75&&!adj[x].includes(y))
 adj[x].push(y);adj[y].push(x)
}
for(let i=0;i<32;i++){
 link(i,32+i);link((i+1)%32,32+i)
}
const pairs=[[0,2],[1,5],[3,7],[8,10],[9,13],[11,15],
 [16,18],[17,21],[19,23],[24,26],[25,29]]
assert.equal(new Set(pairs.flat()).size,22)
pairs.forEach(([a,b],i)=>{link(a,64+i);link(b,64+i)})
for(const i of [4,12,20])link(i,32+i+2)
link(28,32+25)
assert(adj.every(A=>A.length===2||A.length===3))
const marked=new Uint8Array(75),hist={}
function visit(lo,v,n){
 marked[v]=1
 for(const w of adj[v]){
   if(w===lo&&n>2)hist[n]=(hist[n]??0)+1
   if(n<32&&w>lo&&!marked[w])visit(lo,w,n+1)
 }
 marked[v]=0
}
for(let i=0;i<32;i++)visit(i,i,1)
for(const i of Object.keys(hist))hist[i]/=2
for(const d of [4,8,16,32])assert.equal(hist[d],undefined)
console.log('11+4 cycles up to length 32',hist)
