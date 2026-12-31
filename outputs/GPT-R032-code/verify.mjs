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
 if(process.argv.includes('--verbose')){console.log(args.join(' '));process.stdout.write(stdout)}
 return stdout.trim()
}
const node=(name,...args)=>cmd(process.execPath,[name+'.mjs',...args])
import {readFileSync} from 'node:fs'

const norm=s=>s.replace(/\r/g,'').trim()
const read=p=>norm(readFileSync(join(here,p),'utf8'))
const json=s=>norm(s).split('\n').map(l=>JSON.parse(l))
const want=json(read("four.log"))
assert.equal(want.length,16)
let len=0,first=0,next=0
for(const b of [0,1])for(const t of [2,3,4,5,6,7,8,19]){
 const line=want.find(row=>row.both===b&&row.sel===t)
 assert(line&&line.long===128)
 const length=(line.lengthP||0)+(line.lengthR||0)
 const rejected=(line.emptyM||0)+(line.emptyOther||0)
 assert.equal(rejected+(line.round2||0),length)
 assert(!(line.surviveP||line.surviveR))
 assert.equal(line.round2||0,line.tried||0)
 len+=length;first+=rejected;next+=line.round2||0
 if(process.argv.includes('--tables')){
   const out=JSON.parse(await node('four',''+b,'128',''+t))
   assert.deepEqual(out,line)
 }
}
assert.deepEqual([len,first,next],[21006,20953,53])
console.log("Verified",process.argv.includes('--tables')?'regenerated table':'saved table',len,first,next)
const cuts=json(await node('cut-test'))
assert.deepEqual(cuts.map(h=>[h.graphs,h.unique,h.segments,h.two,h.repair,h.sparse]),[
 [16384,91,728,396,728,0],[12000,76,1140,535,1131,43],[12000,6,144,60,144,1]
])
await node('r32c-check')
await node('r32sparse-check')
console.log("Verified 2012 segment tests, attachments and local records")
for(const s of ['r32arcall','r32all128']){
 const out=await node(s)
 assert.equal(norm(out),read(s+'.jsonl'))
 assert.equal(json(out).length,s==='r32arcall'?84:188)
}
const add=await node('r32add')
assert.deepEqual(add.match(/\d+/g).map(Number),[16,128,17,48,18,4,20,8])
const audit=await node('r32gaudit','r32arcall.jsonl','r32all128.jsonl')
assert(audit.includes('same assignments 188')&&audit.includes('"blocked":188'))
const left=await node('core','0','128'),right=await node('core','1','128')
assert(left.includes('lengthR: 65')&&left.includes('emptyM: 45')&&left.includes('emptyOther: 20')&&!left.includes('lengthP'))
assert(right.includes('matrix: 1')&&right.includes('orderR: 4')&&!right.includes('lengthR'))
console.log('Verified two-odd cases and 188 reconstructions')
const geom=json(await node('short-space')).at(-1),near=JSON.parse(await node('ball'))
assert.deepEqual(geom.hist,[1,4,216,3980,22741,28808,7733,534])
assert.deepEqual(geom.special,[224,202])
assert.deepEqual(near.base.counts,[...geom.hist,0])
assert.equal(near.base.sat,128160)
assert.equal(near.base.classes,134)
assert.equal(near.min,108)
assert.deepEqual(near.spec,[46,62,0])
assert.deepEqual(near.unique,[56,52,0])
assert((await node('r33upper-chain')).endsWith('14 chords: 19'))
assert((await node('r33upper-check')).includes('single cycles 10066'))
assert((await node('example')).includes("'6': 13, '10': 8, '12': 12, '14': 9"))
console.log('Verified 32-cycle bounds and 64-cycle examples')
const sum=arr=>arr.reduce((a,b)=>a+b,0)
function lower(one,two){
 const ints=s=>s.match(/\d+/g).map(Number)
 const a=norm(one).split('\n')
 assert.equal(a.pop(),'finished search')
 const rows=a.map(s=>ints(s))
 assert(rows.every(r=>r.length===24&&sum(r.slice(11))===r[2]&&r[10]===0))
 const seeds=Array.from({length:29},(_,i)=>i+2)
 assert.deepEqual(rows.map(x=>x[0]).sort((x,y)=>x-y),seeds)
 const totals=rows[0].map((_,i)=>sum(rows.map(r=>r[i])))
 assert.deepEqual(totals.slice(1,3),[395639533,65445996])
 assert.deepEqual(totals.slice(4,11),[15487954,47951428,59500077,37824499,11754143,1393655,0])
 assert.deepEqual(totals.slice(11),[5482789,8870091,9763558,9666811,8746710,7428083,5851387,4327640,2930128,1544811,662210,161132,10646])
 if(two){
   const b=norm(two).split('\n')
   assert.equal(b.pop(),'verified')
   const depth=ints(b.pop())
   assert.deepEqual(depth,[49316613,140778679,159497792,93824226,27457809,3121635,0])
   assert.deepEqual(ints(b.pop()),totals.slice(11))
   assert.deepEqual(ints(b.pop()),[395640989,65445996])
   let upto=0
   assert.deepEqual(b.map(s=>ints(s)),seeds.map(i=>[i,upto+=rows.find(x=>x[0]===i)[2]]))
 }
 console.log('Verified',two?'both':'first','10+6 search, 65445996 records, no sixth chord')
}
lower(read('r32six.log'),read('r32check.log'))
if(process.argv.includes('--six')){
 const one=await cmd('java',['../GPT-R031-code/r31find.java','10','6','5'])
 const two=await cmd('java',['r32check.java','5'])
 lower(one,two)
}
if(process.argv.includes('--common')){
 for(const [p,n] of [['r32pcFast',9019],['r32pcArms',111]]){
   const s=await cmd('java',[p+'.java','300000000'])
   assert(s.includes('nodes=157520769 ')&&s.includes('survive=0 full='+n+' ')&&s.includes('hits=40317 legal=184559 ')&&s.endsWith('none'))
   console.log('Verified',p)
 }
}
if(full)await cmd(process.execPath,['verify.mjs','--full'],join(here,'../GPT-R031-code'))
console.log('Passed GPT-R032')
