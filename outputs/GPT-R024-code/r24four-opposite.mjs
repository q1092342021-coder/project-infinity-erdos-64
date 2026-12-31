// GPT-R024. Necessary conditions after exchanging the two sides of Q.
// Node.js 24, no packages. Input is the stored R023 table.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const file=process.argv.find(x=>x.endsWith('.json'))??new URL('../GPT-R023-code/r23search-color.json',import.meta.url)
const {table}=JSON.parse(readFileSync(file))
const seq=n=>Array.from({length:n},(_,i)=>i)
const black=seq(8)
const four=[
 '012 034 156 13 23 2 5',
 '012 034 156 13 23 2 7',
 '012 034 567 05 15 1 3',
 '012 034 567 05 15 1 6'
]
// Apply the strengthened two-defect criterion before switching sides.
function passIntersection(A){
 const pairs=A.filter(S=>S.length===2)
 if(pairs.length!==2)return true
 const [S,T]=pairs,j=S.find(x=>T.includes(x))
 return j===undefined
}
// A list of blocks is the bipartite incidence graph on the black labels.
// Test every simple path from a to b of 1,3,7 successive blocks.
function route(A,a,b){
 function walk(x,vertices,blocks,d){
   if(x===b)return d===1||d===3||d===7
   if(d>=7)return false
   for(let i=0;i<A.length;i++)if(!(blocks>>i&1)&&A[i].includes(x)){
      for(const y of A[i])if(!(vertices>>y&1)&&walk(y,vertices|1<<y,blocks|1<<i,d+1))return true
   }
   return false
 }
 return walk(a,1<<a,0,0)
}
function* more(A,L,n,T=[]){
 if(n===0){yield T;return}
 for(const a of L)for(const b of L)if(a<b&&!route(A,a,b)){
   yield* more([...A,[a,b]],L.filter(x=>x>a&&x!==b),n-1,[...T,[a,b]])
 }
}
function pass24(A,deg){
 const O=black.filter(x=>deg[x]%2===0),L=black.filter(x=>deg[x]===1)
 const n=2-O.length
 if(n<0||!more(A,L,n+1).next().done)return true
 for(const T of more(A,L,n)){
   let ok=true
   for(let mask=0;mask<1<<n;mask++){
     const [q,d]=[...O,...T.map((p,i)=>p[mask>>i&1])]
     const j=A.find(S=>S.includes(q)&&S.includes(d))
     if(j){ok=false;break}
   }
   if(ok)return true
 }
 return false
}
const afterForward=[],after24=[],rejected=[],stats={}
for(const {m,pass} of table)for(const row of pass){
 const A=row.split(' ').map(s=>[...s].map(Number))
 const deg=black.map(x=>A.filter(S=>S.includes(x)).length)
 if(!passIntersection(A))continue
 afterForward.push(row)
 const stat=stats[m]??=[0,0,0,0]
 stat[0]++
 if(pass24(A,deg))after24.push(row)
 else {
   rejected.push(row)
   const o=deg.filter(d=>!(d%2)).length
   stat[o+1]++
   if(process.argv.includes('--detail'))console.log(m,o,row)
 }
}
console.log('by edges, input and rejections at o=0,1,2',stats)
console.log({input:afterForward.length,rejected:rejected.length,left:after24.length,intersection:four.filter(row=>rejected.includes(row))})






assert.equal(afterForward.length,4043)
assert.equal(new Set(afterForward).size,4043)
assert.equal(rejected.length,30)
assert.equal(after24.length,4013)
assert(four.every(x=>!afterForward.includes(x)))
assert.deepEqual([14,15,16].map(m=>stats[m].slice(1)),[[3,0,0],[0,12,0],[0,0,15]])
if(process.argv.includes('--survivors'))console.log(JSON.stringify(after24))
export {after24}
