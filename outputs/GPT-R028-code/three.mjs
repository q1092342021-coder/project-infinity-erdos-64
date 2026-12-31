import assert from 'node:assert/strict'
// N[x] lists white neighbours of black x. Enumerate oriented full-black cycles
// rooted at black zero. Keep just the orientation with first white < last white.
function check(N,m,example=false){
 const n=N.length, all=(1<<n)-1, deg=Array(m).fill(0), W=Array(m).fill(0)
 N.forEach((row,x)=>row.forEach(w=>{deg[w]++;W[w]|=1<<x}))
 const odd=deg.reduce((s,d,i)=>s|((d&1)<<i),0),C=[]
 function step(x,K,S,first){
   for(const y of N[x])if(!(S>>y&1)){
     if(K===all){
       if((W[y]&1)&&first<y)C.push(S|1<<y)
     }else{
       for(let R=W[y]&~K;R;R&=R-1){
         const i=31-Math.clz32(R&-R)
         step(i,K|1<<i,S|1<<y,first<0?y:first)
       }
     }
   }
 }
 step(0,1,0,-1)
 let tests=0,positive=0
 for(const row of N)if(row.length===3)
   for(const a of row)for(const b of row)if(a<b){
      const pair=(1<<a)|(1<<b)
      const t=C.filter(S=> !!(S>>a&1)!==!!(S>>b&1)&&!(odd&~S&~pair)).length
      assert.equal(t%2,0)
      tests++;positive+=Number(t>0)
   }
 const hit=C.length===3&&C.every(S=>!(odd&~S))&&N.every(r=>r.length===3)
 if(hit)assert(deg.every(d=>!d||d===2))
 if(example)assert(hit)
 return [C.length,tests,positive,+hit]
}
function run(n,m,mixed){
 const choices=[]
 for(let a=0;a<m;a++){
   if(mixed)choices.push([a])
   for(let b=a+1;b<m;b++)for(let c=b+1;c<m;c++)choices.push([a,b,c])
 }
 if(mixed&&m===5)choices.push([0,1,2,3,4])
 const N=[],sums=[0,0,0,0]
 let count=0
 function go(i){
   if(N.length===n){
      const out=check(N,m)
      count++
      out.forEach((k,j)=>sums[j]+=k)
      return
   }
   for(let j=i;j<choices.length;j++){N.push(choices[j]);go(j);N.pop()}
 }
 go(0)
 return [n,m,count,...sums]
}
const batches=[run(2,3,false),run(3,5,true),run(4,5,true),run(4,6,false),run(5,5,true)]
assert.deepEqual(batches,[[2,3,1,3,6,6,1],[3,5,816,920,4590,480,0],[4,5,3876,6945,29070,3030,0],[4,6,8855,14490,106260,13680,30],[5,5,15504,31416,145350,0,0]])
console.log('three',JSON.stringify(batches))
// Build T3, T7, T15 with outward port 0 at the single child. The 2nd
// and 3rd ports of a T7 child give the longer guaranteed interval.
function sample(n){
 let k=0
 const N=Array.from({length:n+1},()=>[]),edges=[]
 function link(i,j){
   const w=edges.length
   N[i].push(w);N[j].push(w);edges.push([i,j])
 }
 function build(t){
    const a=k++
    if(t===1)return [a,a,a]
    const b=build((t-1)/2),c=build((t-1)/2)
    link(a,b[1]);link(b[2],c[1]);link(c[2],a)
    return [a,b[0],c[0]]
 }
 const terminals=build(n)
 for(const x of terminals)link(x,n)
 check(N,edges.length,true)
 const adj=Array.from({length:n},()=>[])
 for(const [i,j] of edges)if(j!==n){adj[i].push(j);adj[j].push(i)}
 let cycleCount=0
 for(let i=0;i<n;i++){
   function scan(x,K,s){
     for(const v of adj[x]){
       if(v===i&&s>=3){assert((s&(s-1))!==0);cycleCount++}
       if(v>i&&!(K>>v&1))scan(v,K|1<<v,s+1)
     }
   }
   scan(i,1<<i,1)
 }
 const data=[]
 for(const i of terminals)for(const j of terminals)if(i<j){
   const paths=Array(n+1).fill(0)
   function grow(v,K,s){
     if(v===j){paths[s]++;return}
     for(const u of adj[v])if(!(K>>u&1))grow(u,K|1<<u,s+1)
   }
   grow(i,1<<i,1)
   assert.equal(paths[n],1)
   const lo=paths.findIndex(x=>x)
   assert(paths.slice(lo).every(x=>x>0))
   // Only the unused terminal is missed and has odd degree in F-z.
   assert.equal(edges.filter(([x,y])=>y===n&&x!==i&&x!==j).length,1)
   data.push(lo)
 }
 assert.deepEqual(data.sort(),({3:[2,2,2],7:[3,3,4],15:[4,4,6]})[n])
 console.log('Passed example',n,cycleCount/2,data)
}
for(const n of [3,7,15])sample(n)
