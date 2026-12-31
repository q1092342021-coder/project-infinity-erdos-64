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
await Promise.all(['examples','enumerate','seed','r29general','r29general-check'].map(x=>node(x)))
console.log('Passed GPT-R029.')
if(full)await cmd(process.execPath,['verify.mjs','--full'],join(here,'../GPT-R028-code'))
