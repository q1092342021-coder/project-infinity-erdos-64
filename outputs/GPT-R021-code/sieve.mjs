// Short R, beta=1, both R-neighbors of h in B. Orient so z-1 is in A.
import assert from 'node:assert/strict'
const range=n=>Array.from({length:n},(_,i)=>i)
const V=range(16),ring=V.map(i=>[i,(i+1)%16])
function* choose(a,k){
 if(k===0){yield [];return}
 for(let i=0;i<=a.length-k;i++)for(const L of choose(a.slice(i+1),k-1))yield [a[i],...L]
}
function* match(E,i=0,M=[]){
 yield M
 for(let j=i;j<E.length;j++)if(E[j].every(t=>!M.flat().includes(t)))yield*match(E,j+1,M.concat([E[j]]))
}
function safe(extra){
 const g=range(17).map(()=>[])
 for(const [a,b] of [...ring,...extra]){g[a].push(b);g[b].push(a)}
 const steps=(x,s,n,seen,special)=>{
   for(const y of g[x]){
     const had=special||x===16||y===16||![1,15].includes(Math.abs(x-y))
     if(s===y&&had&&[4,8,16].includes(n))return false
     if(y>s&&n<16&&!(seen>>y&1)&&!steps(y,s,n+1,seen|1<<y,had))return false
   }
   return true
 }
 return V.every(x=>steps(x,x,1,1<<x,false))
}
const pass=[],counts=[0,0,0,0]
for(let z=2;z<=14;z+=2){
 const black=[...V].filter(i=>i%2)
 for(const A0 of choose(black.filter(i=>i!==1&&i!==15&&i!==z+1),4)){
   if(!A0.includes(z-1))continue
   const A=A0.flatMap(j=>[j,j+(j<z?1:-1)]).filter(x=>x!==z).sort((a,b)=>a-b)
   assert.equal(A.length,7)
   const B=V.filter(x=>x&&x!==z&&!A.includes(x))
   const eligible=V.map(i=>[i,(i+5)%16]).filter(e=>[A,B].some(s=>e.every(x=>s.includes(x))))
   for(const M of match(eligible)){
     const free=s=>s.filter(x=>!(x%2)&&!M.flat().includes(x))
     for(const U of choose(free(A),2))for(const n of [0,1,2])for(const D of choose(free(B),n)){
        counts[0]++
        function odd(s,color,a,b=-1){
          let odd=0
          for(const x of s)if(x%2===color){
             const m=[...ring,...M].filter(e=>e.includes(x)&&e.every(t=>s.includes(t))).length
             odd+=(3-m-(x===a)-(x===b))&1
          }
          return odd>=2
        }
        if(!U.every(x=>odd(A,0,x))||![...D,...Array(2-n).fill(-1)].every(x=>odd(B,0,x)))continue
        counts[1]++
        if(![1,15].every(x=>odd(B,1,x)))continue
        counts[2]++
        
        if(!safe([...M,...U.concat(D).map(x=>[16,x])]))continue
        counts[3]++
        pass.push({z,A,M,U,D})
     }
   }
 }
}
console.log({counts});assert.deepEqual(counts,[3035,237,132,7])
for(const t of pass){
  assert.deepEqual(t.D,[])
  const {z,A,M,U}=t
  if(A[0]===z-7){
     assert.deepEqual(A,range(7).map(k=>z-7+k))
     assert.deepEqual(U,[z-6,z-2])
     assert(M.flat().every(x=>!A.includes(x)))
  }else{
     assert.deepEqual(t,{z:14,A:[3,4,5,6,11,12,13],M:[[6,11],[10,15]],U:[4,12],D:[]})
  }
  console.log(JSON.stringify(t))
}
