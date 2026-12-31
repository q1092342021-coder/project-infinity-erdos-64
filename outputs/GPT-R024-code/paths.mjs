// Search for failures of stronger path assertions. Root the distinguished cycle.
import assert from 'node:assert/strict'
const range=n=>Array.from({length:n},(_,i)=>i)
function scan(k,extra){
 const white=range(k+extra),B=range(k),W=white.map(()=>[])
 const N=B.map(i=>[i,(i+1)%k])
 for(const i of B)for(const j of N[i])W[j].push(i)
 let built=0,unique=0,noShorter=0,failure=null,badAll=0
 const dist=range(k+1).map(()=>0)
 let weak=null,e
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
 function countPaths(){
   const counts=range(k).map(()=>0)
   function rec(x,u,w,n){
      if(x===e){counts[n]++;return}
      for(const y of N[x])if(!(w>>y&1))
         for(const z of W[y])if(!(u>>z&1))rec(z,u|1<<z,w|1<<y,n+1)
   }
   rec(0,1,0,0)
   return counts
 }
 function build(i,missing){
    if(2*extra>k-2||k-i<missing)return
    if(i===k){
       built++
       if(!uniqueCycle())return
       unique++;dist[e]++
       const paths=countPaths()
       assert(paths[k-1]>0&&paths[k-2]>0,JSON.stringify({N,e,paths}))
       if(paths.slice(2).some(c=>c===0)){badAll++;if(!weak)weak={e,N:N.map(L=>L.slice()),paths}}
       if(!paths[k-3]){
          noShorter++
          if(!failure)failure={e,N:N.map(L=>L.slice()),paths}
       }
       return
    }
    if(i===0||i===e)return build(i+1,missing)
    for(const j of white){
       const outside=j>=k
       if(W[j].length>=(outside?2:4)||N[i].includes(j))continue
       W[j].push(i);N[i].push(j)
       build(i+1,missing-Number(outside))
       W[j].pop();N[i].pop()
    }
 }
 for(e=1;e<=Math.floor(k/2);e++)build(0,extra*2)
 const result={k,extra,built,unique,noShorter,badAll,failure,dist}
 console.log(JSON.stringify(result))
 if(weak&&process.argv.includes("--detail"))console.log(JSON.stringify(weak))
 return result
}
for(let k=6;k<=(process.argv.includes("--large")?9:8);k++)for(let j=0;j<=(k<=7?2:k===8?1:0);j++)scan(k,j)
