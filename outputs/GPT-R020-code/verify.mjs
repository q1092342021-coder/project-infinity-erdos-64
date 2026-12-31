// Project Infinity GPT-R020. Node.js, no third-party modules.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {tmpdir} from 'node:os'
import {join,dirname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'
const dir=dirname(fileURLToPath(import.meta.url))
const scratch=fs.mkdtempSync(join(tmpdir(),'Infinity-R020-'))
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'))
const run=(file,...args)=>execFileSync(process.execPath,[join(dir,file+'.mjs'),...args],{encoding:'utf8'})
const pairKey=edges=>edges.map(([a,b])=>Math.min(a,b)*32+Math.max(a,b)).sort((x,y)=>x-y).join('.')
try{
 for(const [file,out] of [['r20p-pfix','r20p-pfix'],['r20p-rfix','r20p-rfix'],['reroute','rewrite']]){
    const path=join(scratch,out+'.json')
    run(file,path)
    assert.deepEqual(read(path),read(join(dir,out+'.json')))
 }
 const path=join(scratch,'check.json')
 run('r20p-replace',join(scratch,'r20p-pfix.json'),join(scratch,'r20p-rfix.json'),path)
 const A=read(path),B=read(join(scratch,'rewrite.json'))
 let n=0
 for(const name of ['P','R0','R1']){
   const rows=A.cases[name], other=B.filter(x=>x.name===name)
   assert.equal(rows.length,other.length)
   for(const [i,row] of rows.entries()){
     for(const [j,side] of ['a','b'].entries()){
       const list=row.tests[j].pairings,data=other[i][side]
       n+=list.length
       assert.equal(list.length,data.total)
       assert.deepEqual(list.filter(q=>!q.replacement).map(q=>pairKey(q.pm)).sort(),data.survive.slice().sort())
     }
   }
 }
 assert.equal(n,10378)
 console.log('Passed local enumerations and two rerouting checks for '+n+' single-route exterior pairings.')
 const results=JSON.parse(run('r20-transfer'))
 for(const [i,r] of results.entries()){
   assert.deepEqual([r.eligible,r.section4.edgeTests,r.section5.edgeTests,r.graphsFailingSection5IfOmissionFilterDropped],
        [[2664,11520,26496,2304],[19800,82080,205920,17280]][i])
 }
 console.log('Passed both transfer identities on all applicable labelled 4x4 and 4x5 graphs.')
 const [R,P]=read(join(dir,'summary.json'))
 assert.deepEqual([R.local,P.local,R.seqLocal,P.seqLocal],[[22248,253651286],[2826,35642206],384,314])
 assert.equal(P.ordersOut.length,70)
 if(process.argv.includes('--full'))console.log(run('project','--dual'))
 else console.log('Use node verify.mjs --full to regenerate and cross-check every length count.')
}finally{
 for(const name of ['r20p-pfix.json','r20p-rfix.json','rewrite.json','check.json']){
   const p=join(scratch,name)
   if(fs.existsSync(p))fs.unlinkSync(p)
 }
 fs.rmdirSync(scratch)
}
