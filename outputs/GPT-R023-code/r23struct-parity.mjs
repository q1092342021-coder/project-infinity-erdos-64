import assert from 'node:assert/strict'
// Deterministic family of small bipartite graphs with independent terminals.
const stats={graphs:0,identities:0,left_odd:0,right_nonempty:0,xx_anchor:0}
let seed=1
const rand=n=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed%n}
for(let run=0;run<48;run++){
 const nB=3+rand(3),nW=3+rand(3), b=3+rand(2),w=3+rand(2)
 const range=(a,n)=>Array.from({length:n},(_,i)=>i+a)
 const X=range(0,b),I=range(b,nB),Y=range(b+nB,w),J=range(b+nB+w,nW)
 const T=[...X,...Y], n=nB+nW+b+w,g=range(0,n).map(()=>[])
 const white=x=>x>=b+nB
 function link(i,j){g[i].push(j);g[j].push(i)}
 function pair(i,S){
    const a=rand(S.length),b=(a+1+rand(S.length-1))%S.length
    link(i,S[a]);link(i,S[b])
 }
 for(const x of X)pair(x,J)
 for(const y of Y)pair(y,I)
 for(const i of I){
   for(const j of J.slice(0,-1))if(rand(5)<3)link(i,j)
   if(g[i].length%2===0)link(i,J[J.length-1])
 }
 assert.ok(I.every(i=>g[i].length%2===1))
 stats.graphs++
 const memo=new Map()
 function f(F){
   const key=F.map(([a,b])=>[Math.min(a,b),Math.max(a,b)].join(',')).sort().join(':')
   if(memo.has(key))return memo.get(key)
   const force=new Int8Array(n).fill(-1)
   let balance=nB+b-nW-w
   for(const [a,b] of F){force[a]=b;force[b]=a;balance+=(white(a)+white(b)-1)}
   if(balance!==0)return 0
   // Count Hamilton cycles with the orientation of the first forced edge fixed.
   const [start,next]=F[0]
   const used=[];used[start]=used[next]=true
   function walk(prev,x,len){
     if(len===n)return +(g[x].includes(start)&&(force[x]===-1||force[x]===prev))
     if(force[x]!==-1&&force[x]!==prev){
       const t=force[x]; if(used[t])return 0
       used[t]=true;const a=walk(x,t,len+1);used[t]=false;return a
     }
     let v=0
     for(const t of g[x])if(!used[t]){
       used[t]=true;v^=walk(x,t,len+1);used[t]=false
     }
     return v
   }
   const ans=walk(start,next,2)
   memo.set(key,ans);return ans
 }
 function test(F){
   const used=F.flat(), free=T.filter(x=>!used.includes(x))
   for(const a of free){
      let l=0,r=0,q=0
      for(const x of free)if(x!==a&&!white(x))l^=f([...F,[a,x]])
      for(const e of F)for(const [s,t] of [e,[e[1],e[0]]])if(white(s)){
         const v=f([...F.filter(z=>z!==e),[a,t]])
         r^=v;q+=v
      }
      assert.equal(l,r)
      stats.identities++;stats.left_odd+=l;stats.right_nonempty+=+(q!==0);stats.xx_anchor+=+(!white(a)&&l)
   }
 }
 function rec(left,F){
   if(!left.length){test(F);return}
   const [v,...tail]=left
   rec(tail,F)
   for(const x of tail)rec(tail.filter(t=>t!==x),[...F,[v,x]])
 }
 rec(T,[])
}
assert.ok(stats.left_odd>0&&stats.xx_anchor>0)
console.log(stats)
