// Control for the sharp bound with twelve two-step detours.
import assert from 'node:assert/strict'
const adj=Array.from({length:76},()=>[])
function link(x,y){
 assert(x>=0&&x<32&&y>=32&&y<76&&!adj[x].includes(y))
 adj[x].push(y);adj[y].push(x)
}
for(let i=0;i<32;i++){
 link(i,32+i);link((i+1)%32,32+i)
}
const pairs=[[0,2],[1,5],[4,6],[7,9],[8,12],[10,14],
 [15,17],[16,20],[18,22],[23,25],[24,28],[26,30]]
assert.equal(new Set(pairs.flat()).size,24)
pairs.forEach(([a,b],i)=>{link(a,64+i);link(b,64+i)})
for(const i of [11,19,27])link(i,32+i+2)
assert(adj.every(A=>A.length===2||A.length===3))
const marked=new Uint8Array(76),hist={}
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
assert.deepEqual(hist,{6:11,10:7,12:14,14:10})
console.log('12+3 cycles up to length 32',hist)
