// Can a 32-cycle have eight arbitrary odd-distance chords without a shorter power cycle?
import assert from 'node:assert/strict'
const n=32, g=Array.from({length:n},(_,i)=>[(i+31)%32,(i+1)%32])
const seen=new Uint8Array(n)
let hits,visits,first,goal,queue=[],classes=new Set(),counts=Array(9).fill(0),sat=0

function saturated(){
 // Identify orbits under rotations and both directions. No exchange of
 // edges outside the fixed original ring is made.
 let key
 for(let k=0;k<n;k++)for(let d of [-1,1]){
   const row=queue.map(([i,j])=>{
     const a=(k+d*i+32)%32,b=(k+d*j+32)%32
     return Math.min(a,b)*32+Math.max(a,b)
   }).sort((a,b)=>a-b).join(',')
   if(key===undefined||row<key)key=row
 }
 if(!classes.has(key)&&process.argv.includes('--emit'))console.log(JSON.stringify(queue))
 classes.add(key)
 for(let i=0;i<30;i++){
   let bad=0
   function dfs(x,d){
     if(d===2||d===6||d===14)bad|=1<<x
     if(d===14)return
     seen[x]=1
     for(let z of g[x])if(!seen[z])dfs(z,d+1)
     seen[x]=0
   }
   dfs(i,0)
   for(let j=i+2;j<32;j+=2){
     assert((bad>>j)&1)
     sat++
   }
 }
}
function forbidden(i){
 let ban=0
 function dfs(x,d){
  if(d===1||d===3||d===7||d===15)ban|=1<<x
  if(d===15)return
  seen[x]=1
  for(const y of g[x])if(!seen[y])dfs(y,d+1)
  seen[x]=0
 }
 dfs(i,0)
 return ban
}
function extend(a,b,shortest){
 visits++;counts[queue.length]++
 if(queue.length===7)saturated()
 if(queue.length===goal){
   hits++
   first??=queue.slice()
   return
 }
 const last=queue.length===0?0:30
 for(let x=a;x<=last;x+=2){
   const bad=forbidden(x)
   for(let y=x===a?b:1;y<(queue.length===0?16:32);y+=2){
     if(bad>>y&1)continue
     let dist=Math.min(Math.abs(x-y),32-Math.abs(x-y))
     if(dist<shortest)continue
     queue.push([x,y])
     g[x].push(y);g[y].push(x)
     extend(x,y+2,shortest||dist)
     g[x].pop();g[y].pop()
     queue.pop()
   }
 }
}
goal=8;visits=hits=0;first=null
extend(0,1,0)
assert.equal(hits,0)
assert.equal(classes.size,134)
assert.equal(sat,534*240)
for(const row of [
 [[0,5],[0,9],[0,13],[0,21],[10,15],[26,3],[30,3]],
 [[0,5],[2,7],[8,27],[10,19],[12,21],[14,23],[16,25]]
]){
 for(let [x,y] of row){
   assert((x+y)%2&&!(forbidden(x)>>y&1))
   g[x].push(y);g[y].push(x)
 }
 for(let [x,y] of row.reverse()){
   assert.equal(g[x].pop(),y);assert.equal(g[y].pop(),x)
 }
}
console.log(JSON.stringify({counts,visits,classes:classes.size,sat}))
