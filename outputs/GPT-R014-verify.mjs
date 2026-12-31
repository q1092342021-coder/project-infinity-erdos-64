// node GPT-R014-verify.mjs [--full]
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
function run(program,...args){
 const modulePath=fileURLToPath(new URL('./GPT-R014-'+program+'.mjs',import.meta.url))
 const lines=execFileSync(process.execPath,[modulePath,...args.map(String)],{encoding:'utf8'}).trim().split(/\r?\n/)
 return lines.map(line=>JSON.parse(line))
}
const witnesses=run('witness')
assert.equal(witnesses.length,3)
const paths=[]
for(const [cap,ports,expected] of [[16,4,5361],[16,5,13257],[10,6,21]]){
 const [r]=run('test',cap,ports)
 const total=r.hist.reduce((n,x)=>n+x.matrices,0)
 assert.equal(total,expected)
 assert.equal(r.first===null,ports<6)
 paths.push(r)
}
const results={witnesses,paths,searches:[]}
const tests=[
 [44,0,8,2,0,871634],[44,1,8,2,0,2094273],
 [45,0,8,2,0,871634],[45,1,8,2,2,1616567],
 [45,1,8,2,0,317963,0],[45,1,8,2,1,5973207,1],[46,0,8,2,2,75828,2]
]
if(process.argv.includes('--full'))tests.push([56,0,16,2,0,3783318],[56,1,16,2,0,13966934])
tests.push([45,0,8,1,0,83099],[45,1,8,1,0,330639])
for(const [n,s,L,k,opt,count,id] of tests){
 const [r]=run('blocks',n,s,L,k,opt)
 assert.equal(r.calls,count)
 if(id===undefined)assert.equal(r.none,true)
 else{
   assert.equal(r.n+r.b,witnesses[id].n)
   assert.equal(r.left,0)
   assert.equal(r.n,witnesses[id].m)
   assert.deepEqual(r.blocks,witnesses[id].blocks)
 }
 results.searches.push(r)
}
results.census=[]
const seen16=new Set()
for(let root=0;root<=2;root++){
 const records=run('census',45,1,8,2,0,root)
 const tail=records.at(-1), representatives=records.slice(0,-2)
 assert.equal(tail.classes,[0,3,4][root])
 assert.equal(representatives.length,tail.classes)
 assert.equal(tail.count.reduce((s,x)=>s+x,0),[0,240,100][root])
 for(const row of representatives){
  const low=row.blocks.filter(B=>B.length===2)
  assert.equal(low.length,2)
  assert.equal(low.filter(B=>B.includes(0)).length,root)
  assert.equal(low[0].filter(v=>low[1].includes(v)).length,root-1)
  seen16.add(row.spectrum[16])
 }
 results.census.push({root,records})
}
assert.equal(seen16.size,7)
console.log(JSON.stringify(results,null,2))
