// Search for failures of stronger path assertions. Root the distinguished cycle.
import assert from 'node:assert/strict'
const range=n=>Array.from({length:n},(_,i)=>i)
function scan(k,extra,four=false){
 const white=range(k+extra),B=range(k),W=white.map(()=>[])
 const N=B.map(i=>[i,(i+1)%k])
 for(const i of B)for(const j of N[i])W[j].push(i)
 let built=0,unique=0,noShorter=0,failure=null
 let e,a,b=-1,qualified=0,failed4=null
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
    if(2*extra>k-3-Number(four)||k-i<missing)return
    if(i===k){
       built++
       if(!uniqueCycle())return
       unique++
       const paths=countPaths()
       if(W[e].length>3&&W[(e+1)%k].length>3)return
       qualified++
       if(!four)assert(paths[k-1]>0&&paths[k-2]>0,JSON.stringify({N,e,a,paths}))
       if(!paths[k-2]&&!failed4)failed4={N:N.map(L=>L.slice()),e,a,b,paths}

       if(!paths[k-3]){
          noShorter++
          if(!failure)failure={e,N:N.map(L=>L.slice()),paths}
       }
       return
    }
    if(i===0||i===e||i===a||i===b)return build(i+1,missing)
    for(const j of white){
       const outside=j>=k
       if(W[j].length>=(outside?2:4)||N[i].includes(j))continue
       if(W[j].some(t=>N[t].some(v=>N[i].includes(v))))continue
       W[j].push(i);N[i].push(j)
       build(i+1,missing-Number(outside))
       W[j].pop();N[i].pop()
    }
 }

 for(e=1;e<=Math.floor(k/2);e++)for(a=1;a<k;a++)if(e!==a){
   if(!four)build(0,extra*2)
   else for(b=a+1;b<k;b++)if(b!==e)build(0,extra*2)
 }
 const result={k,extra,four,built,unique,qualified,noShorter,failure,failed4}
 console.log(JSON.stringify(result))
 return result
}
const result=[]
for(let k=6;k<=9;k++)for(let j=0;j<=(k<=7?2:k===8?1:0);j++)result.push(scan(k,j))
assert.deepEqual(['built','unique','qualified','noShorter'].map(t=>result.reduce((s,r)=>s+r[t],0)),[41588,14966,14561,13])
assert.deepEqual(result[1].failure.paths,[0,1,1,0,1,1])
assert.deepEqual(scan(6,0,true).failed4.paths,[0,1,0,3,0,1])
