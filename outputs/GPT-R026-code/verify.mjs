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
async function compare(left,right,expected){
 const pick=({name,rows,local,original,groups,odd,choices})=>({name,rows,local,original,groups,odd,choices})
 const normalize=x=>records(x).map(pick).sort((a,b)=>a.name.localeCompare(b.name))
 const first=normalize(await node(left)),second=normalize(await node(right))
 assert.deepEqual(first,second)
 const totals=[first.length,...['rows','local','odd'].map(key=>first.reduce((n,t)=>n+t[key],0))]
 assert.deepEqual(totals,expected)
 console.log('Passed paired verification of',left,totals)
}
await compare('triangle-check','triangle-audit',[5,131,1056,117])
await compare('r26four-verify','r26four-audit',[25,512,3678,472])
const long=process.argv.includes('--long')
await Promise.all([
 node('r26counterLadderCheck'),node('r26copy-check'),node('glue-check'),node('census'),
 (async()=>{
    const direct=await node('r26four-direct')
    const sums=direct.split(/\r?\n/).slice(-2).map(s=>s.match(/\d+/g).map(Number))
    assert.deepEqual(sums,[[2970,2250,9000,0],[78140,46928,186932,0]])
    console.log('Passed direct tests for four terminals.')
 })(),
 (async()=>{
    const out=await cmd('java',['r26counterBoth.java',long?'--long':'--extended'])
    const rows=out.split(/\r?\n/).map(s=>s.match(/\d+/g).slice(0,4).map(Number))
    const table=[
       [6,21,6,21],[9,49,9,49],[12,89,35,216],[16,150,28,236],[20,227,20,227],
       [108,1266,243,2698],[870,10864,1214,15061],[2552,35962,3519,48953],
       [7254,111204,9780,148829],[27224,455595,52199,854842],
       [133763,2381223,236921,4154461],[706295,13321742,1268665,23621696],
       [4594774,90208513,7806118,153071983]
    ]
    assert.deepEqual(rows,[2,4].flatMap(d=>table.slice(0,long?13:12).map((r,i)=>[i+6,d,...r.slice(d-2,d)])))
    console.log('Passed both target tests through k='+(long?18:17)+'.')
 })()
])
console.log('Passed GPT-R026.')
if(full)await cmd(process.execPath,['verify.mjs','--full'],join(here,'../GPT-R025-code'))
