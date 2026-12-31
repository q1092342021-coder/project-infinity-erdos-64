// Direct search using no auxiliary rows. Root e=0 with consecutive vertices
// black k−1, white 0, black 0, white 1 along the distinguished cycle.
import assert from 'node:assert/strict'
import {profiles} from './five-filter.mjs'
const range=n=>Array.from({length:n},(_,i)=>i)
const targets=[]
function order(P,R){
  if(R.length){
    for(const t of R)order([...P,t],R.filter(q=>q!==t))
    return
  }
  for(const code of profiles){
    let m=0,j=0
    for(let u=0;u<4;u++)for(let v=u+1;v<5;v++){
      const i=Math.min(P[u],P[v]),h=Math.max(P[u],P[v])
      m|=Number(code[j++])<<(2*(h*(h-1)/2+i))
    }
    targets.push({m,code,order:P})
  }
}
order([0],[1,2,3,4])
assert.equal(targets.length,192)
function search(k,extra){
 const B=range(k),W=range(k+extra),N=B.map(i=>[i,(i+1)%k]),A=W.map(()=>[])
 for(const u of B)for(const w of N[u])A[w].push(u)
 let D=[0],built=0,unique=0,adjacent=0,checks=0
 function uniqueCycle(){
   // Every black-covering cycle uses both edges at black vertex 0.
   let count=0
   function walk(u,b,w,n){
     if(n===k){if(N[u].includes(1))count++;return}
     for(const t of N[u])if(!(w>>t&1)&&t!==1&&(u!==0||t===0)){
       for(const v of A[t])if(!(b>>v&1)){
         walk(v,b|1<<v,w|1<<t,n+1)
         if(count>1)return
       }
     }
   }
   walk(0,1,0,1)
   return count===1
 }
 function foundPaths(){
   let mask=0
   for(let i=0;i<4;i++){
      function walk(u,b,w,n){
        if(n===k-2||n===k-3){
           const h=D.indexOf(u)
           if(h>i)mask|=(n===k-2?1:2)<<(2*(h*(h-1)/2+i))
        }
        if(n===k-2)return
        for(const t of N[u])if(!(w>>t&1))
           for(const v of A[t])if(!(b>>v&1))walk(v,b|1<<v,w|1<<t,n+1)
      }
      walk(D[i],1<<D[i],0,0)
   }
   return mask
 }
 function inspect(){
    built++
    if(!uniqueCycle())return
    unique++
    const adj=D[4]===k-1
    if(adj)adjacent++
    const reach=foundPaths()
    for(const target of targets){
       checks++
       if(!(target.m&reach))throw Error(JSON.stringify({k,extra,N,D,target}))
    }
 }
 function addEdges(i,needed){
    if(k-i<needed)return
    if(i===k){if(!needed)inspect();return}
    if(D.includes(i))return addEdges(i+1,needed)
    for(const w of W){
       if(N[i].includes(w)||w===0&&A[w].length>=3||w>=k&&A[w].length>=2)continue
       A[w].push(i);N[i].push(w)
       addEdges(i+1,needed-Number(w>=k))
       N[i].pop();A[w].pop()
    }
 }
 function choose(lo){
    if(D.length===5){addEdges(1,2*extra);return}
    for(let v=lo;v<k;v++){
       D.push(v);choose(v+1);D.pop()
    }
 }
 choose(1)
 const result={k,extra,built,unique,adjacent,checks}
 console.log(JSON.stringify(result))
 return result
}
const totals=[0,0,0,0]
for(let k=6;k<=9;k++){
  for(let j=0;2*j<=k-5;j++){
    const r=search(k,j)
    ;[r.built,r.unique,r.adjacent,r.checks].forEach((s,i)=>totals[i]+=s)
  }
}
assert.deepEqual(totals,[183845,131110,63816,131110*192])
