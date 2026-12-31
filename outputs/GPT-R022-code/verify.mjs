// Node.js 24. With --full, also replay the previous round's Java trees.
import {execFileSync} from 'node:child_process'
import {dirname,join} from 'node:path'
import {fileURLToPath} from 'node:url'
const home=dirname(fileURLToPath(import.meta.url))
const run=(file,...args)=>execFileSync(process.execPath,[join(home,file+'.mjs'),...args],{cwd:home,stdio:'inherit'})
for(const file of ['sieve','five','n21-isolate','eleven'])run('../GPT-R021-code/'+file)
for(const file of ['n22','n22-branch','seventeen','hand','seventeen-table','join','root'])run(file)
console.log('Passed local checks for GPT-R022.')
if(process.argv.includes('--full'))run('../GPT-R021-code/verify','--full')
