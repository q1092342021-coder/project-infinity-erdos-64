// Bipartite matrices with sorted rows and columns. Counts are matrices, not isomorphism classes.
import assert from 'node:assert/strict'
const max=Number(process.argv[2]||14), ports=Number(process.argv[3]||4)
assert(max<=18&&max>=6&&ports>=2&&ports<=max)
const bitcount=n=>{let k=0;for(;n;n&=n-1)k++;return k}
const hist=[]
let calls=0,first=null,firstExact=null
for(let n=6;n<=max;n++){
 let matrices=0,pairs=0,rigid=0,withoutDeltaTwo=0
 for(let r=2;2*r<=n;r++){
  const c=n-r,M=(1<<c)-1
  if(3*c-2*ports>r*(r-1)/2)continue  // each column consumes degree choose 2 pairs
  const cols=Array(c).fill(0),A=[]
  function test(){
   const g=Array.from({length:n},()=>[])
   for(let i=0;i<r;i++)for(let k=0;k<c;k++)if(A[i]>>k&1){g[i].push(r+k);g[r+k].push(i)}
   const T=[]
   for(let i=0;i<n;i++)if(g[i].length===2)T.push(i)
   assert.equal(T.length,ports)
   for(let cut=0;cut<n;cut++){
    const S=new Set([cut===0?1:0])
    for(const u of S)for(const v of g[u])if(v!==cut)S.add(v)
    if(S.size!==n-1)return
   }
   matrices++
   for(const a of T){
    const paths=Array(n).fill(0)
    function visit(u,used,k){
     paths[u]|=1<<k
     for(const v of g[u])if(!(used>>v&1))visit(v,used|1<<v,k+1)
    }
    visit(a,1<<a,0)
    for(const b of T)if(b>a){
     pairs++
     const lengths=Array.from({length:n},(_,i)=>i).filter(i=>paths[b]>>i&1)
     if(new Set(lengths.map(i=>i%4)).size!==2){rigid++;first??={n,g,a,b,lengths}}
     if(!(paths[b]&(paths[b]>>2))){withoutDeltaTwo++;firstExact??={n,g,a,b,lengths}}
    }
   }
  }
  function search(i,prev,same,k2){
   calls++
   if(k2>ports)return
   const remaining=r-i
   let must=0,count=k2,need=0
   for(let k=0;k<c;k++){
    if(cols[k]+remaining<2)return
    if(cols[k]+remaining===2){count++;must|=1<<k}
    if(cols[k]<=2)need++
   }
   if(count>ports || k2+remaining+need<ports)return
   if(!remaining){test();return}
   for(let row=prev;row>=3;row--){
    if((row&must)!==must || (same&row&~(row>>1)))continue
    const size=bitcount(row)
    if(size<2||k2+(size===2)>ports)continue
    if(A.some(x=>bitcount(x&row)>1))continue
    A.push(row)
    for(let k=0;k<c;k++)cols[k]+=row>>k&1
    search(i+1,row,same&~(row^(row>>1)),k2+(size===2))
    for(let k=0;k<c;k++)cols[k]-=row>>k&1
    A.pop()
   }
  }
  search(0,M,M>>1,0)
 }
 hist.push({n,matrices,pairs,rigid,withoutDeltaTwo})
}
console.log(JSON.stringify({max,ports,calls,hist,first,firstExact}))
if(ports===4)assert.equal(first,null)
