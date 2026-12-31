// Enumerate bipartite graphs containing a fixed 10-cycle. Black 0
// is e. White 5 and 6 are off the cycle. White 7 is the optional q.
import assert from 'node:assert/strict'
const pop=Array.from({length:256},(_,i)=>i.toString(2).replaceAll('0','').length)
const A=Array(5),B=Array(8)
function unique(){
 let tours=0
 function walk(x,black,white){
   for(let Z=A[x]&~white;Z&&tours<3;Z&=Z-1){
     const b=Z&-Z,w=31-Math.clz32(b)
     if(!black&&(B[w]&1))tours++
     for(let Y=B[w]&black;Y&&tours<3;Y&=Y-1){
       const y=Y&-Y
       walk(31-Math.clz32(y),black^y,white|b)
     }
   }
 }
 walk(0,30,0)
 assert(tours>=2)
 return tours===2
}
function audit(S,h){
 h.total++
 B.fill(0)
 let odd=0
 for(let x=0;x<5;x++){
   odd^=A[x]
   for(let w=0;w<7;w++)if(A[x]>>w&1)B[w]|=1<<x
 }
 assert(!(odd&96))
 if(!unique())return
 h.unique++
 B[7]=S
 for(let x=0;x<5;x++)if(S>>x&1)A[x]|=128
 const ok=unique()
 for(let x=0;x<5;x++)A[x]&=127
 B[7]=0
 if(!ok)return
 h.eligible++
 if(pop[A[0]]>2)h.high++
 const ways=Array(5).fill(0)
 function visit(x,black,white){
   for(let Z=A[x]&~white;Z;Z&=Z-1){
     const b=Z&-Z,w=31-Math.clz32(b)
     if(!black&&w<5){
       const miss=127&~(white|b),U=miss&A[0]
       if(!(miss&odd&~A[0])&&U&&(!(odd&U)||(odd&U)===U))ways[w]++
     }
     for(let Y=B[w]&black;Y;Y&=Y-1){
       const y=Y&-Y
       visit(31-Math.clz32(y),black^y,white|b)
     }
   }
 }
 for(let x=1;x<=4;x++)if(S>>x&1)visit(x,30^(1<<x),0)
 assert(ways.every(t=>t%2),JSON.stringify({A,S,ways}))
}
for(const size of [1,3]){
 const h={size,total:0,unique:0,eligible:0,high:0}
 for(let S=2;S<32;S+=2)if(pop[S]===size){
   for(let t=0;t<32;t++)if(pop[t]%2===0)
    for(let u=0;u<32;u++)if(pop[u]%2===0){
      const choices=A.map(()=>[])
      for(let x=0;x<5;x++){
        const ring=1<<x|1<<((x+4)%5),extra=(t>>x&1)*32+(u>>x&1)*64
        const deg=x===0||(S>>x&1)?0:1
        choices[x]=[]
        for(let m=0;m<32;m++)if((m&ring)===ring&&pop[m|extra]%2===deg)choices[x].push(m|extra)
      }
      function rec(i){
        if(i===5)return audit(S,h)
        for(const m of choices[i]){A[i]=m;rec(i+1)}
      }
      rec(0)
    }
 }
 console.log(JSON.stringify(h))
}
