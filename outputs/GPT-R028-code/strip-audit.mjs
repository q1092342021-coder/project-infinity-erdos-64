import assert from 'node:assert/strict'
// Only seven fixed cycles. No cycle search, no variable choice heuristic.
const cycles=[
 [4,11,13,6,5],
 [0,7,9,2,3,10,8,1],
 [3,10,12,5,6,13,11,4],
 [0,7,9,11,4,5,12,10,8,1],
 [0,7,9,2,3,4,5,12,10,8,1],
 [0,7,9,11,13,6,5,12,10,3,2,1],
 [0,7,9,2,3,4,11,13,6,5,12,10,8,1]
]
for(const L of cycles){
 assert(L.length>=3 && new Set(L).size===L.length)
 L.forEach((a,i)=>{
  const b=L[(i+1)%L.length],dist=Math.abs(a-b)
  assert(a>=0 && a<=13)
  assert(dist===(a<7 && b<7?1:a>=7 && b>=7?2:7))
 })
}
const ord=[...new Set(cycles.flat())]
const test=ord.map((v,j)=>cycles.filter(L=>L.includes(v)&&L.every(x=>ord.indexOf(x)<=j)))
const X=[],hits=cycles.map(()=>0)
function visit(i){
 if(i===ord.length)throw Error('Survivor '+X)
 const a=ord[i]
 for(const size of [1,3,7,15]){
   X[a]=size
   let bad=false
   for(const L of test[i]){
     let lo=0,hi=0
     for(const x of L){hi+=X[x];lo+=({1:1,3:2,7:4,15:6})[X[x]]}
     if([4,8,16,32,64,128].some(t=>lo<=t && t<=hi)){
       hits[cycles.indexOf(L)]+=4**(ord.length-i-1)
       bad=true;break
     }
   }
   if(!bad)visit(i+1)
 }
}
visit(0)
assert.equal(hits.reduce((a,b)=>a+b,0),4**ord.length)
console.log('Passed seven cycles',ord,hits)
