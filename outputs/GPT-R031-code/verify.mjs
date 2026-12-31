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
import {readFileSync} from 'node:fs'

const norm=s=>s.trim().replace(/\r/g,'')
const read=p=>norm(readFileSync(join(here,p+'.log'),'utf8'))
const lines=s=>norm(s).split('\n')
const sum=A=>A.reduce((a,b)=>a+b,0)
const ints=s=>s.match(/\d+/g).map(Number)
const json=s=>lines(s).map(l=>JSON.parse(l))
const wantHist=[1321227,1618581,1401989,1169261,896079,550206,238898,75817,16819,881,24]
function lower(one,two){
 const a=lines(one), b=lines(two)
 assert.equal(a.pop(),'finished search')
 assert.equal(b.pop(),'verified')
 const rows=a.map(s=>ints(s))
 assert(rows.every(r=>r.length===21))
 const seeds=Array.from({length:29},(_,i)=>i+2)
 assert.deepEqual(rows.map(x=>x[0]).sort((x,y)=>x-y),seeds)
 const totals=rows[0].map((_,i)=>sum(rows.map(r=>r[i])))
 assert.deepEqual(totals.slice(1,3),[81705197,7289782])
 assert.deepEqual(totals.slice(4,10),[882645,1657504,1136117,348465,40203,0])
 assert.deepEqual(totals.slice(10),wantHist)
 assert.deepEqual(ints(b.pop()),[2209923,4031186,2599133,764937,85609,0])
 assert.deepEqual(ints(b.pop()),wantHist)
 assert.deepEqual(ints(b.pop()),[81706653,7289782])
 let upto=0
 assert.deepEqual(b.map(s=>ints(s)),seeds.map(i=>[i,upto+=rows.find(x=>x[0]===i)[2]]))
 assert.equal(sum(wantHist),7289782)
 console.log('Verified both 11+5 searches, 7289782 records, no fifth chord')
}
function upper(s){
 const a=lines(s)
 assert.equal(a.pop(),'none')
 const nodes=ints(a.pop())[0]
 const data=a.map(s=>ints(s))
 assert.equal(data.length,6)
 data.forEach(([id,prefix,splits,count],i)=>{
    assert.equal(id,i);assert.equal(prefix,1106);assert.equal(splits,12759)
    assert(count>0)
 })
 assert.equal(nodes,1106+sum(data.map(t=>t[3])))
 assert.equal(nodes,255501773)
 console.log('Verified 16-chord search',nodes,'nodes')
}
function pcuts(one,two){
 const a=lines(one),b=lines(two)
 assert.equal(a.pop(),'none')
 assert(a[0].startsWith('survive=0 full=328 hist=[141952,'))
 assert(a[1].startsWith('hits=3384 legal=8872 '))
 assert(a[2].startsWith('nodes=12837226 '))
 assert(!one.includes('FOUND'))
 assert.equal(b.pop(),'nodes=12837226 forests=3384 positions=8872 completions=328 verified')
 console.log('Verified two common-edge searches, no surviving completion')
}
const A=json(await node('any-graph'))
assert.deepEqual(A.map(r=>r.labelled),[2,8,128,4096,262144])
assert.equal(sum(A.map(r=>r.labelled)),266378)
const B=json(await node('triple-test'))
assert.equal(B.at(-1).all,335084)
assert.deepEqual(json(await node('marks')),[{single:1031642,positive:561961,all:75560,odd:20824,delta:18750}])
assert.deepEqual(ints(await node('example')),[11,4,32,6,12,10,9,12,13,14,9])
await node('r31sparse-check')
assert.deepEqual(json(await node('free-test')),[
 {size:1,total:1048576,unique:236,eligible:236,high:0},
 {size:3,total:1048576,unique:764,eligible:0,high:0}
])
assert.deepEqual(json(await node('free-examples')).map(v=>v.ways),[
 [3,1,1,3,1,1,3,1,1,3],[1,1,1,1,1,1,1,1,3,1,1,1,1,1]
])
lower(read('r31find'),read('r31check'))
pcuts(read('r31pcuts'),read('r31pcutsCheck'))
upper(read('r31split'))
const java=(name,...args)=>cmd('java',[name+'.java',...args])
if(process.argv.includes('--long')){
 lower(await java('r31find','11','5','6'),await java('r31check','5'))
 pcuts(await java('r31pcuts'),await java('r31pcutsCheck','4'))
 upper(await java('r31split','6'))
}
if(full)await cmd(process.execPath,['verify.mjs','--full'],join(here,'../GPT-R030-code'))
console.log('Passed GPT-R031')
