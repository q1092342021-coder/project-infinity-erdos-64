// Four labelled paths, three junctions m,s,t. Enumerate incidence only.
// Switch at m and exactly one of s,t. There may also be a visit to the
// third vertex, using its two edges on just one of the shores.
import assert from 'node:assert/strict'
const pop=Array.from({length:16},(_,i)=>i.toString(2).split('1').length-1)
const patterns=Array.from({length:16},(_,i)=>i).filter(i=>pop[i]===2)
const split=patterns.flatMap(l=>patterns.map(r=>[l,15^l,r,15^r]))
const bounded=a=>a.every(x=>x&&pop[x]<=2)
const compatible=(a,b)=>a.every(x=>b.every(y=>(x|y)!==15))
const totals=[]
for(let n=0;n<=2;n++){
   // First n switch at s, all remaining at t.
   const s=[0,0,0,0],t=[0,0,0,0]
   const hist={};let count=0
   function grow(i){
     if(i===4){
       if(!bounded(s)||!bounded(t)||!compatible(s,t))return
       const visits=q=>q.reduce((a,x)=>a+pop[x],0)/2
       const u=visits(s)-n,v=visits(t)-(4-n)
       for(const m of split){
          if(!compatible(s,m)||!compatible(t,m))continue
          count++
          const key=[u,v,m[0]===m[2]||m[0]===m[3]?'same':'different'].join('/')
          hist[key]=(hist[key]??0)+1
          assert.notEqual(n,1)
          if(n===2){
             for(const w of [s,t])for(const a of w)assert.equal(pop[a&(w===s?3:12)],1)
             assert(!(u&&v))
             if(u+v)assert(m.every(x=>x===3||x===12))
          }
       }
       return
     }
     const a=i<n?s:t,b=i<n?t:s,bit=1<<i
     for(const j of [0,1])for(const k of [2,3]){
        a[j]|=bit;a[k]|=bit
        grow(i+1)
        for(const q of [0,2]){
           b[q]|=bit;b[q+1]|=bit
           grow(i+1)
           b[q]^=bit;b[q+1]^=bit
        }
        a[j]^=bit;a[k]^=bit
     }
   }
   grow(0)
   totals.push(count)
   console.log(JSON.stringify({n,count,hist}))
}
assert.deepEqual(totals,[4416,0,1344])
console.log(JSON.stringify(totals))
