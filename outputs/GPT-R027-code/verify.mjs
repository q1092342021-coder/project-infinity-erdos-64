// Node.js 24 and a JDK 21. Run from the extracted archive or the project.
import assert from 'node:assert/strict'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {fileURLToPath} from 'node:url'
import {dirname,join} from 'node:path'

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
const fields=['rows','local','original','groups','odd','choices']
const normalize=s=>records(s).map(r=>[r.name,...fields.map(k=>r[k])]).sort((a,b)=>a[0].localeCompare(b[0]))
const [first,second]=await Promise.all([node('five-check'),node('five-audit')])
const rows=normalize(first)
assert.deepEqual(rows,normalize(second))
const sums=[rows.length,...fields.map((_,i)=>rows.reduce((n,r)=>n+r[i+1],0))]
assert.deepEqual(sums,[74,1565,16373,808,6495,1276,1420])
console.log('Passed paired verification of five-terminal tables',sums)
await Promise.all([
   node('five-direct'),node('five-extract'),node('census'),node('four-routes'),
   (async()=>{
      const [x,y]=await Promise.all([node('matrix-check'),node('matrix-audit')])
      assert.deepEqual(JSON.parse(x),JSON.parse(y))
      console.log('Passed both checks of equality types.')
   })(),
   (async()=>{
      const out=records(await node('r27counter-check')).sort((a,b)=>a.k-b.k)
      assert.deepEqual(out.map(r=>[r.k,r.extra,r.h,...r.yU,...r.yV,...r.UV]),[
        [29,12,1,17,53,15,53,4,48],[30,12,1,17,55,15,55,4,50],
        [31,13,1,19,57,17,57,4,52],[32,13,1,19,59,17,59,4,54],
        [33,14,1,21,61,19,61,4,56],[34,14,1,21,63,19,63,4,58],
        [36,15,1,23,67,21,67,4,62]
      ])
      console.log('Passed seven two-target examples.')
   })()
])
console.log('Passed GPT-R027.')
if(full)await cmd(process.execPath,['verify.mjs','--full'],join(here,'../GPT-R026-code'))
