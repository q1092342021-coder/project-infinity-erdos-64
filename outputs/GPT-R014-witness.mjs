import assert from 'node:assert/strict'
const samples=[
[[0,1],[0,2],[0,3,4],[0,5,6],[1,3,7],[1,4,8],[2,5,9],[2,6,10],[3,11,12],[4,13,14],[5,15,16],[6,17,18],[7,11,15],[7,12,19],[8,13,17],[8,18,20],[9,14,16],[9,15,20],[10,12,21],[10,18,19],[11,17,20],[13,16,21],[14,19,21]],
[[0,1],[0,2,3],[0,4,5],[0,6,7],[1,2,8],[1,3,9],[2,10,11],[3,12,13],[4,6],[4,14,15],[5,14,16],[5,15,17],[6,18,19],[7,18,20],[7,19,21],[8,10,14],[8,11,18],[9,12,17],[9,13,21],[10,16,21],[11,17,20],[12,15,20],[13,16,19]],
[[0,1,2],[0,3,4],[0,5,6],[0,7,8],[1,3,5],[2,7,9],[2,8,10],[3,11,12],[4,11,13],[5,14,15],[6,14,16],[6,15,17],[7,18,19],[8,20,21],[9,12,18],[9,14,19],[10,15,20],[10,21,22],[11,17,18],[12,17,20],[13,3,22],[13,16,21],[16,19,22]]
]
for(const [iSample,blocks] of samples.entries()){
 const m=1+Math.max(...blocks.flat()),n=m+blocks.length
 const V=Array.from({length:n},(_,i)=>i),g=V.map(()=>[])
 for(const [i,X] of blocks.entries()){
   assert.equal(X.length,new Set(X).size)
   for(const x of X){
     assert(0<=x&&x<m)
     g[x].push(m+i);g[m+i].push(x)
   }
 }
 const D=V.filter(x=>g[x].length===2),over=V.filter(x=>g[x].length>3)
 assert(V.every(x=>g[x].length>=2))
 assert.equal(D.length,2)
 const [u,v]=D
 assert((u<m)===(v<m))
 const dist=V.map(()=>Infinity)
 dist[u]=0
 const q=[u]
 for(const x of q)for(const y of g[x])if(dist[y]===Infinity){dist[y]=dist[x]+1;q.push(y)}
 assert.equal(q.length,n)
 const outer=[...g[u],...g[v]]
 assert.equal(n,[45,45,46][iSample])
 assert.equal(dist[v],[2,4,4][iSample])
 if(blocks===samples[1]){
   assert.equal(new Set(outer).size,4)
   assert.equal(outer.filter(x=>g[x].length>3).length,1)
 }
 if(n===46){
   assert.equal(new Set(outer).size,4)
   assert(outer.every(x=>g[x].length===3))
 }
 // Explicitly add the odd edge then independently check for 4-,8-cycles.
 g[u].push(v);g[v].push(u)
 assert(g.every(A=>A.length>=3))
 const used=V.map(()=>false),counts=Array(17).fill(0)
 for(const a of V){
   function walk(x,d){
     used[x]=true
     for(const y of g[x]){
       if(y===a&&d>=2)counts[d+1]++
       if(d<15&&y>a&&!used[y])walk(y,d+1)
     }
     used[x]=false
   }
   walk(a,0)
 }
 assert.equal(counts[4]+counts[8],0)
 assert.equal(counts[16]/2,[2136,2176,2632][iSample])
 console.log(JSON.stringify({n,m,D,over,outer,distance:dist[v],cycles3to16:counts.slice(3).map(k=>k/2),blocks}))
}
