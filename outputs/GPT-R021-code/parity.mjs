// Compare two independent enumerations. Graph bits are stored one white column
// at a time. Column k-1 is the fixed omitted white vertex.
import assert from 'node:assert/strict'
function permutations(n){
 const out=[]
 function rec(order){
   if(order.length===n){out.push(order);return}
   for(let i=0;i<n;i++)if(!order.includes(i))rec([...order,i])
 }
 rec([]);return out
}
function check(k){
 const n=1<<(k*k),sub=1<<(k*k-k)
 const edge=(b,w)=>1<<(w*k+b)
 const neighbors=(1<<k)-1
 const ham=new Uint8Array(n), paths=new Uint16Array(sub)
 const masks=Array(1<<k).fill(0),pair=Array.from({length:k},()=>[])
 let p=0
 for(let a=0;a<k;a++)for(let b=a+1;b<k;b++){
   pair[a][b]=1<<p++
   for(let v=0;v<=neighbors;v++)if((v>>a&1)&&(v>>b&1))masks[v]|=pair[a][b]
 }
 const odd=new Uint8Array(1<<p)
 for(let i=1;i<odd.length;i++)odd[i]=1-odd[i&(i-1)]
 function add(table,edges,bit){
   const extra=(table.length-1)^edges
   for(let m=extra;;m=(m-1)&extra){
      table[m|edges]^=bit
      if(!m)break
   }
 }
 const rows=permutations(k),cols=permutations(k),short=permutations(k-1)
 let circuits=0,pathCount=0
 for(const B of rows){
   if(B[0]===0)for(const W of cols)if(W[0]<W.at(-1)){
     let c=0
     for(let i=0;i<k;i++)c|=edge(B[i],W[i])|edge(B[(i+1)%k],W[i])
     add(ham,c,1);circuits++
   }
   if(B[0]<B.at(-1))for(const W of short){
     let t=0
     for(let i=0;i<k-1;i++)t|=edge(B[i],W[i])|edge(B[i+1],W[i])
     add(paths,t,pair[B[0]][B.at(-1)]);pathCount++
   }
 }
 let wrong=0,oddCycles=0,wrongIgnoringEndpointDegree=0
 for(let f=0;f<sub;f++){
   let even=neighbors
   for(let x=f;x;x>>=k)even^=x&neighbors
   const all=odd[paths[f]]
   for(let c=0;c<=neighbors;c++){
     const g=f+c*sub,actual=ham[g]
     const predicted=odd[paths[f]&masks[even^c]]
     if(actual!==predicted)wrong++
     if(actual!==all)wrongIgnoringEndpointDegree++
     oddCycles+=actual
   }
 }
 assert.equal(wrong,0)
 console.log({k,n,circuits,pathCount,oddCycles,wrong,wrongIgnoringEndpointDegree})
}
for(let k=2;k<=5;k++)check(k)
