// Check a parity identity for cycles that use the entire black part.
// Enumerate multisets of black neighborhoods, with labeled white vertices.
import assert from 'node:assert/strict'
const bit=i=>1<<i
const pop=Array.from({length:256},(_,x)=>x.toString(2).replaceAll('0','').length)
function enumerate(k,w,profile){
 const all=(1<<w)-1, sets=[]
 for(let x=1;x<=all;x++)if(profile==='all'?pop[x]>=2:pop[x]===3)sets.push(x)
 const row=Array(k),used=Array(k).fill(0), through=Array(k).fill(0)
 let n=0,checks=0,even=0,total=0,unique=0,eligible=0,positive=0,choices=0,isolated=0
 let sample
 // At each black vertex, select the next white and the next unused black.
 // Always start at black 0. Only one direction compares the first white
 // index as less than the last white index.
 let cycles,odd,first,full,save
 function step(b,unseen,free,start,prev){
   if(!unseen){
     for(let T=row[b]&row[0]&free;T;T&=T-1){
       const last=T&-T
       if(start>=last)continue
       used[b]=prev|last;used[0]=start|last
       cycles++
       if(cycles===1){full=all^(free^last);save=used.slice()}
       if(((free^last)&odd)===0)for(let i=0;i<k;i++)through[i]^=used[i]
     }
     return
   }
   for(let T=row[b]&free;T;T&=T-1){
     const z=T&-T
     used[b]=prev|z
     for(let B=unseen;B;B&=B-1){
       const j=31-Math.clz32(B&-B)
       if(row[j]&z)step(j,unseen^bit(j),free^z,start||z,z)
     }
   }
 }
 function test(){
   n++;cycles=0;odd=0;through.fill(0)
   let evens=0,all3=true,union=0
   for(let b=0;b<k;b++){
      union|=row[b];odd^=row[b]
      if(pop[row[b]]<3)all3=false
      if(pop[row[b]]%2===0)evens|=bit(b)
   }
   if(union!==all)isolated++
   step(0,(1<<k)-2,all,0,0)
   total+=cycles
   for(let b=0;b<k;b++)if(!(evens&~bit(b))){
      checks+=pop[row[b]];if(evens)even+=pop[row[b]]
      assert.equal(through[b],0)
   }
   if(!all3)return
   eligible++
   if(cycles)positive++
   if(cycles!==1)return
   unique++
   assert(w>=k+2)
   // Check the third-edge condition for every possible independent choice.
   function examine(i,parity){
     if(i===k){
       choices++
       assert(pop[parity&~full]>=2)
       return
     }
     for(let T=row[i]&~save[i];T;T&=T-1)examine(i+1,parity^(T&-T))
   }
   examine(0,0)
   if(!sample&&union===all)sample=row.slice()
 }
 function gen(i,lo){
    if(i===k)return test()
    for(let j=lo;j<sets.length;j++){row[i]=sets[j];gen(i+1,j)}
 }
 gen(0,0)
 let expected=1
 for(let i=1;i<=k;i++)expected=expected*(sets.length+i-1)/i
 assert.equal(n,Math.round(expected))
 console.log(JSON.stringify({k,w,profile,n,isolated,checks,even,total,eligible,positive,unique,choices,sample}))
}
for(let k=2;k<=4;k++)for(let w=k;w<=k+2;w++)enumerate(k,w,'all')
for(const [k,w] of [[3,6],[4,7],[5,5],[5,6],[5,7]])enumerate(k,w,'cubic')
