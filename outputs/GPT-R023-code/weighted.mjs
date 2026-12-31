// Recheck four finite tables of weighted identities. No search for the
// auxiliary graphs here. The proofs only need the given lists of new edges.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const rows=JSON.parse(readFileSync(new URL('./r23-local.json',import.meta.url)))
const defaults='xw xX wb yU yV', link='wp pq qj jd qy de'
const specs={
 regular:['xy','xye','bXUVe',defaults,link],
 middleY:['xyb','xbye','XZUVeBA','xX xZ yU yV bB bA','xs sb sj qj jd qy de'],
 high:['xyc','xyec','bXUVeST',defaults+' cS cT',link+' cw'],
 highF:['xyc','xyecf','bXUVeSTf',defaults+' cS cT',link+' cw xs sf'],
 both:['xby','xbyefg','XBUVefg',defaults+' bB',link+' xs sf bt tg'],
 star:['xy','xyef','bXUVef',defaults,link+' js sf'],
 path:['xyf','xyef','bXUVeST',defaults+' fS fT',link+' ps sf']
}
function* pair(A){
 if(!A.length){yield [];return}
 for(let i=1;i<A.length;i++)
   for(const tail of pair(A.slice(1,i)+A.slice(i+1)))
      yield [A[0]+A[i],...tail]
}
function full(A,B){
 const make=M=>Object.fromEntries(M.flatMap(([x,y])=>[[x,y],[y,x]]))
 const L=make(A),R=make(B),s=A[0][0]
 let x=s
 for(let i=1;i<=A.length;i++){x=R[L[x]];if(x===s)return i===A.length}
 throw Error('bad matching')
}
function* subsets(E){
 for(let i=0;i<2**E.length;i++)yield E.filter((v,j)=>i>>j&1)
}
function check(caseName){
 const [core,black,ports,B,R]=specs[caseName],local=B.split(' '),extra=R.split(' ')
 const white=[...ports].filter(t=>t===t.toUpperCase())
 function paths(E,art){
    const deg={},part={}
    function find(v){return part[v]===undefined?v:find(part[v])}
    for(const [u,v] of E){
       const a=find(u),b=find(v)
       if(a===b)return
       part[a]=b
       if((deg[u]=(deg[u]??0)+1)>2||(deg[v]=(deg[v]??0)+1)>2)return
    }
    if(art&&[...core].some(x=>deg[x]!==2))return
    const inn=Object.keys(deg).filter(x=>!ports.includes(x))
    if(!inn.length||inn.some(x=>deg[x]!==2))return
    if(!art&&!E.includes('cw')&&!inn.some(x=>!core.includes(x)&&x!=='w'))return
    const D=[...ports].filter(x=>deg[x]===2).join('')
    if(!art&&D)return
    const A=[...ports].filter(x=>deg[x]===1).join('')
    const groups={}
    for(const x of A)(groups[find(x)]??=[]).push(x)
    const M=Object.values(groups).map(arr=>arr.join(''))
    assert(M.every(s=>s.length===2))
    return {D,A,M,w:!!deg.w,n:inn.length+D.length}
 }
 const phys=new Map()
 for(const E of subsets(local.concat(extra))){
    const info=paths(E,false)
    if(!info)continue
    const {A,M,n}=info
    const k=A+'/'+n
    if(!phys.has(k))phys.set(k,[])
    phys.get(k).push({M,E})
 }
 const groups=new Map()
 let raw=0,original=0,skipW=0
 for(const r of rows[caseName]){
   const add=r.split('.')
   assert.equal(add.length,black.length-1)
   assert.equal(new Set(add.map(e=>e[0])).size,add.length)
   assert(add.every(e=>e.length===2&&black.includes(e[0])&&(e[1]==='w'||white.includes(e[1]))))
   const odd=t=>add.filter(e=>e[1]===t).length%2
   for(const E of subsets(local.concat(add))){
     const info=paths(E,true)
     if(!info||(!info.w&&odd('w')))continue
     raw++
     if(!info.w&&local.includes('xw'))skipW++
     if(E.length===local.length&&local.every(e=>E.includes(e))){original++;continue}
     const {A,D,M,w,n}=info
     // O is the set of absent labels on actual white vertices not used
     // anywhere on the complete cycle. Its parity vector is not fixed.
     for(const O of subsets(white.filter(x=>!A.includes(x)&&!D.includes(x)))){
        const k=[A,D,+w,n,O.join(''),O.map(odd).join('')].join('/')
        if(!groups.has(k))groups.set(k,{A,n,ms:[]})
        groups.get(k).ms.push(M)
     }
   }
 }
 assert.equal(original,rows[caseName].length)
 assert.equal(original%2,1)
 let tests=0,replace=0,noWP=0
 for(const [k,{A,n,ms}] of groups)for(const N of pair(A)){
   tests++
   if(ms.filter(M=>full(M,N)).length%2===0)continue
   const options=(phys.get(A+'/'+n)??[]).filter(({M})=>full(M,N))
   assert(options.length,JSON.stringify({caseName,k,N,ms}))
   if(!options.some(r=>!r.E.includes(caseName==='middleY'?'sj':'wp')))noWP++
   replace++
 }
 console.log({caseName,original,raw,skipW,groups:groups.size,tests,replace,noWP})
}
for(const name of Object.keys(specs))check(name)
