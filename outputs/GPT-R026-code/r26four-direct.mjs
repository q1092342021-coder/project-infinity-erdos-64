// Search for failures of stronger path assertions. Root the distinguished cycle.
import assert from 'node:assert/strict'
const range=n=>Array.from({length:n},(_,i)=>i)
const masks=['111000','322000','221100','312100','213100','312200','221210','231220']
function scan(k,extra,c4free){
 const white=range(k+extra),B=range(k),W=white.map(()=>[])
 const N=B.map(i=>[i,(i+1)%k])
 for(const i of B)for(const j of N[i])W[j].push(i)
 let built=0,unique=0,noTriple=0,failure=null
 let e,a,b=-1,qualified=0
 function uniqueCycle(){
   let seen=0
   // Degree two at black 0, so fix its first white vertex to 0.
   function rec(x,u,w,n){
      if(n===k){if(N[x].includes(1))seen++;return}
      for(const y of N[x])if(y!==1&&!(w>>y&1)&&(!w?y===0:true))
         for(const z of W[y])if(!(u>>z&1)){
            rec(z,u|1<<z,w|1<<y,n+1)
            if(seen>=2)return
         }
   }
   rec(0,1,0,1)
   return seen===1
 }
 function countPaths(i,e){
   const counts=range(k).map(()=>0)
   function rec(x,u,w,n){
      if(x===e){counts[n]++;return}
      for(const y of N[x])if(!(w>>y&1))
         for(const z of W[y])if(!(u>>z&1))rec(z,u|1<<z,w|1<<y,n+1)
   }
   rec(i,1<<i,0,0)
   return counts
 }
 function build(i,missing){
    if(2*extra>k-4||k-i<missing)return
    if(i===k){
       built++
       if(!uniqueCycle())return
       unique++
       const D=[0,e,a,b],L=Array.from({length:k},()=>Array(k).fill(0))
       for(let j=0;j<4;j++)for(let i=0;i<j;i++){
          const counts=countPaths(D[i],D[j])
          L[D[i]][D[j]]=L[D[j]][D[i]]=Number(counts[k-2]>0)+2*Number(counts[k-3]>0)
       }
       for(const t of D){
          if(W[t].length>3&&W[(t+1)%k].length>3)continue
          qualified++
          const others=D.filter(x=>x!==t)
          for(const y of others)for(const u of others)if(u!==y){
             const v=others.find(x=>x!==u&&x!==y)
             const available=[L[t][y],L[t][u],L[t][v],L[y][u],L[y][v],L[u][v]]
             for(const m of masks)assert(available.some((x,i)=>x&Number(m[i])))
          }
       }
       if(D.some(t=>D.every(x=>D.every(y=>x===t||y===t||!(L[x][y]&1))))){
          noTriple++
          if(!failure)failure={D,N:N.map(S=>S.join('')),L}
       }
       return
    }
    if(i===0||i===e||i===a||i===b)return build(i+1,missing)
    for(const j of white){
       const outside=j>=k
       if(W[j].length>=(outside?2:k)||N[i].includes(j))continue
       if(c4free&&W[j].some(t=>N[t].some(v=>N[i].includes(v))))continue
       W[j].push(i);N[i].push(j)
       build(i+1,missing-Number(outside))
       W[j].pop();N[i].pop()
    }
 }

 for(e=1;e<k;e++)for(a=e+1;a<k;a++){

   for(b=a+1;b<k;b++)build(0,extra*2)
 }
 const result={k,extra,c4free,built,unique,qualified,noTriple,failure}
 console.log(JSON.stringify(result))
 return result
}
const all=[]
for(const free of [false,true])for(let k=6;k<=(free?9:7);k++)
  for(let j=0;2*j<=k-4;j++)all.push(scan(k,j,free))
for(const f of [false,true])console.log(f,['built','unique','qualified','noTriple'].map(t=>all.filter(r=>r.c4free===f).reduce((s,r)=>s+r[t],0)))
