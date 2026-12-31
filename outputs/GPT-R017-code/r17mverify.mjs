// node r17mverify.mjs          checks all archived leaves.
// node r17mverify.mjs replay   reruns all enumeration jobs first.
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const dir=fileURLToPath(new URL('.',import.meta.url))
const rows=[
 [235,2,35,12],[36,2,36],[37,2,37],[38,2,38],[39,2,39],[40,2,40],
 [338,3,38,12],[339,3,39],[340,3,40],[439,4,39,12],[440,4,40]
]
function invoke(exe,args){
 const res=spawnSync(exe,args,{cwd:dir,encoding:'utf8',maxBuffer:10000000})
 if(res.error)throw res.error
 assert.equal(res.status,0,res.stderr)
 return res.stdout.trim().split(/\r?\n/)
}
function normal(r){return r.replace(/ time=[\d.,]+$/,'')}
const names=[]
for(const [id,a,n,lo] of rows){
 const name='r17mreduced'+id+'.log'
 names.push(name)
 const expected=fs.readFileSync(new URL(name,import.meta.url),'utf8').trim().split(/\r?\n/)
 assert(expected.at(-1).startsWith('total A='+a+' n='+n+' mode=31 '))
 if(process.argv[2]==='replay'){
   const args=['r17mreduced.java',String(a),String(n),'31']
   if(lo)args.push(String(lo))
   const now=invoke('java',args)
   assert.deepEqual(now.map(normal),expected.map(normal))
   console.log('reproduced',name)
 }
}
const output=invoke(process.execPath,['r17mcert.mjs',...names])
const archived=fs.readFileSync(new URL('r17mcert.log',import.meta.url),'utf8').trim().split(/\r?\n/)
const normalize=r=>r.replace('"work/','"')
assert.deepEqual(output,archived.map(normalize))
const vals=output.map(JSON.parse)
for(const line of output)console.log(line)
const calls=vals.reduce((z,x)=>z+x.calls,0)
const leaves=vals.reduce((z,x)=>z+x.seen,0)
const pairings=vals.reduce((z,x)=>z+Object.values(x.histogram).reduce((a,b)=>a+b,0),0)
assert.equal(calls,445232277)
assert.equal(leaves,598)
assert.equal(pairings,3*leaves)
console.log(JSON.stringify({calls,leaves,pairings}))
