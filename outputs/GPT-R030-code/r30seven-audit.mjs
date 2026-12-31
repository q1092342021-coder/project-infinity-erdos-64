// Independent certificate audit. Grow every auxiliary path from its
// smaller endpoint. Test the final linkage on the original bipartite
// template by tracing a single cycle with all old pairs mandatory.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

const certificates=JSON.parse(readFileSync(new URL('seven.json',import.meta.url),'utf8'))
const ports=[0,1,2,3,4,5,6]
const pop=m=>m.toString(2).replaceAll('0','').length
const bit=i=>1<<i
const vertices=m=>ports.filter(i=>m&bit(i))
const expected=[
  '01 02 12 03 14 35 36',
  '01 02 12 03 34 45 46',
  '01 02 12 03 45 46 56',
  '01 02 12 03 45 46 47'
]
assert.deepEqual(certificates.map(c=>c[0]).sort(),expected.sort())

// Generate all possible old pairings, including on six endpoints.
function* pairs(S,N=ports.map(()=>-1)){
  if(!S.length){yield N.slice();return}
  const x=S[0]
  for(const y of S.slice(1)){
    N[x]=y;N[y]=x
    yield* pairs(S.filter(z=>z!==x&&z!==y),N)
    N[x]=N[y]=-1
  }
}
const matchings=Array.from({length:128},(_,m)=>[...pairs(vertices(m))])
function connected(P,N,A){
  const s=vertices(A)[0]
  let v=s,seen=0
  do{
    seen|=bit(v)|bit(N[v])
    v=P[N[v]]
  }while(v!==s)
  return seen===A
}

function grow({E,f},accept){
  assert(Array.isArray(E)&&E.length>0&&E.length<7)
  assert(E.every(v=>Number.isInteger(v)&&v>=1&&v<128))
  const old=/^old[0-6]$/.test(f)
  if(!old)assert(/^[0-6]:[0-6]$/.test(f))
  const [i,j]=old?[-1,Number(f.at(-1))]:f.split(':').map(Number)
  if(!old)assert(i<E.length&&(E[i]&bit(j)))
  for(const b of ports){
    const d=E.filter(m=>m&bit(b)).length
    if(b!==j)assert.equal(d%2,1)
    if(old&&b===j)assert.equal(d,0)
  }
  const white=E.map(vertices)
  const black=ports.map(x=>E.map((_,u)=>u).filter(u=>E[u]&bit(x)))
  const required=E.reduce((m,w,u)=>m|((pop(w)%2)<<u),0)
  const mate=ports.map(()=>-1)
  // A endpoints; U internal black vertices; W used auxiliary whites.
  function start(lo,A,U,W,forced){
    if(A&&forced&&(required&W)===required)accept(A,U,mate)
    for(let x=lo;x<7;x++)if(!((A|U)&bit(x)))
      walk(x,x,A|bit(x),U,W,forced)
  }
  function walk(x,b,A,U,W,forced){
    for(const w of black[b])if(!(W&bit(w))){
      for(const y of white[w])if(!((A|U)&bit(y))){
        const hit=forced||(w===i&&(b===j||y===j)),V=W|bit(w)
        if(y>x){
          mate[x]=y;mate[y]=x
          start(x+1,A|bit(y),U,V,hit)
          mate[x]=mate[y]=-1
        }
        walk(x,y,A,U|bit(y),V,hit)
      }
    }
  }
  start(0,0,0,0,old)
  return Number(old&&required===0)
}

function templateAdj(str){
  const adj=Array.from({length:15},()=>[])
  for(const [w,row] of str.split(' ').entries()){
    assert(/^[0-7]{2}$/.test(row)&&row[0]!==row[1])
    for(const letter of row){
      const b=7+Number(letter)
      adj[w].push(b);adj[b].push(w)
    }
  }
  return adj
}
// The old system is contracted to N. At each endpoint first reached
// from the template, the only possible continuation uses its old mate.
function realizes(adj,{A,U,N}){
  const start=vertices(A)[0]
  function go(v,used,left){
    for(const w of adj[v]){
      if(w===start){
        if(!left&&(used&A)===A)return true
        continue
      }
      if(used&bit(w))continue
      const next=used|bit(w)
      if(w>=7){
        if(left>0&&go(w,next,left-1))return true
      }else if(A&bit(w)){
        const y=N[w]
        if(!(used&bit(y))&&go(y,next|bit(y),left))return true
      }else if(go(w,next,left))return true
    }
    return false
  }
  return go(N[start],bit(start)|bit(N[start]),pop(U))
}
for(const [template,rows] of certificates){
  const adj=templateAdj(template),groups=new Map()
  let original=0,local=0,joined=0
  for(const row of rows)original+=grow(row,(A,U,P)=>{
    local++
    for(const N of matchings[A])if(connected(P,N,A)){
      joined++
      const key=U+'|'+N.join(',')
      if(!groups.has(key))groups.set(key,{A,U,N,count:0})
      groups.get(key).count++
    }
  })
  assert.equal(original%2,1)
  const odd=[...groups.values()].filter(v=>v.count%2)
  const histogram={}
  for(const record of odd){
    const {A,U}=record
    const bucket=pop(A)+'/'+pop(U)
    histogram[bucket]=(histogram[bucket]??0)+1
    assert(realizes(adj,record),JSON.stringify({template,record}))
  }
  console.log(JSON.stringify({template,rows:rows.length,original,local,joined,
    groups:groups.size,odd:odd.length,histogram}))
}
