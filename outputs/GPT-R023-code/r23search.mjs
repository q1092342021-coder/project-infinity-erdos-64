// Enumerate induced D on 8 black and 7 white vertices.
// White point = 1-, 2-, or 3-set on [8]. Exclude 4- and 8-cycles.
// Node.js, no dependencies.
import fs from 'node:fs'
const seq=n=>Array.from({length:n},(_,i)=>i)
const bits=seq(256).map(m=>seq(8).filter(i=>m>>i&1))
const masks=[0,1,2,3].map(j=>seq(256).filter(m=>bits[m].length===j))
function* permutations(a){
 if(!a.length){yield [];return}
 for(const v of a)for(const p of permutations(a.filter(t=>t!==v)))yield [v,...p]
}
const permlist=new Map()
function canon(A){
 const types=A.map(m=>bits[m].length).join('')
 if(!permlist.has(types)){
   const runs=[3,2,1].map(t=>[...permutations(A.map((_,j)=>j).filter(j=>bits[A[j]].length===t))])
   permlist.set(types,runs[0].flatMap(a=>runs[1].flatMap(b=>runs[2].map(c=>a.concat(b,c)))))
 }
 let best
 for(const row of permlist.get(types)){
  const z=Array(8).fill(0)
  for(let j=0;j<row.length;j++)for(const i of bits[A[row[j]]])z[i]|=1<<j
  const s=String.fromCharCode(...z.sort((a,b)=>a-b))
  if(best===undefined||s<best)best=s
 }
 return best
}
function permitted(A,x) {
 // A simple cycle closed by the newly added vertex uses a two- or six-step
 // path in the previous incidence graph linking two of the new neighbors.
 for(const b of A)if(bits[b&x].length>=2)return false
 for(const s of bits[x])for(const b of A)if(b>>s&1){
   for(const t of bits[b])if(t!==s)for(const c of A)if(c!==b&&c>>t&1){
     for(const u of bits[c])if(u!==s&&u!==t)for(const d of A)
       if(d!==b&&d!==c&&d>>u&1&&bits[d&x].some(v=>v!==s&&v!==u&&v!==t))return false
   }
 }
 return true
}
function* matchings(A,left=255,j=0){
 if(j===A.length){yield [bits[left][0]];return}
 for(const v of bits[A[j]&left])for(const M of matchings(A,left^(1<<v),j+1))yield [v,...M]
}
const memo=new Map([['',[[]]]])
function build(k,p,s){
 const shape='3'.repeat(k)+'2'.repeat(p)+'1'.repeat(s)
 if(memo.has(shape))return memo.get(shape)
 const prev=s?build(k,p,s-1):p?build(k,p-1,s):build(k-1,p,s)
 const SIZE=s?1:p?2:3
 const dedup=new Map()
 for(const A of prev) {
   const used=A.reduce((a,b)=>a|b,0)
   const maxed=seq(8).filter(i=>A.filter(m=>m>>i&1).length>=3).reduce((m,i)=>m|1<<i,0)
   for(const x of masks[SIZE]){
     if((maxed&x)||((used|x)&((used|x)+1))||!permitted(A,x))continue
     const B=A.concat(x)
     const key=canon(B)
     if(!dedup.has(key))dedup.set(key,B)
   }
 }
 const a=[...dedup.values()]
 memo.set(shape,a)
 return a
}
function show(A){return A.map(m=>bits[m].join('')).join(' ')}
const out=[]
for(let m=19;m>=Number(process.argv[2]??9);m--)for(let k=5;k>=0;k--){
 const p=m-7-2*k,s=7-k-p
 if(p<2||s<0)continue
 const all=build(k,p,s)
 const rows=all.filter(A=>!matchings(A).next().done)
 console.log({m,k,p,s,all:all.length,matchable:rows.length})
 out.push({m,k,p,s,rows:rows.map(show)})
}
fs.writeFileSync(process.argv[3]??new URL('./r23search.json',import.meta.url),JSON.stringify(out,null,2)+'\n')
