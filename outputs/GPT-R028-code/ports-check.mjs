// Compute parity coefficients by subsets of added edges and a union-find.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const tables=JSON.parse(readFileSync(new URL('ports.json',import.meta.url)))
const B='eyabo',W='LMNO',pairs=['ey','ea','eb','eo','ya','yb','yo','ab','ao','bo']
function* match(A){
  if(!A.length){yield [];return}
  for(let i=1;i<A.length;i++){
    const rest=A.slice(1,i)+A.slice(i+1)
    for(const p of match(rest))yield [A[0]+A[i],...p]
  }
}
function connected(A,M,N){
  const reached=new Set([A[0]])
  for(const v of reached)for(const [u,w] of M.concat(N)){
     if(u===v)reached.add(w)
     if(w===v)reached.add(u)
  }
  return reached.size===A.length
}
function check(name,rows){
 assert(/^[0-7]{10}$/.test(name))
 let original=0,local=0
 const groups=new Map()
 for(const word of rows){
    const [line,req,...extra]=word.split('!')
    assert.equal(extra.length,0)
    const E=line.split('.')
    assert.equal(new Set(E).size,E.length)
    for(const e of E)assert(e.length===2&&B.includes(e[0])&&W.includes(e[1]))
    const deg=t=>E.filter(p=>p.includes(t)).length
    const even=[...B].filter(t=>deg(t)%2===0)
    if(req!==undefined){assert(E.includes(req));assert(even.every(t=>t===req[0]))}
    else {assert.equal(even.length,1);assert.equal(deg(even[0]),0)}
    edges: for(let s=0;s<2**E.length;s++){
       if(req&&!(s>>E.indexOf(req)&1))continue
       const parent={},d={}
       function root(x){return parent[x]?root(parent[x]):x}
       for(let i=0;i<E.length;i++)if(s>>i&1){
          const [x,y]=E[i],a=root(x),b=root(y)
          if(a===b)continue edges
          parent[a]=b
          d[x]=(d[x]??0)+1;d[y]=(d[y]??0)+1
          if(d[x]>2||d[y]>2)continue edges
       }
       for(const w of W)if(d[w]!==2&&(d[w]||deg(w)%2))continue edges
       if(!s){original++;continue}
       const A=[...B].filter(b=>d[b]===1).join(''),U=[...B].filter(b=>d[b]===2).join('')
       assert(A.length)
       const ends={}
       for(const v of A)ends[root(v)]=(ends[root(v)]??'')+v
       const M=Object.values(ends)
       assert(M.every(x=>x.length===2))
       local++
       for(const N of match(A))if(connected(A,M,N)){
           const key=[A,U,N.join('.')].join('/')
           groups.set(key,(groups.get(key)??0)+1)
       }
    }
 }
 assert.equal(original%2,1)
 const mask=Array(10).fill(0),terms=[]
 for(const [key,n] of groups)if(n%2){
    const [A,U]=key.split('/')
    assert.equal(A.length,2)
    assert(U.length>=1&&U.length<=3)
    mask[pairs.indexOf(A)]|=1<<(U.length-1)
    terms.push(A+'/'+U)
 }
 assert.equal(mask.join(''),name)
 return {name,rows:rows.length,original,local,groups:groups.size,odd:terms.length,terms:terms.sort()}
}
export const identities=Object.entries(tables).map(([name,rows])=>check(name,rows))
if(import.meta.main)for(const identity of identities)console.log(JSON.stringify(identity))
