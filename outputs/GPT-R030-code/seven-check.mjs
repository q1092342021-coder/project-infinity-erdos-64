import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const proof=JSON.parse(readFileSync(new URL('seven.json',import.meta.url)))
const B=[0,1,2,3,4,5,6]
function* match(A){
 if(!A.length){yield [];return}
 for(let i=1;i<A.length;i++)for(const R of match(A.slice(1,i).concat(A.slice(i+1))))yield [[A[0],A[i]],...R]
}
function span(P,N){
 const S=new Set(N[0])
 for(const i of S)for(const [a,b] of P.concat(N)){
    if(a===i)S.add(b)
    if(b===i)S.add(a)
 }
 return S.size===2*N.length
}
function prove(rows){
 const M=new Map()
 let original=0,local=0,joined=0
 for(const {E,f} of rows){
    assert(E.length<=4&&E.every(v=>Number.isInteger(v)&&v>0&&v<=127))
    const L=E.flatMap((mask,t)=>B.filter(i=>mask>>i&1).map(i=>[i,t+7]))
    const old=f==='old0',a=old?0:+f.split(':')[1]
    const A=B.filter(x=>L.filter(e=>x===e[0]).length%2===0)
    assert(A.every(x=>x===a))
    if(old)assert(L.every(e=>e[0]!==a))
    const flag=old?-1:L.findIndex(([i,j])=>f===(j-7)+':'+i)
    assert(old||flag!==-1)
    const n=7+E.length
    assert(L.length<26)
    subsets:for(let s=0;s<2**L.length;s++){
       if(!old&&!(s>>flag&1))continue
       const d=Array(n).fill(0),p=Array.from(d,(_,i)=>i)
       function root(x){while(x!==p[x])x=p[x];return x}
       for(let q=0;q<L.length;q++)if(s>>q&1){
          const [i,j]=L[q]
          if(++d[i]>2||++d[j]>2||root(i)===root(j))continue subsets
          p[root(i)]=root(j)
       }
       for(let j=7;j<n;j++)if(d[j]!==2&&(d[j]===1||B.filter(i=>E[j-7]>>i&1).length%2))continue subsets
       if(!s){original++;continue}
       const ends=B.filter(i=>d[i]===1),U=B.filter(i=>d[i]===2)
       const P=ends.map(i=>[i,ends.find(j=>i!==j&&root(i)===root(j))]).filter(([i,j])=>i<j)
       assert(ends.length&&ends.length===2*P.length)
       local++
       for(const N of match(ends))if(span(P,N)){
         joined++
         const k=JSON.stringify([U,N]);M.set(k,1+(M.get(k)??0))
       }
    }
 }
 assert(original%2===1)
 const odd=[...M].filter(([k,v])=>v%2).map(([k])=>JSON.parse(k))
 return {rows:rows.length,original,local,joined,groups:M.size,odd}
}

// Count extra black vertices on one real path, or ask for two
// simultaneous paths on distinct black centres.
function admits(T,D,u,N){
 const meet=(i,j)=>T[i].filter(x=>T[j].includes(x))
 if(N.length===1){
    const [[i,j]]=N
    if(u===1)return meet(i,j).length>0
    assert.equal(u,2)
    return D.some(L=>L!==T[i]&&L!==T[j]&&T[i].some(x=>L.includes(x)&&T[j].some(y=>x!==y&&L.includes(y))))
 }
 assert.equal(u,2);assert.equal(N.length,2)
 const [[i,j],[x,y]]=N
 const both=(a,b)=>meet(i,a).some(v=>meet(j,b).some(w=>v!==w))
 return both(x,y)||both(y,x)
}
export const tests=proof.map(([template,rows],index)=>{
  const D=template.split(' ').map(s=>[...s].map(Number))
  const {odd,...stats}=prove(rows),histogram={}
  const set=new Map()
  for(const [U,N] of odd){
     const tag=2*N.length+'/'+U.length
     histogram[tag]=(histogram[tag]??0)+1
     assert(admits(D,D,U.length,N))
     set.set(U.length+':'+JSON.stringify(N),[U.length,N])
  }
  const rec={template,...stats,odd:odd.length,histogram}

  // A negative test. In a pure 14-cycle, count exactly those old
  // edge sets realizing a prescribed (U,N), then split by |N|.
  const R=[0,1,2,4,3,5,6],tot=[0,0,0]
  for(const [U,N] of odd)for(let m=1;m<127;m++){
     // Each bit selects a 2-edge arc via a unique white vertex.
     const d=B.map(i=>(m>>i&1)+(m>>((i+6)%7)&1))
     if(R.some((x,i)=>d[i]!== (U.includes(x)?0:N.flat().includes(x)?1:2)))continue
     const pairs=[]
     for(let i=0;i<7;i++)if(d[i]===1&&(m>>i&1)){
       let j=(i+1)%7
       while(d[j]===2)j=(j+1)%7
       pairs.push([R[i],R[j]].sort().join(''))
     }
     if(pairs.sort().join()===N.map(a=>a.join('')).sort().join())tot[N.length]++
  }
  assert.equal(tot[1],0)
  assert.equal(tot[2]%2,1)
  if(process.argv.includes('--example'))console.log('C14',tot)
  console.log(JSON.stringify(rec))
  assert.deepEqual([stats.rows,stats.original,stats.local,stats.joined,stats.groups,odd.length],
     !index?[118,1,1749,3585,590,51]:[129,1,1975,4383,621,35])
  return [...set.values()]
})
assert.deepEqual(tests[1],tests[2])
assert.deepEqual(tests[1],tests[3])
// Backtrack through relabellings. Test a requirement as soon as all
// its endpoints receive labels. D contains all vertices of this colour.
export function witness(T,D){
 if(T.length!==7)return false
 for(const list of tests.slice(0,2)){
   const steps=B.map(i=>list.filter(([u,N])=>Math.max(...N.flat())===i))
   const F=[]
   function assign(i){
     if(i===7)return true
     for(const row of T)if(!F.includes(row)){
        F.push(row)
        if(steps[i].every(([u,N])=>admits(F,D,u,N))&&assign(i+1))return true
        F.pop()
     }
     return false
   }
   if(assign(0))return true
 }
 return false
}
