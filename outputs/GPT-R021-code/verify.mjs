// Rebuild evidence from local files. Node 24, JDK 21 for --full.
import fs from 'node:fs'
import os from 'node:os'
import {join,dirname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const dir=dirname(fileURLToPath(import.meta.url))
const scratch=fs.mkdtempSync(join(os.tmpdir(),'Infinity-R021-'))
const raw=file=>fs.readFileSync(file,'utf8')
const read=file=>JSON.parse(raw(file))
const run=(exe,args)=>execFileSync(exe,args,{cwd:dir,stdio:'inherit'})
const node=(file,...args)=>run(process.execPath,[join(dir,file+'.mjs'),...args])
try{
 const table=join(scratch,'local.json'),examples=join(scratch,'examples.json'),lengths=join(scratch,'input.txt')
 node('../GPT-R020-code/verify')
 node('sieve')
 node('five')
 node('parity')
 node('n21-isolate')
 node('tw21-table')
 node('forest')
 node('eleven')
 node('five-edges')
 node('tw21-check',table)
 assert.deepEqual(read(table),read(join(dir,'tw21-cert.json')))
 node('tw21-audit')
 node('r21u-check',join(dir,'r21u.json'),examples)
 assert.deepEqual(read(examples),read(join(dir,'r21u-cert.json')))
 node('r21u-stretch')
 node('generate',lengths)
 const n=raw(lengths).trim().split(/\r?\n/).length
 const proof=join(dir,'r21proof.txt')
 const trees=raw(proof).trim().split(/\r?\n/)
 assert.equal(n,193232);assert.equal(trees.length,n)
 let entries=0
 for(const row of trees){
    assert(/^[0-9 ]+$/.test(row))
    entries+=row.split(' ').length
 }
 assert.equal(entries,919282)
 console.log('Checked evidence files, '+n+' length vectors and '+entries+' tree nodes.')
 if(process.argv.includes('--full')){
   run('javac',['-encoding','UTF-8','-d',scratch,'Replay21.java','Close21.java'])
   run('java',['-Djava.util.concurrent.ForkJoinPool.common.parallelism=7','-cp',scratch,'Replay21',lengths,proof])
 }else console.log('Use node verify.mjs --full to verify every rejection tree.')
}finally{
 for(const file of fs.readdirSync(scratch))if(fs.statSync(join(scratch,file)).isFile())fs.unlinkSync(join(scratch,file))
 fs.rmdirSync(scratch)
}
