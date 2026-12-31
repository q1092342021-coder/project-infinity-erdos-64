// Auxiliary check of the small matrix argument. No graph existence is assumed.
import assert from 'node:assert/strict'
const perm=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]
const P=perm.map(p=>p.map((j,i)=>3*i+j))
const M=Array(9).fill(0)
let tried=0,accepted=0
const possible=new Set()
function gen(k,budget){
  if(k<9){
     for(let n=0;n<=budget;n++){M[k]=n;gen(k+1,budget-n)}
     return
  }
  tried++
  if(!P.every(p=>p.reduce((s,i)=>s+M[i],0)>=(p.some(i=>!M[i])?4:3)))return
  accepted++
  const forms=[]
  for(const r of perm)for(const c of perm)for(const t of [0,1])
    forms.push(r.flatMap(i=>c.map(j=>M[t?3*j+i:3*i+j])).join(','))
  possible.add(forms.sort()[0])
}
gen(1,11)
assert.deepEqual([...possible],['0,0,1,1,1,3,1,1,3'])
// Rows of signatures of the three pairs of paths in a cell of size 3.
// A,B are the two left end edges. C,D are the two right end edges.
// For either matching, any pair sharing an s edge must differ on both m edges.
let survivors=0
for(let x=0;x<4096;x++){
   const same=(i,j,c)=>((x>>(4*i+c))&1)===((x>>(4*j+c))&1)
   let ok=true
   for(const [i,j] of [[0,1],[0,2],[1,2]])for(const [c,d] of [[2,3],[3,2]])
      if((same(i,j,1)||same(i,j,c))&&(same(i,j,0)||same(i,j,d)))ok=false
   if(ok)survivors++
}
assert.equal(survivors,0)
console.log(JSON.stringify({tried,accepted,classes:[...possible],signatures:4096,survivors}))
