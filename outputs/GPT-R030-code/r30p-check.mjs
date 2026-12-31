// Cross-check of the local numerical contradiction in R030-p.
// Rows y=0,1,2,3 index omitted whites (0 is c); columns x=0,1,2,3
// index omitted blacks (0 is matched to m).  The other double edges
// are y=i -- x=i.  This program does not search the ambient graph.
import assert from 'node:assert/strict'
const I=[0,1,2,3]
const fullW=[2,3,3,3],fullB=[3,3,3,3]
const sum=a=>a.reduce((x,y)=>x+y,0)
const eq=(v,u)=>v.every((n,i)=>n===u[i])
const scenarios=[
  'all','without-M','without-three','without-second-choice',
  'without-parity'
]
const counts=Object.fromEntries(scenarios.map(s=>[s,[0,0,0,0]]))
const witnesses={}
function check(A,n,external,mode){
  const odd=I.filter(i=>n[i]%2===1)
  if(odd.length<2&&mode!=='without-parity')return false
  if(odd.length===2&&mode!=='without-M')
    for(const i of odd)if(A[i].some((v,j)=>v&&external[j]>0))return false
  if(odd.length===3&&mode!=='without-three')
    for(const j of I)if(sum(odd.map(i=>A[i][j]))>1)return false
  return true
}
for(let mask=0;mask<65536;mask++){
  const row=I.map(y=>I.map(x=>mask>>(4*y+x)&1))
  if(!row[1][1]||!row[2][2]||!row[3][3])continue
  const col=I.map(x=>I.map(y=>row[y][x]))
  const w=I.map(y=>fullW[y]-sum(row[y])),b=I.map(x=>fullB[x]-sum(col[x]))
  if(w.some(v=>v<0)||b.some(v=>v<0)||b[0]===0)continue
  if(I.some(i=>I.some(j=>i<j&&sum(I.map(x=>row[i][x]*row[j][x]))>1)))continue
  for(const mode of scenarios){
    const stat=counts[mode]
    stat[0]++
    if(!check(row,w,b,mode))continue
    stat[1]++
    if(mode==='all')assert(eq(w,[1,1,1,1]))
    // Drop the m--x0 double edge.
    const n0=b.map((v,j)=>v-Number(j===0))
    if(!check(col,n0,w,mode))continue
    stat[2]++
    if(mode==='all')assert(eq(b,[2,1,1,1]))
    // The other unused edge at m goes to x=1,2,3 or to the cycle (-1).
    // We allow all endpoints with free capacity even if this might add a C4.
    for(const j of [-1,1,2,3]){
      if(j>=0&&!b[j])continue
      const n1=b.map((v,i)=>v-Number(i===j))
      if(mode!=='without-second-choice'&&!check(col,n1,w,mode))continue
      stat[3]++
      witnesses[mode]??={row:row.map(r=>r.join('')),j,w,n0,n1}
      break
    }
  }
}
console.log(counts,witnesses)
assert.deepEqual(counts,{
  all:[774,59,8,0],
  'without-M':[774,344,302,302],
  'without-three':[774,262,112,79],
  'without-second-choice':[774,59,8,8],
  'without-parity':[774,286,112,95]
})
