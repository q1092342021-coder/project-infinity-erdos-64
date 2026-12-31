import assert from 'node:assert/strict'
function audit(H,targets){

const n=H.length
const adj=Array.from({length:n+1+Math.max(...H.flat())},()=>[])
for(const [b,S] of H.entries())for(const w of S){adj[b].push(n+w);adj[n+w].push(b)}
function count(q,goal,cycle=false){
  let T={},sample={}
  function go(P){
    for(const w of adj[P.at(-1)])if(w===goal){
     if(!cycle||(P.length>=4&&P[1]<P.at(-1))){
        T[P.length]=(T[P.length]??0)+1
        sample[P.length]??=P.map(v=>v<n?'b'+v:'w'+(v-n)).join('-')
     }
    }else if(!P.includes(w)&&(!cycle||w>q))go(P.concat(w))
  }
  go([q])
  return {T,sample}
}
let C={},ex={}
for(let i=0;i<n;i++){
  const {T,sample}=count(i,i,true)
  for(const k in T){C[k]=(C[k]??0)+T[k];ex[k]??=sample[k]}
}
console.log({C,ex})
for(const w of targets){
 let {T,sample}=count(0,n+w)
 console.log(w,T,sample)
 assert(!T[2*n-3]); if(n===9)assert(!T[5]); assert(T[13]||n===8)
}
assert.equal(C[2*n],1)
assert(!C[4])
assert(C[8]>0)
assert.deepEqual(H.flatMap((S,i)=>S.length===2?[i]:[]),n===8?[0,1,5]:[0,3,6])
assert(H.every(S=>S.length<=3&&new Set(S).size===S.length))
assert(adj.slice(2*n).every(S=>S.length===2))
for(const w of targets)assert(!H[0].includes(w)&&adj[w+n].length<=3)
for(let b=0;b<n;b++)assert(H[b].includes(b)&&H[b].includes((b+1)%n))
}
audit([[0,1],[1,2],[2,3,6],[3,4,8],[4,5,9],[5,6],[6,7,9],[0,7,8]],[3,6])
audit([[0,1],[1,2,4],[2,3,9],[3,4],[4,5,7],[3,5,6],[6,7],[7,8,9],[0,6,8]],[4,6])
