// Check the finite set-system inequalities without selecting a graph order.
import assert from 'node:assert/strict'
const bits=n=>Array.from({length:8},(_,i)=>i).filter(i=>n&(1<<i))
const groups=n=>bits(n).reduce((g,i)=>g|1<<(i>>1),0)
const masks=Array.from({length:255},(_,i)=>i+1).filter(s=>bits(s).length>=2&&bits(s).length===bits(groups(s)).length)
assert.equal(masks.length,72)
function compatible(s,t){
 const c=s&t
 if(!c)return bits(groups(s)&groups(t)).length<=1
 if(bits(c).length!==1)return false
 return bits(groups(s^t)).length===1
}
let checked=0,max=0,extreme=0
const histogram={}
function test(pattern,start){
 const hits=bits(255).map(i=>pattern.filter(s=>s>>i&1).length)
 assert(hits.every(n=>n<=2))
 const B=pattern.reduce((x,s)=>x+(bits(s).length>2?bits(s).length:0),0)
 const M=pattern.filter(s=>bits(s).length===2).length
 const u=[0,2,4,6].filter(i=>hits[i]+hits[i+1]===4).length
 assert([0,3,4].includes(B))
 const f=M+B+u
 assert(f<=5)
 if(f===5)extreme++
 max=Math.max(max,f)
 checked++
 const id=[B,M,u].join(',')
 histogram[id]=(histogram[id]||0)+1
 for(let i=start;i<masks.length;i++)if(pattern.every(t=>compatible(t,masks[i])))test([...pattern,masks[i]],i+1)
}
test([],0)
assert.deepEqual([checked,max,extreme],[1497,5,360])
console.log({checked,max,extreme})
if(process.argv.includes('--detail'))console.log(histogram)
