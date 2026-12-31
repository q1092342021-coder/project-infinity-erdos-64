// node verify.mjs   quick: checks certificates and enumerates parity and examples.
// node verify.mjs full    also regenerate all projections and rejection trees.
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const dir=fileURLToPath(new URL('.',import.meta.url))
function read(name){
 const x=fs.readFileSync(new URL(name,import.meta.url))
 return x.toString(x[0]===255?'utf16le':'utf8')
}
const clean=s=>s.replace(/^\ufeff/,'').replace(/\r/g,'').trim()
const mode=process.argv[2]??'quick'
assert(['quick','full'].includes(mode))
function test(name){
 const r=spawnSync(process.execPath,[name+'.mjs'],{cwd:dir,encoding:'utf8',maxBuffer:10000000})
 if(r.error)throw r.error
 assert.equal(r.status,0,r.stderr)
 let expected=clean(read(name+'.log'))
 if(name==='extend')expected+='\n'+clean(read('rejection.json'))
 assert.equal(clean(r.stdout),expected)
 console.log('checked',name)
}
for(const task of ['rotation','r19p','r19p-lift'])test(task)
if(mode==='full')for(const task of ['project','extension','extend'])test(task)
test('certificate')
const rows=clean(read('rotation.log')).split('\n').map(JSON.parse)
const summary=Object.fromEntries(['n','checks','even','total','eligible','positive','unique','choices'].map(k=>[k,rows.reduce((s,x)=>s+x[k],0)]))
assert.deepEqual(summary,{n:1211664,checks:10877722,even:329132,total:4663922,eligible:849427,positive:539256,unique:79566,choices:80286})
console.log(summary)
console.log('OK',mode)
