// Node.js 24 and a JDK 21. Run from the extracted archive or the project.
import assert from 'node:assert/strict'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {fileURLToPath} from 'node:url'
import {dirname,join} from 'node:path'
import {readFileSync} from 'node:fs'
const here=dirname(fileURLToPath(import.meta.url)),full=process.argv.includes('--full')
const execute=promisify(execFile)
async function cmd(file,args,cwd=here){
 const {stdout,stderr}=await execute(file,args,{cwd,encoding:'utf8',maxBuffer:32e6,windowsHide:true})
 if(stderr)process.stderr.write(stderr)
 console.log(args.join(' '));process.stdout.write(stdout)
 return stdout.trim()
}
const node=(name,...args)=>cmd(process.execPath,[name+'.mjs',...args])
const records=out=>out.split(/\r?\n/).map(row=>JSON.parse(row))
const cert=records(await node('certify'))
const audit=records(await node('r24audit'))
const data=JSON.parse(readFileSync(join(here,'r24rows.json'),'utf8'))
assert.deepEqual(cert.map(({empty,noBridge,...rest})=>rest),audit)
assert.deepEqual(cert.map(r=>r.noBridge),[1,1,4,10,16,27,2,2,24,25])
assert.deepEqual(cert.filter(r=>Object.keys(r.empty).length).map(r=>r.empty),[{'11':2},{'10':2,'01':6},{'10':10,'01':10}])
assert.equal(cert.reduce((sum,r)=>sum+r.odd,0),136)
assert.equal(Object.values(data).flat().length,157)
assert(data.yca.every(row=>row.split('!')[0].includes('i')))
// One extra copy of an old-edge-only case would invalidate this parity step.
function emptyOdd(rows){
 const counts=new Set()
 for(const row of rows){
   if(row.includes('!')||row.includes('i'))continue
   const n=x=>row.split('.').filter(e=>e.endsWith(x)).length
   if(n('L')%2)continue
   const code=2*(n('X')%2)+n('Z')%2
   if(!counts.delete(code))counts.add(code)
 }
 return [...counts]
}
assert.deepEqual(emptyOdd(data.ycb),[])
assert.deepEqual(emptyOdd(data.ycb.concat('cL.bX.bZ.bL')),[3])
console.log('Passed ten local tables including cycles using no new edges.')
const stages=[
 async()=>{
   const results=records(await node('paths','--large'))
   assert.equal(results.reduce((sum,r)=>sum+r.built,0),2615777)
   assert.equal(results.reduce((sum,r)=>sum+r.unique,0),221029)
   assert(results.every(r=>r.noShorter===0))
   await node('r24branch-local')
   await node('r24branch-pairs')
   const vectors=await node('r24branch')
   for(const [key,total] of [['size',1414992],['vectors',31524656]]){
      const sizes=[...vectors.matchAll(new RegExp(key+': (\\d+)','g'))].map(x=>Number(x[1]))
      assert.equal(sizes.length,10)
      assert.equal(sizes.reduce((x,y)=>x+y,0),total)
   }
   console.log('Passed cycle and path enumeration, and both white-vertex identities.')
 },
 async()=>{await node('chain');console.log('Passed successive filters on the R023 table.')},
 async()=>{
    await node('r24dualDist')
    const log=await cmd('java',['r24dualBalls.java'])
    assert.deepEqual([...log.matchAll(/calls=(\d+)/g)].map(x=>Number(x[1])),[2539,23,6203,1567677])
    if(process.argv.includes('--plain'))await cmd('java',['r24dualBalls.java','--all'])
    console.log('Passed distance and ball checks.')
 }
]
await Promise.all(stages.map(f=>f()))
console.log('Passed GPT-R024.')
if(full)await cmd(process.execPath,['verify.mjs','--full'],join(here,'../GPT-R023-code'))
