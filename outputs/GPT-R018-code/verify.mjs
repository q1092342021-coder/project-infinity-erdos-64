// node verify.mjs [java|full]     JDK 21 supports single-file Java invocation.
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {spawnSync} from 'node:child_process'
import assert from 'node:assert/strict'
const dir=fileURLToPath(new URL('.',import.meta.url))
const mode=process.argv[2]??'quick'
assert(['quick','java','full'].includes(mode))
function normalize(x){return x.replace(/^\ufeff/,'').replace(/\r/g,'').trim().replace(/ time=[0-9.,]+$/gm,'')}
function read(name){
 const data=fs.readFileSync(new URL(name,import.meta.url))
 return normalize(data.toString(data[0]===255?'utf16le':'utf8'))
}
function run(cmd,args,log){
 const x=spawnSync(cmd,args,{cwd:dir,encoding:'utf8',timeout:1800000})
 if(x.error)throw x.error
 assert.equal(x.status,0,x.stderr)
 assert.equal(normalize(x.stdout),read(log))
 console.log('reproduced',log)
}
for(const name of ['comb','gaps','switch'])run(process.execPath,[name+'.mjs'],name+'.log')
const jobs=[
 ['r18wide28.log',28,3,8,7241],
 ['r18weak40.log',40,1,16,14509278],
 ['r18wide43.log',43,3,16,44058554]
]
for(const [name,n,s,l,calls] of jobs){
 const log=read(name)
 if(l===16){
   assert(log.includes('perms=3840 all=31117 canonical=45 seeds=45'))
   assert(log.includes('none M='+n+' D=5 mode='+s+' lim=16 calls='+calls+' '))
 }else{
   assert(log.includes('witness P=28 B=28 calls=7241'))
   const masks=log.split('\n').at(-1).trim().split(/\s+/).map(BigInt)
   assert.equal(masks.length,28)
   const g=Array.from({length:56},()=>[])
   for(const [j,x] of masks.entries()){
     assert(x>0n && x<(1n<<28n))
     for(let i=0;i<28;i++)if(x>>BigInt(i)&1n){g[i].push(j+28);g[j+28].push(i)}
   }
   const low=g.flatMap((N,i)=>N.length<3?[i]:[])
   assert(low.length<=2 && low.every(i=>i<28&&g[i].length===2))
   const arms=low.flatMap(i=>g[i])
   assert(arms.every(i=>g[i].length===3)&&new Set(arms).size===arms.length)
   assert(g[0].length>=5&&g[0].every(i=>g[i].length===3))
   for(const N of g)if(N.length>3)for(const v of N)assert(g[v].length<=3)
   const used=g.map(()=>false)
   function check(s,u,d){
     used[u]=true
     for(const v of g[u]){
       if(v===s)assert(d!==3&&d!==7)
       if(v>s&&d<7&&!used[v])check(s,v,d+1)
     }
     used[u]=false
   }
   for(const s of g.keys())check(s,s,0)
   console.log('witness 28+28 checked, low vertices',low)
 }
 if(mode==='full'||mode==='java'&&l===8)
   run('java',['r18Wide.java',String(n),'h',String(s),String(l)],name)
}
console.log('OK',mode)
