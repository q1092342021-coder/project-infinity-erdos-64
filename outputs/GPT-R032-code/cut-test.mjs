// Direct test of the local counting identities by simple path DFS.
// Black indices i are on the fixed cycle with white neighbours i,i+1.
// Columns k,k+1 are the optional white vertices outside that cycle.
import assert from 'node:assert/strict'
const pop=Array.from({length:256},(_,i)=>i.toString(2).replaceAll('0','').length)
const pick=m=>31-Math.clz32(m&-m)
const bits=m=>{const v=[];for(;m;m&=m-1)v.push(pick(m));return v}
function sample(k){
 const B=(1<<k)-1,U=B|(3<<k)
 const A=Array(k),C=Array(k+2)
 const even=Array.from({length:B+1},(_,i)=>i).filter(i=>!(pop[i]&1))
 const h={k,graphs:0,unique:0,segments:0,two:0,repair:0,sparse:0}
 function ring(v,rest,seen){
    let n=0
    for(let a=A[v]&~seen;a;a&=a-1){
       const b=a&-a,i=pick(b)
       if(!rest&&(C[i]&1))n++
       for(let t=rest&C[i];t;t&=t-1)n+=ring(pick(t),rest^(t&-t),seen|b)
       if(n>2)return n
    }
    return n
 }
 // Count paths from a black vertex, allowing the target to have either
 // colour. The visited whites are tracked separately from the black set.
 function ways(start,black,white,must,end,blackEnd){
    function go(v,left,W){
       if(blackEnd&&v===end)return +(!left&&!(must&W))
       let n=0
       for(let z=A[v]&W;z;z&=z-1){
          const i=pick(z),R=W^(1<<i)
          if(!blackEnd&&i===end){n+=+(!left&&!(must&R));continue}
          for(let t=C[i]&left;t;t&=t-1)n+=go(pick(t),left^(t&-t),R)
       }
       return n
    }
    return go(start,black^(1<<start),white)
 }
 function run(){
    h.graphs++
    C.fill(0)
    for(let i=0;i<k;i++)for(let a=A[i];a;a&=a-1)C[pick(a)]|=1<<i
    if(ring(0,B^1,0)!==2)return
    h.unique++
    const originalEven=bits(B).filter(v=>!(pop[A[v]]&1))
    if(k>=5&&originalEven.length===3)for(const a of originalEven){
       for(const step of [-1,1]){
         const x=(a+step+k)%k,w=step<0?a:x
         if(originalEven.includes(x)||pop[C[w]]!==2)continue
         let odd=0
         for(let j=0;j<k+2;j++)if(pop[C[j]]&1)odd|=1<<j
         const values=originalEven.filter(i=>i!==a).map(y=>ways(x,B^(1<<a),U^(1<<w),odd,y,true))
         assert.equal((values[0]+values[1])%2,1);h.sparse++
       }
    }
    for(let a=0;a<k;a++)for(let d=1;d<=k-2;d++){
       const u=a,v=(a+d)%k
       let removed=0,W=U,T=0
       for(let j=0;j<d;j++){
         removed|=1<<((a+j)%k)
         if(j)W^=1<<((a+j)%k)
       }
       for(let i=k;i<k+2;i++)if(pop[C[i]&removed]%2)T|=1<<i
       W^=T
       const K=B^removed,X=W^(1<<u)^(1<<v)
       const D=bits(K).filter(x=>!(pop[A[x]&W]%2))
       let odd=0
       for(let i of bits(X))if(pop[C[i]&K]%2)odd|=1<<i
       const L=D.map(x=>ways(x,K,W^(1<<u),odd,v,false)%2)
       const R=D.map(x=>ways(x,K,W^(1<<v),odd,u,false)%2)
       const P=D.map(x=>D.map(y=>x===y?0:ways(x,K,X,odd,y,true)%2))
       for(let mask=0;mask<1<<D.length;mask++){
          let val=0
          D.forEach((x,i)=>{
            if(mask>>i&1){
              val+=L[i]
              D.forEach((y,j)=>{if(!(mask>>j&1))val+=P[i][j]})
            }else val+=R[i]
          })
          assert.equal(val%2,1)
       }
       h.segments++
       if(D.length===2){
          const must=odd|((pop[C[u]&K]%2===0)?1<<u:0)|((pop[C[v]&K]%2===0)?1<<v:0)
          assert.equal(ways(D[0],K,W,must,D[1],true)%2,1)
          h.two++
       }
       const z=(a+d-1)%k
       if(T&~(A[a]|A[z]))continue
       const F=D.filter(x=>!(A[x]&T))
       assert(F.length)
       for(let m=0;m<1<<F.length;m++){
          let ok=false
          for(let i=0;i<F.length&&!ok;i++){
            const target=m>>i&1?z:a
            if(ways(F[i],K|1<<target,U,0,target,true)){ok=true;break}
            if(m>>i&1)for(let j=0;j<F.length;j++)
              if(!(m>>j&1)&&ways(F[i],K,U,0,F[j],true))ok=true
          }
          assert(ok)
       }
       h.repair++
    }
 }
 let seed=380734
 function rand(){return (seed=(Math.imul(1664525,seed)+1013904223)>>>0)>>>8}
 for(let n=0;n<(k===4?16384:12000);n++){
    let choices=k===4?n>>6:rand()
    for(let x=0;x<k;x++){
       const base=1<<x|1<<((x+1)%k)
       A[x]=base
       for(let t=B^base;t;t&=t-1){
          if(choices&1)A[x]|=t&-t
          choices>>>=1
       }
    }
    for(let j=0;j<2;j++){
       const ext=k===4?even[(n>>(3*j))&7]:n%3===0?0:even[rand()%even.length]
       for(let x of bits(ext))A[x]|=1<<(k+j)
    }
    run()
 }
 console.log(JSON.stringify(h))
}
sample(4);sample(5);sample(6)
