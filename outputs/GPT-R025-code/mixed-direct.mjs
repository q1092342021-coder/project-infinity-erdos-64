// Search for failures of stronger path assertions. Root the distinguished cycle.
import assert from 'node:assert/strict'
const range=n=>Array.from({length:n},(_,i)=>i)
function scan(k,extra){
 const white=range(k+extra),B=range(k),W=white.map(()=>[])
 const N=B.map(i=>[i,(i+1)%k])
 for(const i of B)for(const j of N[i])W[j].push(i)
 let built=0,unique=0,noShorter=0,failure=null
 let e,a,qualified=0,failed4=null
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
 function build(i,missing){
    if(2*extra>k-3||k-i<missing)return
    if(i===k){
       built++
       if(!uniqueCycle())return
       unique++
       const missed=[]
       for(const t of range(k))if(t>=2&&W[t].length<=3){
          function find(b,u,w,r){
            if(!r)return N[b].includes(t)
            for(const v of N[b])if(!(w>>v&1))for(const x of W[v])if(!(u>>x&1)&&find(x,u|1<<x,w|1<<v,r-1))return true
            return false
          }
          qualified++
          if(!find(0,1,1<<t,k-2)){
             noShorter++
             if(!failure)failure={e,a,N:N.map(S=>S.slice()),t}
             missed.push(t)
          }
       }
       if(missed.length>1&&!failed4)failed4={e,a,N:N.map(S=>S.slice()),missed}
       return
    }
    if(i===0||i===e||i===a)return build(i+1,missing)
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
   build(0,extra*2)
 }
 const result={k,extra,built,unique,qualified,noShorter,failure,failed4}
 console.log(JSON.stringify(result))
 return result
}

const result=[]
for(let k=6;k<=9;k++)for(let j=0;j<=(k<=7?2:k===8?1:0);j++)result.push(scan(k,j))
for(const key of ['built','unique','qualified','noShorter'])console.log(key,result.reduce((s,r)=>s+r[key],0))
assert(result.every(r=>!r.failed4))
const ex=result[1].failure
assert.equal(ex.t,4)
const N=ex.N
// Directly list lengths from b0 to w4 in the displayed graph.
const lengths=new Set()
function dfs(b,used,v){
 for(const w of N[b])if(!v.includes(w)){
    if(w===4)lengths.add(2*v.length+1)
    else for(const x of range(6))if(!used.includes(x)&&N[x].includes(w)){
       dfs(x,used.concat(x),v.concat(w))
    }
 }
}
dfs(0,[0],[])
console.log('example lengths',[...lengths].sort((a,b)=>a-b))
assert.deepEqual(['built','unique','qualified','noShorter'].map(key=>result.reduce((s,r)=>s+r[key],0)),[41588,14966,94278,111])
assert.deepEqual([...lengths].sort((a,b)=>a-b),[3,5,7,11])
