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
const [first,second]=await Promise.all([node('ports-check'),node('ports-audit')])
const order=out=>records(out).sort((a,b)=>a.name.localeCompare(b.name))
const rows=order(first)
assert.deepEqual(rows,order(second))
const sums=[rows.length,...['rows','original','local','groups','odd'].map(k=>rows.reduce((n,r)=>n+r[k],0))]
assert.deepEqual(sums,[9,131,59,822,347,80])
console.log('Passed paired verification of nine identities',sums)
await Promise.all([
 node('ports-direct'),node('census'),node('unique'),node('three'),
 node('triangles'),node('strip'),node('strip-audit'),node('gp'),
 ...['r28counter-check','r28counter-audit','r28counter-both','r28counter-both-audit'].map(name=>node(name))
])
console.log('Passed GPT-R028.')
if(full)await cmd(process.execPath,['verify.mjs','--full'],join(here,'../GPT-R027-code'))
