// Check both sides on labelled incidence matrices without imposing uniqueness.
// Rows 0,1,2 represent y,e,u. Row bits represent distinct white neighbours.
import assert from 'node:assert/strict'
const pop=Array.from({length:1<<13},(_,m)=>m.toString(2).split('1').length-1)
const bit=j=>1<<j
function check(rows,m,u=2){
 const n=rows.length,all=bit(n)-1
 const inverse=Array(m).fill(0)
 let T=rows[u]
 rows.forEach((s,i)=>{
    T^=s
    inverse.forEach((_,j)=>{if(s&bit(j))inverse[j]|=bit(i)})
 })
 // Include the assigned first white vertex at e exactly once in each cycle.
 const start=rows[1]&-rows[1]
 let qualifying=0,cycles=0,pairs=0
 function cycle(b,B,W){
   for(let rem=(b===1?start:rows[b])&~W;rem;rem&=rem-1){
      const w=rem&-rem,adj=inverse[31-Math.clz32(w)]
      if(B===all && (adj&2)){
         cycles++
         if(!(T&~(W|w)))qualifying++
      }
      for(let s=adj&~B;s;s&=s-1){
         const next=s&-s
         cycle(31-Math.clz32(next),B|next,W|w)
      }
   }
 }
 const hist={}
 function path(b,B,W){
    if(b===u){
       const len=pop[W]*2
       hist[len]=(hist[len]??0)+1
       if(B===all)for(let unused=rows[u]&~W;unused;unused&=unused-1){
          const X=unused&-unused
          if(!(T&~(W|X)))pairs++
       }
       return
    }
    for(let rem=rows[b]&~W;rem;rem&=rem-1){
       const w=rem&-rem
       for(let s=inverse[31-Math.clz32(w)]&~B;s;s&=s-1){
          const next=s&-s
          path(31-Math.clz32(next),B|next,W|w)
       }
    }
 }
 cycle(1,2,0)
 path(0,1,0)
 assert.equal(qualifying%2,pairs%2)
 return {cycles,qualifying,pairs,hist}
}
for(const [n,m] of [[3,3],[3,4],[3,5],[3,6],[4,4],[4,5]]){
 const rows=[],masks=Array.from({length:bit(m)},(_,i)=>i)
 const sets=[masks.filter(x=>pop[x]%2===0),masks.filter(x=>pop[x]===2),masks.filter(x=>pop[x]%2===1)]
 let count=0,odd=0
 function gen(i){
   if(i===n){
      const {pairs}=check(rows,m)
      count++;odd+=pairs%2
      return
   }
   for(const x of sets[Math.min(i,2)]){rows[i]=x;gen(i+1)}
 }
 gen(0)
 assert.equal(count,m*(m-1)/2*bit(m-1)**(n-1))
 console.log(JSON.stringify({n,m,count,odd}))
}
const rows='01 12 23A 34C 45A 56B 167 78C 289 09B'.split(' ').map(t=>[...t].reduce((s,d)=>s|bit(parseInt(d,16)),0))
for(let i=0;i<rows.length;i++)for(let j=0;j<i;j++)assert(pop[rows[i]&rows[j]]<=1)
const result=check(rows,13,3)
assert.deepEqual(result,{cycles:1,qualifying:0,pairs:0,hist:{6:2,8:6,10:5,12:6,14:14,16:9}})
console.log(JSON.stringify(result))
