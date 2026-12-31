// Direct enumeration in the original uncoloured graph. No lifting,
// auxiliary vertices, or parity formulas enter these counts.
import assert from 'node:assert/strict'
function check(n){
 const edges=[]
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(i>=3||j!==3)edges.push([i,j])
 const N=1<<edges.length
 let labelled=0,oddCycles=0,zero=0,multi=0,missing=0,unrestricted=0
 const adj=new Int32Array(n)
 let O=0
 function toggle(i,j){
    adj[i]^=1<<j;adj[j]^=1<<i;O^=(1<<i)|(1<<j)
 }
 function count(u,seen,end,forbid){
   let ways=0
   const covers=(O&seen)===O
   if(end>=0&&u===end)return +covers
   if(end<0&&covers&&(seen&7)===7&&(adj[u]&1))ways++
   for(let B=adj[u]&~seen&~forbid;B;B&=B-1){
      const b=B&-B
      ways+=count(31-Math.clz32(b),seen|b,end,forbid)
   }
   return ways
 }
 for(let code=0;code<N;code++){
    if(code)toggle(...edges[31-Math.clz32(code&-code)])
    if(n>=4)for(let x=0;x<3;x++)if(O>>x&1)toggle(x,3)
    if(O&7)continue
    labelled++
    const c=count(0,1,-1,0)/2
    assert(Number.isInteger(c))
    if(c===0)zero++
    if(c%2)oddCycles++
    if(c%2&&c>1)multi++
    if(c%2&&O!==((1<<n)-8))missing++
    for(let a=0;a<3;a++){
       const i=(a+1)%3,j=(a+2)%3
       const p=count(i,1<<i,j,1<<a)
       assert.equal(p%2,c%2)
       if(count(i,1<<i,j,0)%2!==c%2)unrestricted++
    }
 }
 assert.equal(labelled,n===3?2:1<<(n*(n-1)/2-3))
 return {n,labelled,oddCycles,multi,missing,zero,unrestricted}
}
for(let n=3;n<=7;n++)console.log(JSON.stringify(check(n)))
