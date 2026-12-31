// Apply the no-six-cycle result only when all three omitted whites are cubic.
import fs from 'node:fs'
import assert from 'node:assert/strict'
const read=name=>JSON.parse(fs.readFileSync(new URL('../GPT-R020-code/'+name+'.json',import.meta.url),'utf8'))
const {R}=read('r20p-rfix'),{P}=read('r20p-pfix'),cert=read('rewrite')
const ring=Array.from({length:16},(_,i)=>[i,(i+1)%16])
function shape(row,s){
  assert.equal(s.length,7)
  assert(s.every(x=>!(row.high||[]).includes(x)))
  const edges=ring.concat(row.chords).filter(e=>e.every(x=>s.includes(x)))
  const deg=v=>edges.filter(e=>e.includes(v)).length
  const last=s.find(x=>deg(x)<=1)
  assert(last!==undefined)
  const core=s.filter(v=>v!==last)
  const ring6=core.every(v=>edges.filter(e=>e.includes(v)&&!e.includes(last)).length===2)
  if(ring6){assert(last%2);return deg(last)?'leaf':'isolated'}
  assert(edges.length<=6)
  return 'treeOrForest'
}
for(const name of ['P','R0']){
 const stats={leaf:[],isolated:[],treeOrForest:[]}
 for(const {i,name:key,a,b,bridge} of cert){
   if(key!==name||bridge||!a.survive.length||!b.survive.length)continue
   const row=(name==='P'?P:R)[i]
   const shapes=(name==='P'?[row.a]:[row.a,row.b]).map(s=>shape(row,s))
   const result=['leaf','isolated','treeOrForest'].find(k=>shapes.includes(k))
   stats[result].push(i)
 }
 const counts=Object.values(stats).map(v=>v.length)
 assert.deepEqual(counts,name==='P'?[8,2,57]:[22,14,91])
 console.log({name,counts,leaf:stats.leaf,isolated:stats.isolated})
}
