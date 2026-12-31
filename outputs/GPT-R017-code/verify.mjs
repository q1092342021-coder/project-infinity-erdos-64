// Node.js 20+; default checks logs, certificates, and both independent local searches.
// With "java" also replay the small Java controls; with "full" replay every Java search.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync,mkdtempSync,rmSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
const base=fileURLToPath(new URL('.',import.meta.url)), mode=process.argv[2]??'quick'
assert(['quick','java','full'].includes(mode))
const scratch=mkdtempSync(join(tmpdir(),'project-infinity-r017-'))
const read=f=>readFileSync(f,'utf8').replace(/^\uFEFF/,'').trim().replaceAll('\r','')
const local=name=>read(join(base,name))
const run=(exe,args)=>execFileSync(exe,args,{cwd:base,encoding:'utf8',maxBuffer:8<<20}).trim().replaceAll('\r','')
const node=(...args)=>run(process.execPath,args)
const rows=s=>s.split('\n').map(JSON.parse)
function positive(log){
 const [head,data]=log.split('\n')
 const [,w,b]=head.match(/^witness [PW]=(\d+) B=(\d+)/)
 const n=Number(w),m=Number(b)
 const blocks=data.trim().split(/\s+/).map(BigInt)
 assert.equal(blocks.length,m)
 const g=Array.from({length:n+m},()=>[])
 blocks.forEach((a,j)=>{
  assert(a>0n&&a<1n<<BigInt(n))
  for(let i=0;i<n;i++)if(a>>BigInt(i)&1n){g[i].push(n+j);g[n+j].push(i)}
 })
 const poles=g.flatMap((row,i)=>row.length===2?[i]:[])
 assert(g.every(row=>row.length>=2)&&poles.length===2&&poles.every(x=>x<n))
 const arms=poles.flatMap(x=>g[x])
 assert(new Set(arms).size===4&&arms.every(x=>g[x].length===3))
 const used=g.map(()=>false)
 function walk(a,v,k){
  used[v]=true
  for(const x of g[v]){
   if(x===a)assert(k!==3&&k!==7)
   if(k<7&&!used[x])walk(a,x,k+1)
  }
  used[v]=false
 }
 for(let a=0;a<n;a++)walk(a,a,0)
 console.log('positive control',n,m,poles)
}
try{
 const w=rows(node('r17Windows.mjs')),p=rows(node('r17Partition.mjs'))
 assert.deepEqual(w.map(x=>x.c),[[1,8,56],[1,4,10,4],[1,2,2]])
 for(const {overlap,k,counts} of p)assert.equal(w[overlap].c[k]??0,counts[3])
 assert.deepEqual(p.map(x=>x.counts),[[27136,7488,208,0],[18179,4467,14,4],[11448,2508,0,0],[2096073,198369,16,0]])
 console.log('local cycles',JSON.stringify(p))
 for(const [name,out,variant] of [['r17mcheck','r17mexamples'],['r17mtheta','r17mtheta'],['r17mladder','r17mladder','7'],['r17mladder','r17mladder9','9']]){
  const f=out+'.json', dest=join(scratch,f)
  const log=node(name+'.mjs',...(variant?['0',dest,variant]:[dest]))
  assert.deepEqual(JSON.parse(read(dest)),JSON.parse(local(f)))
  console.log(f,'verified',name==='r17mcheck'?rows(log).map(x=>[x.info.n,x.info.cycles[16]]):log.split('\n').at(-1))
 }
 const core=JSON.parse(node('core.mjs')),peel=rows(node('r17mpeel.mjs','r16mD.jsonl')),iso=rows(node('lift.mjs'))
 assert.deepEqual(core,JSON.parse(local('core.json')))
 assert.deepEqual(peel,rows(local('peel.jsonl')))
 assert.deepEqual(iso,rows(local('lift.jsonl')))
 const categories=peel.map(z=>z.bad?'violates':z.smallestRetained?'reduces':'strict')
 assert.deepEqual(categories,core.results.map(r=>r.kind))
 assert.deepEqual(iso.map(z=>z.i),[4,5])
 console.log('four terminals',categories)
 const ids=['235','36','37','38','39','40','338','339','340','439','440']
 const logs=ids.map(i=>'r17mreduced'+i+'.log')
 const coverage=[]
 for(const log of logs){
  const entries=[...local(log).matchAll(/^total A=(\d+) n=(\d+) mode=31/gm)]
  coverage.push(...entries.map(m=>m[1]+'-'+m[2]))
 }
 assert.deepEqual(coverage,[2,3,4].flatMap(a=>Array.from({length:10},(_,i)=>a+'-'+(i+31))))
 const reduced=rows(node('r17mcert.mjs',...logs))
 assert.deepEqual(reduced.map(x=>x.seen),[0,14,0,450,0,134,0,0,0,0,0])
 assert.equal(reduced.reduce((a,x)=>a+Object.values(x.histogram).reduce((b,y)=>b+y,0),0),1794)
 console.log('all 1794 pairings verified on 598 leaves')
 if(mode==='full')console.log(node('r17mverify.mjs','replay'))
 const tasks=[
  ['r17h25','r17Shell','25 h 3 8','witness P=25 B=25'],
  ['r17b25','r16pPoles','25 b 3 8','witness W=24 B=23'],
  ['r17h36','r17Shell','36 h 3 16','calls=5232227 pivots=3422850 tests=5611131 maxL=25'],
  ['r17weak36','r17Shell','36 h 1 16','calls=19855821 pivots=12523762 tests=22509261 maxL=25'],
  ['r17h41','r17Shell','41 h 3 16','calls=167860062 pivots=121892618 tests=193089719 maxL=29'],
  ['r17b41','r16pPoles','41 b 3 16','calls=152481222 scans=226043708 closed=16509656 maxW=41 maxB=28']
 ]
 if(mode!=='quick')run('javac',['-encoding','UTF-8','-d',scratch,'r17Shell.java','r16pPoles.java'])
 for(const [log,main,args,expected] of tasks){
  const s=local(log+'.log')
  const clear=t=>t.replace(/ time=\S+$/,'')
  assert(s.includes(expected))
  if(args.startsWith('25'))positive(s)
  else{
   assert(!s.includes('witness')&&s.includes('none M='+args.slice(0,2)))
   if(main==='r17Shell')assert(s.startsWith('perms=384 all=1449 canonical=18 seeds=18\n'))
  }
  if(mode==='full'||mode==='java'&&args.startsWith('25')){
   console.log('replaying',main,args)
   const result=run('java',['-cp',scratch,main,...args.split(' ')])
   assert.equal(clear(result),clear(s))
  }
 }
 console.log('PASS',mode,mode==='full'?'all Java searches rerun':'large Java searches checked from logs only')
}finally{
 rmSync(scratch,{recursive:true,force:true})
}
