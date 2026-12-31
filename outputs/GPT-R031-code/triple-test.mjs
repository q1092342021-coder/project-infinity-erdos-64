import assert from 'node:assert/strict'
// Each entry in an input row is the bit mask of a black vertex's white neighbours.
// Enumerate cycles once from black 0 (in both directions), and paths once
// for each of the three possible omitted even-degree black vertices.
function inspect(A,hist){
 const k=A.length,ALL=(1<<k)-1,odd=A.reduce((a,b)=>a^b,0)
 function count(left,start,end){
    let weighted=0,total=0
    function dfs(x,unused,W){
      if(end>=0&&x===end){
         if(!unused){
            total++
            if(!(odd&~W))weighted++
         }
         return
      }
      for(let z=A[x]&~W;z;z&=z-1){
         const edge=z&-z
         if(!unused&&end<0&&(A[start]&edge)){
           total++
           if(!(odd&~(W|edge)))weighted++
         }
         for(let v=unused;v;v&=v-1){
            const bit=v&-v,y=31-Math.clz32(bit)
            if(A[y]&edge)dfs(y,unused^bit,W|edge)
         }
      }
    }
    dfs(start,left^(1<<start),0)
    if(end<0){assert(!(weighted%2)&&!(total%2));weighted/=2;total/=2}
    return {weighted,total}
 }
 const C=count(ALL,0,-1)
 hist.graphs++
 if(C.weighted%2)hist.odd++
 if(C.weighted>=3&&C.weighted%2)hist.many++
 for(const a of [0,1,2]){
   const P=count(ALL^(1<<a),(a+1)%3,(a+2)%3)
   assert.equal((C.weighted+P.weighted)%2,0,JSON.stringify({A,a,C,P}))
   hist.equalities++
   if((C.total+P.total)%2===1){
     hist.failWithoutWeight++
     if(!bad&&C.total>0)bad={A:[...A],a,C,P}
   }
 }
}
let bad=null
function census(k,m){
 const pop=n=>n.toString(2).replaceAll('0','').length
 const A=[],hist={k,m,graphs:0,odd:0,many:0,equalities:0,failWithoutWeight:0}
 function choose(i,lo){
    if(i===k){inspect(A,hist);return}
    for(let s=lo;s<1<<m;s++){
      if(pop(s)%2!==(i<3?0:1))continue
      A[i]=s
      choose(i+1,i===2?0:s)
    }
 }
 choose(0,0)
 console.log(JSON.stringify(hist))
 return hist
}
let all=0
for(const [k,m] of [[3,3],[3,5],[4,2],[4,5],[4,6],[5,4],[5,5],[6,4]])all+=census(k,m).graphs
console.log(JSON.stringify({bad,all}))
