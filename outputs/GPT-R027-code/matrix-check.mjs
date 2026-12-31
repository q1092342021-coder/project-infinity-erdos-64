// New exploration. Each path pair has a label. At each one of six unglued
// terminals, labels with that end choose 0 or 1 for the terminal edge.
// Within each matching no two such edges at DISTINCT glued vertices may hit
// every record at switching points. A necessary test, ignoring internal visits.
import assert from 'node:assert/strict'
const P=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]
const I=P.map(p=>p.map((j,i)=>3*i+j))
const size=Array.from({length:4096},(_,i)=>i.toString(2).split('1').length-1)
const V=[0,1,2,3,4,5]
function test(M){
 const records=M.flatMap((count,k)=>Array(count).fill(k))
 const mask=probe=>records.reduce((m,v,i)=>probe(v)?m|1<<i:m,0)
 const paths=V.map(x=>mask(v=>x<3?Math.floor(v/3)!==x:v%3!==x-3))
 const use=I.map(L=>mask(v=>L.includes(v)))
 const B=V.map(x=>P.map(p=>x<3?p[x]:x-3))
 const separate=V.map(x=>V.map(y=>use.filter((_,i)=>B[x][i]!==B[y][i])))
 const ok=V.map(x=>{
   let allowed=[]
   // The two arms at each vertex may be swapped independently.
   for(let b=paths[x];;b=(b-1)&paths[x]){
      if((!b||b>(paths[x]^b))&&use.every(m=>size[b&m]<=size[m]-2&&size[(paths[x]^b)&m]<=size[m]-2))
          allowed.push(b)
      if(!b)return allowed
   }
 })
 function compatible(x,y,b,c){
    const first=paths[x]^b,second=paths[y]^c
    return separate[x][y].every(m=>m&~(b|c)&&m&~(first|c)&&m&~(b|second)&&m&~(first|second))
 }
 const output=V.map(()=>0)
 function find(w,dom){
    if(!w.length)return true
    const [x,...rest]=w.slice().sort((u,v)=>dom[u].length-dom[v].length)
    for(const b of dom[x]){
       const next=dom.slice()
       if(rest.every(y=>(next[y]=dom[y].filter(c=>compatible(x,y,b,c))).length)){
          output[x]=b
          if(find(rest,next))return true
       }
    }
    return false
 }
 if(!find(V,ok))return null
 for(let i=0;i<6;i++)for(let x=0;x<6;x++)for(let y=x+1;y<6;y++){
    if(B[x][i]===B[y][i])continue
    for(const b of [output[x],output[x]^paths[x]])for(const c of [output[y],output[y]^paths[y]])
        assert(use[i]&~(b|c))
 }
 return output
}
const classes=new Set(),M=Array(9).fill(0)
function gen(i,n){
 if(i<9){
   for(let d=0;d<=n;d++){M[i]=d;gen(i+1,n-d)}
   return
 }
 if(n||I.some(q=>q.reduce((s,i)=>s+M[i],0)<(q.some(i=>!M[i])?4:3)))return
 let list=[]
 for(const r of P)for(const c of P)for(const k of [0,1])list.push(r.flatMap(i=>c.map(j=>M[k?3*j+i:3*i+j])).join(','))
 classes.add(list.sort()[0])
}
gen(1,12)
assert.equal(classes.size,12)
const kept=[...classes].filter(s=>test(s.split(',').map(Number))).map(x=>x.replaceAll(',','')).sort()
assert.deepEqual(kept,['000222222','011111133','011112123','011122122'])
const after=kept.filter(s=>P.every(p=>{
 const w=p.map((j,i)=>Number(s[3*i+j]))
 return !w.includes(0)||!w.includes(1)||!w.includes(3)
}))
assert.deepEqual(after,['000222222','011122122'])
console.log(JSON.stringify({tested:classes.size,kept,after}))
