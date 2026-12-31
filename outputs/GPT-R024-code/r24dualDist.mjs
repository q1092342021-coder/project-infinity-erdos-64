// K-endpoint bounds used by the larger disjoint balls. Node.js 24.
import assert from 'node:assert/strict'
const V=Array.from({length:32},(_,i)=>i),g=V.map(j=>[(j+31)%32,(j+1)%32])
g.push([],[])
for(const w of V)if(w%4===2){
 let b=w%8===2?32:33; g[w].push(b);g[b].push(w)
}
const ports=V.filter(v=>v%4!==2)
const paths=Array.from({length:34},()=>Array.from({length:34},()=>new Set()))
for(const a of ports){
 const used=[];used[a]=true
 function all(x,k){
   if(x!==a)paths[a][x].add(k)
   for(const y of g[x])if(!used[y]){used[y]=true;all(y,k+1);used[y]=false}
 }
 all(a,0)
}

// Possible lengths in H of the paths between the outside neighbours.
function first(a,b){
 for(let k=(a+b)%2;k<=32;k+=2){
   if(![4,8,16,32,64].some(v=>paths[a][b].has(v-k-2)))return k
 }
 return Infinity
}
const W=V.filter(x=>x%4===0),D=V.filter(x=>x%2===1)
for(const w of W){
 for(const v of W)if(v!==w){
   for(let k=0;k<22;k+=2){
     if(k===12&&Math.abs(v-w)===16)continue
     assert([4,8,16,32,64].some(L=>paths[w][v].has(L-k-2)))
   }
   assert(first(w+1,v+1)>=24)
   assert(first(w,v+1)>=21)
   if(Math.abs(w-v)===16)assert(first(w,v+1)>=27)
 }
 for(const b of D){
   assert(first(w,b)>=7)
   if(!g[w].includes(b))assert(first(w,b)>=21)
 }
 assert.deepEqual(D.filter(b=>b!==w+1&&first(w+1,b)<=4).sort((a,b)=>a-b),
   [(w+31)%32,(w+23)%32].sort((a,b)=>a-b))
}
for(const [a,set] of [[0,W.slice(1)],[0,D],[1,D.slice(1)]])console.log(a,set.map(b=>first(a,b)).join(','))
