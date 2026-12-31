// Directly verify the two 39-to-36 reductions without assuming a census theorem.
import fs from 'node:fs'
import assert from 'node:assert/strict'
const src=fs.readFileSync(new URL('./r16mD.jsonl',import.meta.url),'utf8').trim().split(/\r?\n/).flatMap(x=>JSON.parse(x).data)
function graph({blocks}){
 const w=1+Math.max(...blocks.flat()),g=Array.from({length:w+blocks.length},()=>[])
 blocks.forEach((B,j)=>B.forEach(x=>{g[x].push(w+j);g[w+j].push(x)}))
 return g
}
const ref=graph(src[0])
for(const i of [4,5]){
 const g=graph(src[i]), inside=g.map((_,v)=>v).filter(v=>![1,19,24].includes(v))
 const deg=g.map(N=>N.filter(y=>inside.includes(y)).length), f=ref.map(()=>-1)
 assert.equal(ref.length,inside.length)
 function assign(k) {
  if(k===ref.length)return true
  const score=v=>10*ref[v].filter(t=>f[t]>=0).length-ref[v].length
  const x=f.map((_,v)=>v).filter(v=>f[v]===-1).sort((a,b)=>score(b)-score(a))[0]
  for(const y of inside)if(!f.includes(y)&&ref[x].length===deg[y]&&f.every((z,j)=>z<0||ref[x].includes(j)===g[y].includes(z))){
   f[x]=y
   if(assign(k+1))return true
   f[x]=-1
  }
  return false
 }
 assert(assign(0))
 assert.equal(new Set(f).size,36)
 f.forEach((x,a)=>f.forEach((y,b)=>assert.equal(g[x].includes(y),ref[a].includes(b))))
 const ext=[[8,24],[11],[20],[23,1,19]]
 assert.equal(new Set(ext.flat()).size,ext.flat().length)
 for(const P of ext){
  assert(inside.includes(P[0])&&deg[P[0]]===2)
  assert(src[i].D.includes(P.at(-1)))
  for(let k=1;k<P.length;k++)assert(!inside.includes(P[k])&&g[P[k-1]].includes(P[k]))
 }
 console.log(JSON.stringify({i,f,ext}))
}
