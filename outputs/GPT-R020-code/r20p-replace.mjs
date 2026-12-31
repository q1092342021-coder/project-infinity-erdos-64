// Recheck substitutions with a fixed exterior matching, using edge subset enumeration.
// Usage: node r20p-replace.mjs [r20p-pfix.json] [r20p-rfix.json] [output.json]
// The optional output contains each surviving or rejected pattern with both lists of port pairings.
import fs from 'node:fs'
import assert from 'node:assert/strict'
const read=(i,file)=>JSON.parse(fs.readFileSync(process.argv[i]??new URL(file,import.meta.url),'utf8'))
const {P}=read(2,'r20p-pfix.json')
const {R}=read(3,'r20p-rfix.json')
const ring=Array.from({length:16},(_,i)=>[i,(i+1)%16])
function* pairEvery(S){
  if(!S.length){yield [];return}
  const [u,...R]=S
  for(const v of R) for(const M of pairEvery(R.filter(w=>w!==v))) yield [[u,v],...M]
}
function forest(n,E){
  const comp=Array.from({length:n},(_,i)=>i)
  for(const [x,y] of E){
    const a=comp[x],b=comp[y]
    if(a===b)return false
    for(let i=0;i<n;i++)if(comp[i]===a)comp[i]=b
  }
  return true
}
function examine(rec,index,beta){
  const {z,a,b,pr,qr,chords}=rec
  const n=16+beta, s=index?b:a
  const ys=beta?rec.beta1[0].ys:[]
  if(beta)assert.equal(rec.beta1.length,1)
  const shared=index?(qr??rec.pq):pr
  const extra=[...chords,...ys.map(y=>[16,y])]
  const local=[...shared.map(i=>ring[i]),...extra.filter(([x,y])=>s.includes(x)||s.includes(y))]
  const edges=[...ring,...extra]
  const active=new Set([...s,0,z,...(beta?[16]:[])])
  const ports=Array.from({length:n},(_,i)=>active.has(i)?2-local.filter(t=>t.includes(i)).length:0)
  const ends=Array.from({length:n},(_,i)=>i).filter(i=>ports[i]===1)
  assert(ports.every(d=>d>=0&&d<=2))
  assert(ends.length>=2&&ends.length%2===0&&forest(n,local))
  const alternatives=[]
  // Ports of multiplicity two use no local edges, including in every replacement.
  // Elsewhere use zero or two edges in total, counting retained exterior incidences.
  function recEdges(start,chosen,deg){
    if(chosen.length===local.length){
      if(chosen.every(e=>local.includes(e))||deg.some(q=>q===1))return
      if(!forest(n,chosen)||!chosen.flat().some(x=>s.includes(x)))return
      alternatives.push(chosen)
      return
    }
    for(let j=start;j<edges.length;j++){
      const [x,y]=edges[j]
      if(deg[x]>=2||deg[y]>=2)continue
      deg[x]++;deg[y]++
      recEdges(j+1,[...chosen,edges[j]],deg)
      deg[x]--;deg[y]--
    }
  }
  recEdges(0,[],ports.slice())
  // A two-regular multigraph without isolated vertices on its used support is a single cycle
  // iff deleting one arbitrary edge leaves a forest.
  const connected=(M,pm)=>forest(n,[...M,...pm.slice(1)])
  const pairings=[]
  for(const pm of pairEvery(ends)){
    if(!connected(local,pm))continue
    const replacement=alternatives.find(M=>connected(M,pm))??null
    pairings.push({pm,replacement})
  }
  return {local,ends,pairings,ok:pairings.some(t=>!t.replacement)}
}
const cases={},counts={}
for(const [name,list,beta] of [['P',P,0],['R0',R.filter(x=>x.beta0),0],['R1',R.filter(x=>x.beta1.length),1]]){
  const rows=list.map(rec=>{
    const tests=[examine(rec,0,beta),examine(rec,1,beta)]
    return {rec,tests,ok:tests.every(t=>t.ok)}
  })
  const tests=rows.flatMap(x=>x.tests),pairings=tests.flatMap(x=>x.pairings)
  counts[name]={input:list.length,blocked:rows.filter(x=>!x.ok).length,
    surviving:rows.filter(x=>x.ok).length,
    exterior:pairings.length,withReplacement:pairings.filter(t=>t.replacement).length}
  cases[name]=rows
}
console.log(JSON.stringify(counts,null,2))
if(process.argv[4])fs.writeFileSync(process.argv[4],JSON.stringify({counts,cases})+'\n')
