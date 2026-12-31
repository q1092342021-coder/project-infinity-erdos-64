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
const old=join(here,'../GPT-R017-code')
const clean=s=>s.replace(/\r/g,'').trim().replace(/ time=\S+$/,'')
const replay=clean(readFileSync(join(here,'h41-replay.log'),'utf8'))
assert.equal(replay,clean(readFileSync(join(old,'r17h41.log'),'utf8')))
assert(replay.includes('none M=41 D=4 mode=3 lim=16 calls=167860062 pivots=121892618 tests=193089719 maxL=29'))
console.log('Verified both h41 logs, ignoring time')
const records=s=>s.split(/\r?\n/).filter(t=>t.startsWith('{"template":')).map(t=>JSON.parse(t))
const [one,two]=await Promise.all([node('seven-check','--example'),node('r30seven-audit'),node('r30p-check'),node('example'),node('r30sparse-check')])
assert.equal(records(one).length,4)
assert.deepEqual(records(one),records(two))
async function search(kind,args,n,checks=[]){
 const a=await cmd('java',['r30bound'+kind+'.java',...args.split(' ')])
 assert(a.endsWith('none')&&a.includes('nodes='+n+' '))
 for(const part of checks)assert(a.includes(part),part)
}
async function bounds(){
 await search('Half','5000000 14',937762,['completed=0 '])
 await search('Half','5000000 13',2949886,['completed=4068 histogram=[3215, 819, 34, 0,'])
 await search('Extend','13 3 100000000',2949886,['leaves=4068','counts=[3215, 819, 34, 0,'])
}
await Promise.all([
 node('census'),bounds(),search('Ring','20000000 20',13417484),
 search('Extend','12 4 100000000',20532746,['leaves=524244',
    'counts=[189113, 185028, 100042, 38536, 10081, 1427, 17, 0,',
    'calls=[11525, 14126, 4884, 311, 0,'])
])
if(process.argv.includes('--independent')){
 const small=await cmd('java',['r30pBound.java','13','3'])
 assert(small.includes('nodes=2949886 leaves=4068')&&small.includes('[3215, 819, 34, 0,'))
 const large=await cmd('java',['r30pBound.java','12','4'])
 assert(large.includes('nodes=20532746 leaves=524244')&&large.includes('[189113, 185028, 100042, 38536, 10081, 1427, 17, 0,')&&large.includes('[24511, 29817, 10115, 622, 0,'))
}
if(process.argv.includes('--regenerate'))await node('seven-gen')
if(process.argv.includes('--h41'))assert.equal(clean(await cmd('java',['r17Shell.java','41','h','3','16'],old)),replay)
console.log('Passed GPT-R030.')
if(full)await cmd(process.execPath,['verify.mjs','--full'],join(here,'../GPT-R029-code'))
