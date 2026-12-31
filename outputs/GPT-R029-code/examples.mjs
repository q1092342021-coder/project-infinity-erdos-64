import assert from 'node:assert/strict'
const mod=x=>(x%19+19)%19
const orbits=new Set()
for(let t=2;t<=18;t++){
  const q=[0,1,t],s=[]
  for(const a of q)for(const b of q)if(a!==b){
    const r=mod(1+t-a-b)
    for(let x=1;x<19;x++)if(mod(x*(b-a))===mod(r-a))s.push(x)
  }
  orbits.add([...new Set(s)].sort((a,b)=>a-b).join(','))
}
assert.deepEqual([...orbits],['2,10,18','3,7,9,11,13,17','4,5,6,14,15,16','8,12'])
const list=[]
for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)if(Math.abs(i+j)<=2)list.push(mod(i+8*j))
assert.equal(new Set(list).size,19)
const adj=Array.from({length:38},()=>[])
for(let i=0;i<19;i++)for(const j of [0,1,8]){
  const x=i+19,y=mod(i+j)
  adj[x].push(y);adj[y].push(x)
}
for(const v of adj)assert.equal(new Set(v).size,3)
function count(skip){
 const seen=[],c={}
 for(let start=0;start<19;start++)if(start!==skip){
   function step(x,d,first){
      seen[x]=true
      for(const y of adj[x])if(y!==skip){
         if(y===start&&d>1&&first<x)c[d+1]=(c[d+1]??0)+1
         if(y>start&&!seen[y]&&d<15)step(y,d+1,d===0?y:first)
      }
      seen[x]=false
   }
   step(start,0,-1)
 }
 assert(!c[4]&&!c[8]&&c[16]>=11)
 return c
}
const full=count(-1),smaller=count(0)
assert.deepEqual(full,{6:19,10:171,12:323,14:969,16:1995})
assert.deepEqual(smaller,{6:16,10:126,12:221,14:612,16:1155})
for(let v=1;v<38;v++)assert.deepEqual(count(v),smaller)
console.log('Verified F038 and all single-vertex deletions',full,smaller)
