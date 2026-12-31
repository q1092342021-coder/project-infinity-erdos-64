// Same joint reverse choices as R028. Include the seven-port test for each selection.
import {fiveWitness,triangle,which} from '../GPT-R027-code/five-filter.mjs'
import {witness} from '../GPT-R028-code/ports-filter.mjs'
import {witness as seven} from './seven-check.mjs'
import {left as input} from '../GPT-R028-code/census.mjs'
import assert from 'node:assert/strict'
const V=[0,1,2,3,4,5,6,7]
function conflict(S){
  return S.length<2 || (S.length<=3 && S.some((U,i)=>S.slice(i+1).some(T=>U.some(x=>T.includes(x)))))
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
export function reverse(A){
  const W=V.map(x=>A.flatMap((S,i)=>S.includes(x)?[i]:[]))
  const ext=W.map(L=>3-L.length)
  function ok(){
     const pts=V.filter(v=>ext[v]%2).map(v=>W[v])
     if(pts.length===2&&pts.some(S=>S.some(i=>A[i].length<3)))return false
     if(pts.length===3&&triangle(pts,W)){
        const losses=24-A.flat().length-ext.reduce((s,x)=>s+x,0)
        const free=A.filter((_,i)=>pts.every(B=>!B.includes(i)))
        if(3-losses+free.reduce((s,S)=>s+3-S.length,0)<6)return false
     }
     return !conflict(pts)&&!which(pts,W)&&!fiveWitness(pts,W)&&!witness(pts,W)&&!seven(pts,W)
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
assert.equal(new Set(input).size,960)
export const left=[]
const pos=[],neg=[],byEdge={},byPair={}
for(const code of input){
 const A=code.split(' ').map(s=>[...s].map(Number))
 const T=A.filter(S=>S.length===2)
 const f=seven(T,A),r=!reverse(A)
 if(f)pos.push(code)
 if(r)neg.push(code)
 if(!f&&!r){
    left.push(code)
    const e=A.flat().length,t=T.length
    byEdge[e]=1+(byEdge[e]??0)
    byPair[t]=1+(byPair[t]??0)
 }
}
assert.deepEqual(pos,[
  '01 02 12 03 14 35 36','01 02 12 03 34 45 46',
  '01 02 12 03 45 46 56','01 02 12 03 45 46 47'])
assert.deepEqual(neg,[])
assert.deepEqual(byEdge,{10:2,11:25,12:59,13:331,14:220,15:303,16:9,17:7})
assert.deepEqual(byPair,{3:92,4:476,5:169,6:190,7:29})
assert.equal(new Set(left).size,956)
console.log('R030',{pos,neg,byEdge,byPair,total:left.length})
if(process.argv.includes('--remaining'))console.log(JSON.stringify(left))
