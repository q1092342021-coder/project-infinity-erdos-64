// Node.js 24. Rebuild both search tables in a new temporary directory.
// Optional --full also replays the R022 and R021 checks, including Java.
import {execFileSync} from 'node:child_process'
import {join,dirname} from 'node:path'
import {tmpdir} from 'node:os'
import {fileURLToPath} from 'node:url'
import {readFileSync,copyFileSync,mkdtempSync,unlinkSync,rmdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const dir=dirname(fileURLToPath(import.meta.url))
function run(file,home=dir,args=[]){
  const out=execFileSync(process.execPath,[join(home,file+'.mjs'),...args],{cwd:home,encoding:'utf8',maxBuffer:32e6})
  console.log(file);process.stdout.write(out)
  return out
}
const proof=run('weighted'),audit=run('r23checkaux')
const expected={regular:[5,25,9,2],both:[25,453,53,39],high:[11,150,102,72],highF:[39,922,284,144],path:[23,329,84,36],star:[11,109,32,16],middleY:[5,62,64,48]}
function summary(data){
  const rows={}
  for(const {0:item} of data.matchAll(/\{[^}]*\}/g)){
    const fields=Object.fromEntries([...item.matchAll(/(\w+): '?([a-zA-Z0-9]+)'?/g)].map(([,k,v])=>[k,v]))
    const id=fields.name??fields.caseName
    rows[id]=[fields.original??fields.graphs,fields.raw??fields.total,fields.replace??fields.needs,fields.noWP??fields.unresolvedWithoutWP].map(Number)
  }
  return rows
}
assert.deepEqual(summary(proof),expected)
assert.deepEqual(summary(audit),expected)
for(const file of ['r23struct-p','r23struct-r','r23struct-seq','r23struct-weight','r23struct-rev','r23struct-parity','r23four','r23fourB','r23search-upper'])run(file)
const scratch=mkdtempSync(join(tmpdir(),'infinity23-'))
const data=['r23search.json','r23search-color.json'],stage=['r23search','r23search-color','filter']
for(const file of stage)copyFileSync(join(dir,file+'.mjs'),join(scratch,file+'.mjs'))
for(const file of stage)run(file,scratch,file==='filter'?['--detail']:[])
const json=(home,name)=>JSON.parse(readFileSync(join(home,name),'utf8'))
for(const name of data)assert.deepEqual(json(scratch,name),json(dir,name))
const {table,extreme}=json(scratch,data[1])
assert.equal(extreme.find(x=>x.m===18).cert.length,84)
const totals=list=>Array.from({length:10},(_,i)=>list.filter(r=>r.m===18-i).reduce((n,r)=>n+(r.pass??r.rows).length,0))
assert.deepEqual(totals(json(scratch,data[0])),[1,82,574,1490,1277,754,208,71,13,5])
assert.deepEqual(totals(table),[1,82,568,1473,1273,754,208,71,13,5])
for(const name of [...data,...stage.map(s=>s+'.mjs')])unlinkSync(join(scratch,name))
rmdirSync(scratch)
console.log('Passed GPT-R023. Both enumerations and both weighted checks agree with the recorded results.')
if(process.argv.includes('--full'))run('verify',join(dir,'../GPT-R022-code'),['--full'])
