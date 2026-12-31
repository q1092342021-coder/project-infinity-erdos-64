// After the pair tests and the 32-cycle embedding, check chains on both sides.
// Enumerate all traces of the three high white vertices on omitted black vertices.
import {survive} from './r24four-ring.mjs'
import assert from 'node:assert/strict'
const V=[0,1,2,3,4,5,6,7]
function chain(S){
  if(S.length!==3)return false
  return S.some((a,i)=>a.some(x=>S[(i+1)%3].includes(x)&&a.some(y=>y!==x&&S[(i+2)%3].includes(y))))
}
function bad(A,a,b){
  const g=Array.from({length:8+A.length},()=>[])
  A.forEach((S,i)=>{for(const x of S){g[x].push(8+i);g[8+i].push(x)}})
  function dfs(x,d,mask){
    if(x===b)return d===2||d===6||d===14
    if(d===14)return false
    return g[x].some(y=>!(mask>>y&1)&&dfs(y,d+1,mask|1<<y))
  }
  return dfs(a,0,1<<a)
}
function reverse(A){
  const W=V.map(x=>A.flatMap((S,i)=>S.includes(x)?[i]:[]))
  const ext=W.map(L=>3-L.length)
  function ok(){
     const pts=V.filter(v=>ext[v]%2).map(v=>W[v])
     if(pts.length<=1)return false
     if(pts.length===2&&pts[0].some(w=>pts[1].includes(w)))return false
     return !chain(pts)
  }
  function choices(T,i=0){
     if(i===T.length)return ok()
     const S=T[i]
     if(S.length===1&&!choices(T,i+1))return false
     for(const a of S){
        ext[a]--
        const good=choices(T,i+1)
        ext[a]++
        if(!good)return false
     }
     return true
  }
  function place(U,T){
     if(choices(T))return true
     if(T.length===3)return false
     for(const a of U){
        const R=U.filter(x=>x>a)
        if(place(R,[...T,[a]]))return true
        for(const b of R){
           if(bad(A.concat(T),a,b))continue
           if(place(R.filter(x=>x!==b),[...T,[a,b]]))return true
        }
     }
     return false
  }
  return place(V.filter(x=>ext[x]),[])
}
const counts={},left=[]
for(const row of survive){
   const A=row.split(' ').map(b=>[...b].map(Number))
   const m=A.flat().length
   const stage=chain(A.filter(S=>S.length===2))?1:reverse(A)?3:2
   const stat=counts[m]??=[0,0,0]
   stat[stage-1]++
   if(stage===3)left.push(row)
   else if(process.argv.includes('--detail'))console.log(stage,row)
}
console.log(counts)
console.log('remaining',left.length)
assert.deepEqual(counts,{9:[0,0,2],10:[4,0,9],11:[0,0,50],12:[32,0,176],13:[0,0,625],14:[164,4,1097],15:[0,9,1188],16:[73,6,463],17:[0,0,73],18:[0,0,1]})
assert.equal(new Set(left).size,3684)
if(process.argv.includes('--remaining'))console.log(JSON.stringify(left))
export {left}
