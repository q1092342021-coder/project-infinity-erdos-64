// Uppercase B stands for b, lowercase d for the outside black e.
import assert from 'node:assert/strict'
const rows=new Map()
for(const [v,[a,b]] of [['dX','yX'],['dU','yX'],['dV','yX'],['dU','xU'],['dV','xU']].entries()){
 const E=['xw','xX','wB','yU','yV',a,b]
 for(let i=0;i<1<<E.length;i++){
  const A={},M=E.filter((e,j)=>i>>j&1)
  for(const [x,y] of M){(A[x]??=[]).push(y);(A[y]??=[]).push(x)}
  const k=Object.keys(A)
  if(!['x','w','y'].every(z=>A[z]?.length===2)||k.some(z=>A[z].length>2))continue
  const drops=k.filter(z=>A[z].length===2&&!'xwy'.includes(z)).sort()
  const pairs=[]
  let left=M.length
  for(const z of k.filter(z=>A[z].length===1)){
    let prev=z,x=A[z][0],l=1
    while(A[x].length===2){const y=A[x].find(t=>t!==prev);prev=x;x=y;l++}
    if(z<x){pairs.push(z+x);left-=l}
  }
  if(left)continue
  const id=pairs.sort().join('.')+'/'+drops.join('')
  if(!rows.has(id))rows.set(id,[])
  rows.get(id).push([v+1,M.join('-')])
 }
}
const table=Object.fromEntries([...rows].map(([k,v])=>[k,v.map(u=>u[0]).join('')]))
assert.deepEqual(table,{
 'BX.UV/':'12345', 'Bd.UV/X':'1', 'BU/X':'123', 'BV/X':'123',
 'BX.Vd/U':'24','Bd/UX':'2','BV.Ud/X':'2','BX.Ud/V':'35',
 'Bd/VX':'3','BU.Vd/X':'3','BV/U':'45','Bd/UV':'5'
})
console.log(table)
