// Check the previous reverse criteria together with the new one.
// Each block stores neighbours on the opposite omitted colour class.
import {fiveWitness,triangle,which} from '../GPT-R027-code/five-filter.mjs'
import {readFileSync} from 'node:fs'
const keys=Object.keys(JSON.parse(readFileSync(new URL('ports.json',import.meta.url),'utf8')))
function permutations(A){return A.length?A.flatMap(x=>permutations(A.filter(t=>t!==x)).map(P=>[x,...P])):[[]]}
function make(n){
   const pairs=[]
   for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)pairs.push([i,j])
   const all=new Map()
   for(const key of keys.filter(k=>k.length===pairs.length))for(const P of permutations([...Array(n).keys()])){
      const mask=pairs.map(([i,j],k)=>[P[i],P[j],Number(key[k])]).filter(x=>x[2])
      const code=mask.map(([i,j,b])=>[Math.min(i,j),Math.max(i,j),b].join('')).sort().join()
      if(!all.has(code))all.set(code,{key,mask})
   }
   return [...all.values()]
}
const masks={5:make(5)}
const cache=new Map()
export function witness(T,blocks){
 if(!masks[T.length])return null
 const L=T.map(U=>T.map(V=>{
    if(U===V)return 0
    let a=0
    for(const i of U)for(const j of V){
       if(i===j)a|=1
       else {
         const X=blocks.filter(D=>D!==U&&D!==V&&D.includes(i))
         if(X.some(D=>D.includes(j)))a|=2
         const Y=blocks.filter(D=>D!==U&&D!==V&&D.includes(j))
         if(X.some(B=>Y.some(C=>C!==B&&C.some(v=>v!==i&&v!==j&&B.includes(v)))))a|=4
       }
    }
    return a
 }))
 let code=0
 for(let i=0;i<4;i++)for(let j=i+1;j<5;j++)code=8*code+L[i][j]
 if(cache.has(code))return cache.get(code)
 const hit= masks[T.length].find(({mask})=>mask.every(([u,v,z])=>(L[u][v]&z)===z))?.key??null
 cache.set(code,hit)
 return hit
}
export function forward(A){return witness(A.filter(S=>S.length===2),A)}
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
     return !conflict(pts)&&!which(pts,W)&&!fiveWitness(pts,W)&&!witness(pts,W)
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
