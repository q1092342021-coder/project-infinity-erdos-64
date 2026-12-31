// Audit by growing all disjoint simple paths from the first unused endpoint.
// White vertices are visited exactly twice by edges of one path or not at all.
import assert from 'node:assert/strict'
import fs from 'node:fs'
const tables=JSON.parse(fs.readFileSync(new URL('ports.json',import.meta.url)))
const B='eyabo',W='LMNO'
const minus=(s,t)=>[...s].filter(x=>!t.includes(x)).join('')
function* subsets(A){
   if(!A){yield '';return}
   for(const t of subsets(A.slice(1))){yield t;yield A[0]+t}
}
function* matching(A){
   if(!A){yield [];return}
   for(const b of A.slice(1)){
      const p=A[0]+b
      for(const M of matching(minus(A,p)))yield [p,...M]
   }
}
function row(s){
   const [list,forced,...rest]=s.split('!')
   assert(!rest.length)
   const E=list.split('.'),neigh={}
   for(const v of B+W)neigh[v]=[]
   for(const edge of E){
      assert(/^[eyabo][LMNO]$/.test(edge))
      const [a,b]=edge
      assert(!neigh[a].includes(b))
      neigh[a].push(b);neigh[b].push(a)
   }
   if(forced!==undefined)assert(E.includes(forced))
   const exceptions=[...B].filter(v=>!(neigh[v].length&1))
   if(forced)assert(exceptions.every(t=>forced[0]===t))
   else assert(exceptions.length===1&&!neigh[exceptions[0]].length)
   const odd=[...W].filter(w=>neigh[w].length%2)
   return {neigh,odd,forced}
}
function visit({neigh,odd,forced},A,U,record){
   function paths(free,left,P,used){
      if(!free){
        if(![...U,...odd].some(x=>left.includes(x))&&(!forced||used.includes(forced)))record(P)
        return
      }
      const a=free[0]
      function dfs(v,S,E){
         for(const w of neigh[v]){
            const t=B.includes(v)?v+w:w+v,edges=E.concat(t)
            if(S.includes(w))dfs(w,minus(S,w),edges)
            if(free.indexOf(w)>0)paths(minus(free,a+w),S,P.concat(a+w),edges)
         }
      }
      dfs(a,left,used)
   }
   paths(A,U+W,[],[])
}
function audit(name,lines){
  const rows=lines.map(row)
  const original=rows.filter(r=>!r.forced&&!r.odd.length).length
  assert(original%2)
  const ids=[]
  for(let i=0;i<5;i++)for(const j of B.slice(i+1))ids.push(B[i]+j)
  const tags=ids.map(()=>new Set()),terms=[]
  let local=0,groups=0
  for(const A of subsets(B)){
     if(!A.length||A.length%2)continue
     for(const U of subsets(minus(B,A))){
        const P=[]
        for(const row of rows)visit(row,A,U,M=>P.push(M))
        local+=P.length
        // On 2 endpoints the two pairings always join to one cycle.
        // On 4 endpoints they do so exactly when they disagree.
        assert(A.length===2||A.length===4)
        for(const N of matching(A)){
           const n=P.filter(M=>A.length===2||N[0]!==M[0]).length
           if(!n)continue
           groups++
           if(n%2){
              assert(A.length===2&&U.length)
              tags[ids.indexOf(A)].add(2**(U.length-1))
              terms.push(A+'/'+U)
           }
        }
     }
  }
  assert.equal(tags.map(T=>[...T].reduce((s,t)=>s+t,0)).join(''),name)
  return {name,rows:rows.length,original,local,groups,odd:terms.length,terms:terms.sort()}
}
for(const [name,rows] of Object.entries(tables))console.log(JSON.stringify(audit(name,rows)))
