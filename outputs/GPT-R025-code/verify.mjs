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
await compare('path-check','path-audit',[9,68,560,74])
await compare('r25eighteen-strong-verify','r25eighteen-strong-audit',[8,164,1326,108])
await compare('r25counter-many-verify','r25counter-many-audit',[3,82,1058,83])
await compare('r25counterTriple-verify','r25counterTriple-audit',[1,8,46,9])
await Promise.all([
 node('mixed-direct'),node('r25eighteen-direct'),node('census'),
 node('two-targets'),
 (async()=>{
    const out=await cmd('java',['r25targets.java'])
    const rows=out.split(/\r?\n/).map(line=>line.match(/\d+/g).map(Number))
    assert.deepEqual(rows,[
      [9,44,369,323,18],[10,34,357,333,10],[11,259,2938,2379,325],
      [12,661,8377,6736,1010],[13,2354,32909,26454,4137],[14,5507,84653,68758,10430],
      [15,21159,355419,287489,46820],[16,57642,1043889,827189,159114],
      [17,195366,3806658,2951964,659392]
    ])
    console.log('Passed simultaneous targets for k=9 through 17.')
 })(),
 (async()=>{
   const r=await cmd('java',['r25counterPaths.java','--extended'])
   const values=r.split(/\r?\n/).map(line=>line.match(/\d+/g).map(Number))
   assert.deepEqual(values,[
    [6,22,110,59,31],[7,72,456,273,113],[8,333,2561,1733,498],
    [9,1184,10704,7629,1894],[10,5617,58464,43584,9267],[11,19678,232087,180650,31763],
    [12,136546,1725695,1309583,279571],[13,673129,9262290,7244268,1344898]
   ])
   console.log('Passed r-6 exhaustion for k=6 through 13.')
 })()
])
console.log('Passed GPT-R025.')
if(full)await cmd(process.execPath,['verify.mjs','--full'],join(here,'../GPT-R024-code'))
