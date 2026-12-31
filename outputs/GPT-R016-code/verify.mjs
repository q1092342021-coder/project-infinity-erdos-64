// Rebuild with Node 22+ and JDK 21. No network or installed packages needed.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'
const dir=fileURLToPath(new URL('.',import.meta.url)),bin=path.resolve('r016-classes')
const mode=process.argv[2]??'quick'
assert(['examples','quick','census','shore','poles','all'].includes(mode))
const load=name=>fs.readFileSync(path.join(dir,name),'utf8').trim().replaceAll('\r','')
const rows=name=>load(name).split('\n').map(s=>JSON.parse(s))
const exec=(cmd,args)=>execFileSync(cmd,args,{encoding:'utf8',maxBuffer:2**24}).trim().replaceAll('\r','')
function node(script,output,...args){
  const text=exec(process.execPath,[path.join(dir,script),...args])
  assert.equal(text,load(output),script)
  console.log(script,'reproduced',text.split('\n').length,'rows')
}
const cases=rows('r16mD.jsonl')
assert.deepEqual(cases.map(t=>[t.A,t.total,t.classes]),[[2,336,1],[3,896,5],[4,384,1]])
const reps=cases.flatMap(x=>x.data)
function verify(i,j,X,Y){
  const {blocks,D}=reps[i],p=1+Math.max(...blocks.flat()),n=p+blocks.length
  const [x,y]=[D[0],D[j]], [a,b]=D.filter(z=>z!==x&&z!==y)
  assert.equal(X[0],x);assert.equal(X.at(-1),y)
  assert.equal(Y[0],a);assert.equal(Y.at(-1),b)
  assert.equal(new Set([...X,...Y]).size,X.length+Y.length)
  for(const P of [X,Y]){
    assert(P.length<=13)
    for(let k=1;k<P.length;k++){
      const u=Math.min(P[k-1],P[k]),v=Math.max(P[k-1],P[k])
      assert(u>=0&&u<p&&v>=p&&v<n&&blocks[v-p].includes(u))
    }
  }
}
const mod=rows('r16mpaths.jsonl'),switches=rows('support.jsonl')
assert.equal(mod.length,7);assert.equal(switches.length,21)
for(let i=0;i<7;i++){
  assert.equal(mod[i].i,i)
  for(let j=1;j<=3;j++){
    const data=mod[i].cert[j-1]
    assert.equal(Object.keys(data).length,4)
    for(const [key,{a,b}] of Object.entries(data)){
      verify(i,j,a,b)
      assert.equal(key,[(a.length-1)%4,(b.length-1)%4].join(','))
    }
    const row=switches[3*i+j-1]
    assert.equal(row.i,i);assert.equal(row.k,j);assert.equal(row.K,mod[i].sizes[j-1])
    for(const L of [row.P,row.Q]){
      assert.equal(L.length,2);assert.equal(L[1].length,L[0].length+2)
    }
    for(const X of row.P)for(const Y of row.Q)verify(i,j,X,Y)
  }
}
console.log('7 classes, 84 residue witnesses, 21 independent choices verified')
node('r16mpaths.mjs','r16mpaths.jsonl')
node('support.mjs','support.jsonl')
if(mode==='examples')process.exit(0)
node('r16miso.mjs','r16mD.jsonl','D')
fs.mkdirSync(bin,{recursive:true})
exec('javac',['-d',bin,...['r16mc','r16mh','FourMin','r16pPoles'].map(s=>path.join(dir,s+'.java'))])
function run(line){
  const out=exec('java',['-cp',bin,...line.split(' ')])
  console.log(line,out.split('\n').at(-1))
  return out
}
const norm=s=>s.replace(/ time=[0-9.]+/g,'')
function rerun(cmd,file){assert.equal(norm(run(cmd)),norm(load(file)),cmd)}
function graph(masks,p){
  const B=masks.trim().split(/\s+/).map(BigInt)
  const g=Array.from({length:p+B.length},()=>[])
  B.forEach((mask,j)=>{
    assert(mask>0n&&(mask>>BigInt(p))===0n)
    for(let u=0;u<p;u++)if(mask>>BigInt(u)&1n){g[u].push(p+j);g[p+j].push(u)}
  })
  assert(g.every(a=>a.length>=2))
  let used=g.map(()=>false)
  for(let a=0;a<g.length;a++){
    function visit(u,len){
      used[u]=true
      for(const v of g[u]){
        assert(!(a===v&&(len===3||len===7)))
        if(v>a&&!used[v]&&len<7)visit(v,len+1)
      }
      used[u]=false
    }
    visit(a,0)
  }
  return g
}
for(const b of ['h','b']){
  const [head,masks]=run('r16pPoles 25 '+b+' 1 8').split('\n')
  const [,p,q]=head.match(/^witness W=(\d+) B=(\d+) left=0/).map(Number)
  const g=graph(masks,p),D=g.filter(t=>t.length===2)
  assert.equal(g.length,p+q);assert(g.slice(p).every(t=>t.length>=3))
  assert.equal(D.length,2);assert.equal(new Set(D.flat()).size,4)
  assert(D.flat().every(y=>g[y].length===3))
}
const none=run('FourMin 35 3 8').split('\n')
assert.equal(none.length,6);none.forEach((s,i)=>assert(s.startsWith('none N=35 lim=8 mode=3 id='+i+' ')))
const [head,masks]=run('FourMin 36 3 8 5').split('\n')
assert(head.startsWith('LEAF n=18 b=18 '))
const g=graph(masks,18)
for(const a of [g.slice(0,18),g.slice(18)])assert.equal(a.filter(t=>t.length===2).length,2)
if(mode==='census'||mode==='all'){
  for(const [a,N] of [[2,36],[3,39],[4,40]]){
    rerun('r16mh '+a+' '+(N-1)+' 4','r16m'+a+'plain.log')
    rerun('r16mc '+a+' '+N+' 4','r16mD'+a+'.log')
  }
}
if(mode==='shore'||mode==='all')rerun('FourMin 53 3 16','r16Min53.log')
if(mode==='poles'||mode==='all')for(const b of ['b','h'])rerun('r16pPoles 36 '+b+' 3 16','r16p36'+b+'.log')
console.log('Verified',mode)
