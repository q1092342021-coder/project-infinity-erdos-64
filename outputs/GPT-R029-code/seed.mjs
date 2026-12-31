// Exclude the three possible seed shapes preventing extension.
// Place the third degree-two point in advance. Grow incidences at the
// least unfinished white point. No orbit or duplicate-leaf pruning.
import assert from 'node:assert/strict'
const N=19
const seeds=[
 [[0,1,2]],
 [[0,2,4],[2,3,5],[3,1,6]],
 [[0,2,4],[2,3,5],[3,1,4]]
]
function census(edges,c){
 const adj=Array.from({length:N},()=>0)
 const who=Array.from({length:N},()=>new Int32Array(N))
 const need=Array.from({length:N},(_,i)=>i<2||i===c?2:3)
 const lowBit=m=>m&-m,index=k=>31-Math.clz32(lowBit(k))
 function flip(a,b,d,label){
    adj[a]^=1<<b|1<<d
    adj[b]^=1<<a|1<<d
    adj[d]^=1<<a|1<<b
    who[a][b]=who[b][a]=who[b][d]=who[d][b]=who[d][a]=who[a][d]=label
 }
 // In a linear triple system a length-six incidence path from a to b
 // is a-b in three projected hops using three distinct labels.
 function clash(a,b){
    if(adj[a]>>b&1)return true
    for(let p=adj[a];p;p&=p-1){
       const i=index(p)
       for(let q=adj[i]&adj[b];q;q&=q-1){
          const j=index(q)
          if(who[a][i]!==who[i][j]&&who[i][j]!==who[j][b]&&who[a][i]!==who[j][b])return true
       }
    }
    return false
 }
 for(const [l,[x,y,z]] of edges.entries()){
   assert(!clash(x,y)&&!clash(x,z)&&!clash(y,z))
   flip(x,y,z,l+1)
   need[x]--;need[y]--;need[z]--
 }
 const seedCount=1+Math.max(...edges.flat())
 // If c is fresh, reserve it as a labelled isolated vertex from the start.
 let nodes=0,found=0
 function search(label,n,first){
    nodes++
    let a=0
    while(a<N&&!need[a])a++
    if(a===N){found++;return}
    if(a>=n)return
    const lo=Math.max(first,a+1)
    if(N-lo<2*need[a])return
    for(let b=lo;b<=Math.min(n,N-2);b++){
       if(!need[b]||clash(a,b))continue
       const t=Math.max(n,b+1)
       for(let d=b+1;d<=Math.min(t,N-1);d++){
         if(!need[d]||clash(a,d)||clash(b,d))continue
         flip(a,b,d,label)
         need[a]--;need[b]--;need[d]--
         search(label+1,Math.max(t,d+1),need[a]?b+1:0)
         need[a]++;need[b]++;need[d]++
         flip(a,b,d,0)
       }
    }
 }
 search(edges.length+1,Math.max(seedCount,c+1),0)
 assert.equal(found,0)
 return nodes
}
const counts=seeds.map(H=>{
 const m=1+Math.max(...H.flat())
 const list=[]
 for(let c=2;c<=m;c++)list.push(census(H,c))
 return list
})
console.log(JSON.stringify(counts))
assert.deepEqual(counts,[[578115,3369083],[169795,142173,282313,334704,248313,2436817],[98173,64247,92821,65450,615158]])
