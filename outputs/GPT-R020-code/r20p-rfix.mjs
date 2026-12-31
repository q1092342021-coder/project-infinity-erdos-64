// Recheck R=16 directly, with the forced choice at h.
// Node.js, no external packages. Optional first argument is the JSON result path.
import fs from 'node:fs'
import assert from 'node:assert/strict'
const vertices=Array.from({length:16},(_,i)=>i)
const ring=vertices.map(i=>[i,(i+1)%16])
const histogram={}, R=[]
function add(key){histogram[key]=(histogram[key]??0)+1}
function localCycles(edges){
  const graph=Array.from({length:20},()=>[])
  const seen=new Set()
  function path(x,t,k){
    if(k===1)return graph[x].includes(t)
    seen.add(x)
    const found=graph[x].some(y=>y!==t&&!seen.has(y)&&path(y,t,k-1))
    seen.delete(x)
    return found
  }
  for(const [x,y] of ring){graph[x].push(y);graph[y].push(x)}
  for(const [x,y] of edges){
    if([3,7,15].some(k=>path(x,y,k)))return true
    graph[x].push(y); graph[y].push(x)
  }
  return false
}
function closed(edges){
  const comp=Array.from({length:20},(_,i)=>i)
  for(const [x,y] of edges){
    const a=comp[x],b=comp[y]
    if(a===b)return true
    for(let j=0;j<20;j++)if(comp[j]===a)comp[j]=b
  }
  return false
}
function* select(points, left){
  if(!left){yield [];return}
  for(let j=0;j<=points.length-left;j++)for(const tail of select(points.slice(j+1),left-1))
    yield [points[j],...tail]
}
// Enumerates all matchings on at most four given points.
function* matchings(points){
  if(!points.length){yield [];return}
  const [x,...rest]=points
  yield* matchings(rest)
  for(const y of rest)for(const tail of matchings(rest.filter(t=>t!==y)))
    yield [[x,y],...tail]
}
// Exterior high white vertices may connect to two A black points and/or two B black points.
// The same exterior vertex can supply both pairs. A one-edge contribution can always be kept.
function* glue(A,B,cap){
  const groups=A.map(x=>x.slice())
  function* rec(i){
    if(i===B.length){yield groups.map(x=>x.slice());return}
    for(let j=0;j<A.length;j++)if(groups[j].length===2){
      groups[j].push(...B[i]);yield* rec(i+1);groups[j].length=2
    }
    if(groups.length<cap){groups.push(B[i].slice());yield* rec(i+1);groups.pop()}
  }
  if(A.length<=cap)yield* rec(0)
}
function oddEnough(s,e,color,choices){
  // Each list is the pair of potential deleted edges for one four-valent vertex.
  // -1 denotes a deletion which does not reach this particular set of omitted vertices.
  const counts=e.slice()
  function rec(i){
    if(i===choices.length)return s.filter((x,j)=>x%2===color&&counts[j]%2===1).length>=2
    return choices[i].every(x=>{
      const j=s.indexOf(x)
      if(j>=0)counts[j]--
      const ok=rec(i+1)
      if(j>=0)counts[j]++
      return ok
    })
  }
  return rec(0)
}
function realizations(beta,sets,e,chords,pr,qr,highRestriction=true){
  const [a,b]=sets
  const chordEnds=new Set(chords.flat())
  const free=s=>s.filter(x=>!chordEnds.has(x))
  // The one possible additional black high vertex has two P and two Q neighbors.
  // A P neighbor in R is in A, and a Q neighbor in R is in B.
  const yChoices=sets.map((s,k)=>{
    if(!beta)return oddEnough(s,e[k],0,[])?[[]]:[]
    const forced=sets[1-k].some(x=>x===1||x===15)
    const options=[]
    for(let m=forced?2:0;m<=2;m++)for(const t of select(free(s).filter(x=>x%2===0),m)){
      const del=[...t,-1,-1].slice(0,2)
      if(oddEnough(s,e[k],0,[del]))options.push(t)
    }
    return options
  })
  if(yChoices.some(l=>l.length===0))return []
  add('b'+beta+'White')
  const out=[]
  let throughBlack=false
  for(const ya of yChoices[0])for(const yb of yChoices[1]){
    const ys=[...ya,...yb]
    const bridgeChoices=sets.map((s,k)=>{
      const eligible=(k?ya:yb).length?[]:free(s).filter(x=>x%2===1&&(!highRestriction||x!==1&&x!==15))
      // h is always high. Its non-P and non-Q edges are precisely 0-1 and 0-15.
      return [...matchings(eligible)].filter(p=>oddEnough(s,e[k],1,[[1,15],...p]))
    })
    if(bridgeChoices.some(l=>!l.length))continue
    throughBlack=true
    group:for(const A of bridgeChoices[0])for(const B of bridgeChoices[1])for(const groups of glue(A,B,beta+2)){
      const extra=[...ys.map(x=>[16,x]),...groups.flatMap((g,j)=>g.map(x=>[17+j,x]))]
      const local=[...chords,...extra]
      if(localCycles(local))continue
      const bad=sets.some((s,k)=>closed([...(k?qr:pr).map(i=>ring[i]),...local.filter(([x,y])=>s.includes(y))]))
      if(!bad){out.push({ys,groups});break group}
    }
  }
  if(throughBlack)add('b'+beta+'Black')
  if(out.length)add('b'+beta+'Final')
  return out
}
function check({z,a,b,pr,qr},chords){
  add('base')
  const sets=[a,b]
  if(sets.some((s,k)=>closed([...(k?qr:pr).map(i=>ring[i]),...chords.filter(([x])=>s.includes(x))])))return
  const e=sets.map(s=>s.map(x=>3-[...ring,...chords].filter(f=>f.includes(x)&&f.every(y=>s.includes(y))).length))
  const beta0=realizations(0,sets,e,chords,pr,qr)
  const beta1=realizations(1,sets,e,chords,pr,qr)
  if(beta0.length||beta1.length)R.push({z,a,b,pr,qr,chords,e,beta0:beta0.length>0,zeroWitness:beta0[0]??null,beta1})
}
for(let z=2;z<=14;z+=2){
  const doubled=vertices.filter(i=>i%2===1).map(i=>i<z?i:i-1)
  for(const t of select(doubled.filter(i=>i!==z-1&&i!==z),3)){
    const pr=[z-1,...t], qr=doubled.filter(i=>!pr.includes(i))
    const a=pr.flatMap(i=>ring[i]).filter(x=>x!==z).sort((x,y)=>x-y)
    const b=qr.flatMap(i=>ring[i]).filter(x=>x!==z).sort((x,y)=>x-y)
    assert(a.length===7&&b.length===7&&!a.some(x=>b.includes(x)))
    const cand=vertices.map(x=>[x,(x+5)%16]).filter(pair=>[a,b].some(s=>pair.every(x=>s.includes(x))))
    function rec(j,chords){
      check({z,a,b,pr,qr},chords)
      for(let k=j;k<cand.length;k++){
        if(chords.some(edge=>edge.some(x=>cand[k].includes(x))))continue
        const next=[...chords,cand[k]]
        if(!localCycles(next))rec(k+1,next)
      }
    }
    rec(0,[])
  }
}
const overview={histogram,union:R.length,both:R.filter(x=>x.beta0&&x.beta1.length).length}
console.log(JSON.stringify(overview,null,2))
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify({overview,R})+'\n')
