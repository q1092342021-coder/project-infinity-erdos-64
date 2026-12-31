// Verify the saved certificates by choosing two incident edges per local
// black vertex and completing white degrees, without enumerating full edge subsets.
// Node.js 20+, run in any directory. The JSON must be beside this file.
import fs from 'node:fs'
import assert from 'node:assert/strict'
const certs=JSON.parse(fs.readFileSync(new URL('tw21-cert.json',import.meta.url),'utf8'))
const config={
 119:{z:12,chords:[[13,2],[15,4]],shared:[1,3,12,14],edits:[[0,43]]},
 143:{z:14,chords:[[1,6],[15,4]],shared:[1,3,5,14],edits:[[0,45]]},
 142:{z:14,chords:[[1,6]],shared:[1,3,5,14],edits:[[47,47],[4,47],[4,45]]}
}
const V=Array.from({length:17},(_,i)=>i)
const circle=V.slice(0,16).map(i=>[i,(i+1)%16])
const canonical=E=>JSON.stringify(E.map(([x,y])=>x<y?[x,y]:[y,x]).sort(([x,y],[u,v])=>x-u||y-v))
const entry=(pairs,drops)=>canonical(pairs)+';'+drops.slice().sort((a,b)=>a-b).join(',')
function profile(E,n,required=[]){
 const deg=Array(56).fill(0),parent=Array.from({length:56},(_,i)=>i)
 const get=x=>parent[x]===x?x:get(parent[x])
 for(const [u,v] of E){
   if(++deg[u]>2||++deg[v]>2)return
   if(get(u)===get(v))return
   parent[get(u)]=get(v)
 }
 if(required.some(x=>deg[x]!==2)||V.some(x=>deg[x]===1)||V.filter(x=>deg[x]).length!==n)return
 const groups={},del=[]
 for(let k=21;k<=55;k++){
   if(deg[k]===2)del.push(k)
   if(deg[k]===1)(groups[get(k)]??=[]).push(k)
 }
 const M=Object.values(groups)
 assert(M.length>0&&M.every(p=>p.length===2))
 return {M,del,id:entry(M,del)}
}
function verify({summary,certificate}){
 const idx=summary.index,{z,chords,shared,edits}=config[idx]
 const L=[16,...V.filter(i=>i<16&&(i<=z-8||i>=z))]
 assert.equal(L.length,10)
 const black=L.filter(i=>i===16||i%2)
 const white=L.filter(i=>!black.includes(i))
 const actual=[...circle,...chords,[16,z-6],[16,z-2]]
 const portMap=new Map([[21,0],[22,0],[39,16],[40,16]])
 for(const i of V.slice(1,16))if(!chords.flat().includes(i)&&i!==z-6&&i!==z-2&&i!==z-4)
   portMap.set(i%2?40+i:21+i,i)
 const external=[...portMap].filter(([t,x])=>L.includes(x))
 const original=[...external,...shared.map(i=>circle[i]),...chords]
 const root=profile(original,10,L).id
 const result=new Map()
 for(const [r,[x,y]] of edits.entries()){
   const all=[...actual.filter(e=>e.every(v=>L.includes(v))&&!e.includes(0)||e[0]===15&&e[1]===0),...external,[1,x],[16,y]]
   const inc=black.map(b=>all.filter(e=>e.includes(b)))
   assert(inc.every(a=>a.length===3))
   const slots=external.filter(([t,i])=>white.includes(i))
   function emit(E){
     const p=profile(E,10,L)
     if(!p)return
     if(p.id===root)assert.equal(canonical(E),canonical(original))
     if(!result.has(p.id))result.set(p.id,edits.map(()=>0))
     result.get(p.id)[r]++
   }
   function pick(j,E){
     if(j===black.length){
       for(let m=0;m<2**slots.length;m++)emit(E.concat(slots.filter((e,k)=>m>>k&1)))
       return
     }
     for(let i=0;i<3;i++)pick(j+1,E.concat(inc[j].filter((e,k)=>i!==k)))
   }
   pick(0,[])
 }
 assert.equal(certificate.length,result.size)
 const counts=edits.map(()=>0)
 let even=0,verified=0,nQ=0
 for(const {pairs,dropped,tally,kind,real} of certificate){
   const id=entry(pairs,dropped)
   assert.deepEqual(tally,result.get(id));result.delete(id)
   tally.forEach((n,i)=>counts[i]+=n)
   const sum=tally.reduce((a,b)=>a+b)
   if(id===root){assert.equal(kind,'Q');nQ=sum;continue}
   if(sum%2===0){assert.equal(kind,'even');even++;continue}
   assert.equal(kind,'replacement')
   assert(real.every(e=>actual.some(f=>canonical([f])===canonical([e]))))
   const terminals=pairs.flat().map(p=>{assert(portMap.has(p));return [p,portMap.get(p)]})
   const w=profile(real.concat(terminals),10+dropped.length)
   assert(w&&w.del.length===0&&canonical(w.M)===canonical(pairs))
   verified++
 }
 assert.equal(result.size,0);assert.equal(nQ,edits.length);assert.equal(nQ%2,1)
 assert.deepEqual(summary,{index:idx,z,counts,totalClasses:certificate.length,canceled:even,replaced:verified,root:nQ})
 console.log('Input '+idx+': '+verified+' replacements checked, '+even+' even classes, '+nQ+' original local choices.')
}
assert.deepEqual(certs.map(x=>x.summary.index),[119,143,142])
certs.forEach(verify)
