// Independent simple-path and cycle enumeration in chosen small input families.
// The only data taken from the table checker are the nine resulting identities.
import {identities} from './ports-check.mjs'
import assert from 'node:assert/strict'
const B='eyabo',seq=n=>Array.from({length:n},(_,i)=>i)
const terms=identities.map(({terms})=>terms.map(s=>{
  const [pair,miss]=s.split('/')
  return 32*(5*B.indexOf(pair[0])+B.indexOf(pair[1]))+[...miss].reduce((a,c)=>a+(1<<B.indexOf(c)),0)
}))
function run(k,w){
 const N=seq(k).map(()=>[]),M=seq(w).map(()=>[])
 const pairs=seq(w).flatMap(i=>seq(i).map(j=>[j,i]))
 const P=new Uint8Array(800)
 let inputs=0,one=0,several=0,odd=0
 function inspect(){
   inputs++
   P.fill(0)
   let cycles=0,white=0
   for(let i=0;i<w;i++)if(M[i].length%2)white|=1<<i
   const all=(1<<k)-1
   function cover(v,b,c){
      if(b===all){
         if(N[v].includes(N[0][1])&&!(white&~c))cycles++
         return
      }
      for(const x of N[v])if(!(c>>x&1)){
         for(const y of M[x])if(!(b>>y&1))cover(y,b|1<<y,c|1<<x)
      }
   }
   // Fix exactly one direction from black 0 and reserve the return white.
   const [a,z]=N[0]
   for(const y of M[a])if(y!==0)cover(y,1|1<<y,(1<<a)|(1<<z))
   if(cycles===1)one++
   if(cycles>1)several++
   odd+=cycles&1
   for(let u=0;u<4;u++){
      function walk(v,b,c){
         const missing=all^b
         if(v>u&&v<5&&missing<32&&!(white&~c))P[32*(5*u+v)+missing]^=1
         for(const x of N[v])if(!(c>>x&1)){
            for(const y of M[x])if(!(b>>y&1))walk(y,b|1<<y,c|1<<x)
         }
      }
      walk(u,1<<u,0)
   }
   for(const S of terms)assert.equal(S.reduce((v,t)=>v^P[t],0),cycles%2)
 }
 function add(i,L,next){
   N[i]=L
   for(const t of L)M[t].push(i)
   next()
   for(const t of L)M[t].pop()
 }
 function choose(i,start){
   if(i<5){
      for(let t=start;t<pairs.length;t++)add(i,pairs[t],()=>choose(i+1,t))
   }else if(k===5)inspect()
   else for(let m=1;m<2**w;m++){
      const L=seq(w).filter(t=>m>>t&1)
      if(L.length%2)add(5,L,inspect)
   }
 }
 if(k<=6)choose(0,0)
 else {
   let seed=2001
   function next(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed>>>12}
   function complete(i){
      if(i===k){inspect();return}
      const L=[i,(i+1)%k]
      if(i>=5){
         const A=seq(w).filter(y=>!L.includes(y))
         for(let j=0;j<3;j++){
            const t=j+next()%(A.length-j)
            ;[A[j],A[t]]=[A[t],A[j]]
         }
         L.push(...A.slice(0,next()%2?3:1))
      }
      add(i,L,()=>complete(i+1))
   }
   for(let j=0;j<10000;j++)complete(0)
 }
 const result={k,w,inputs,one,several,odd,checks:inputs*terms.length}
 console.log(JSON.stringify(result))
 return result
}
const runs=[run(5,5),run(5,6),run(5,7),run(6,6),run(8,10)]
assert.deepEqual(runs.map(({inputs,one,several,odd})=>[inputs,one,several,odd]),
  [[2002,12,0,12],[11628,72,0,72],[53130,252,0,252],[372096,2880,0,2880],[10000,1442,1859,1649]])
assert.equal(runs.reduce((s,t)=>s+t.checks,0),4039704)
