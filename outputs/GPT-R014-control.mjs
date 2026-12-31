import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
function run(name,m,L){
 const src=fileURLToPath(new URL('./GPT-R014-'+name+'.mjs',import.meta.url))
 return JSON.parse(execFileSync(process.execPath,[src,String(m),String(L)],{encoding:'utf8'}))
}
const a=run('shore',18,8),b=run('shore',19,8)
assert(a.none&&a.calls===1242)
assert.equal(b.calls,222)
assert.equal(b.n,19)
assert.equal(b.b,19)
const g=Array.from({length:38},()=>[])
for(const [j,col] of b.blocks.entries()){
 for(const v of col){
  assert(Number.isInteger(v)&&v>=0&&v<19)
  g[19+j].push(v)
  g[v].push(j+19)
 }
}
for(const nbrs of g)assert(nbrs.length>=3&&nbrs.length===new Set(nbrs).size)
const seen=new Set()
const count=Array(17).fill(0)
for(let start=0;start<38;start++){
 function visit(u,k){
  seen.add(u)
  for(const v of g[u]){
   if(v===start&&k>=2)count[k+1]++
   if(v>start&&k<15&&!seen.has(v))visit(v,k+1)
  }
  seen.delete(u)
 }
 visit(start,0)
}
assert.equal(count[4]+count[8],0)
assert(count[16]>0)
const x=run('shore',26,16),y=run('levi',26,16)
assert.equal(x.calls,38117)
assert.equal(x.calls,y.total)
assert(x.none&&y.none)
console.log(JSON.stringify({small:x,control:b,cycles:count.map(v=>v/2)}))
