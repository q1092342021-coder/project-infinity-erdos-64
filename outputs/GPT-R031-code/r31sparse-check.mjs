// Two records with p=0 and ell=3. Check the restrictions visible on V(P).
// Usage: node outputs/GPT-R031-code/r31sparse-check.mjs
import assert from 'node:assert/strict'
const V = Array.from({length:32},(_,i)=>i)
const ring = V.map(x=>[x,(x+1)%32])
const PQ=[0,31,6,11,15,19,23,27],PR=[5,2,9,13,17,21,25,29],high=[4,8]
const A = V.filter(i=>i&&i!==6&&(PR.includes(i)||PR.includes(i-1)))
const B = V.filter(i=>i&&i!==6&&!A.includes(i))
const neighbors=(E,u)=>E.filter(t=>t.includes(u)).map(([x,y])=>x===u?y:x)
const deg=v=>[0,...high].includes(v)?4:3
function safe(J){
   const g=V.map(i=>neighbors(J,i))
   function dfs(x,start,path){
      for(const y of g[x]){
        if(y===start) {
          if([4,8,16].includes(path.length))return false
          if(path.length===32&&path[1]!==1&&path[1]!==31)return false
          if(path.length===32&&!path.every((u,i)=>[1,31].includes(Math.abs(u-path[(i+1)%32]))))return false
        }
        if(y>start&&!path.includes(y)&&!dfs(y,start,path.concat(y)))return false
      }
      return true
   }
   return V.every(i=>dfs(i,i,[i]))
}
function check(J,cycle,D,inv,drop){
 const Y=D.filter(v=>v%2===Number(inv)),P=D.filter(v=>!Y.includes(v))
 const outside=u=>neighbors(J,u).filter(v=>!D.includes(v)&&!drop.some(t=>t.includes(v)&&t.includes(u)))
 const ext=y=>deg(y)-neighbors(J,y).filter(p=>D.includes(p)).length-drop.filter(e=>e.includes(y)).length
 const odd=Y.filter(y=>ext(y)%2)
 if(odd.length<2)return false
 if(odd.length<=3&&P.some(p=>neighbors(J,p).filter(y=>odd.includes(y)).length>=2))return false
 if(odd.length===2&&odd.some(y=>neighbors(J,y).some(p=>P.includes(p)&&neighbors(J,p).filter(x=>D.includes(x)).length<deg(p))))return false
 if(odd.length!==3)return true
 for(const q of odd){
    if(inv&&ext(q)===3)continue
    for(const p of neighbors(J,q).filter(t=>P.includes(t))){
      for(const w of neighbors(J,p).filter(t=>!D.includes(t))){
        for(const d of odd.filter(t=>t!==q))for(const e of outside(d)){
           const N=neighbors(cycle,w)
           if(!N.includes(e)||N.length<2)continue
           const x=N.find(z=>z!==e),a=odd.find(z=>z!==q&&z!==d)
           if(outside(a).includes(x))return false
           const dw=deg(w)-neighbors(J,w).filter(z=>D.includes(z)).length
           if(dw===2&&!Y.some(v=>outside(v).includes(x)&&ext(v)>=2))return false
        }
      }
    }
 }
 return true
}
function audit(Rch,Qch,log=false){
 const J=ring.concat(Rch,Qch),R=PR.map(i=>ring[i]).concat(Rch),Q=PQ.map(i=>ring[i]).concat(Qch)
 const choose=[[4,3],[4,5]].flatMap(i=>[[8,7],[8,9]].map(j=>[i,j]))
 const items={
    Q:check(J,Q,A,false,[]),
    R:check(J,R,B,false,[]),
    Qrev:choose.every(D=>check(J,Q,A,true,D)),
    Rrev:[1,31].every(t=>check(J,R,B,true,[[0,t]])),
    short:safe(J)
 }
 if(log)console.log({Rch,Qch,items})
 return Object.values(items).every(Boolean)
}

const records=[
 {Rch:[[2,13],[10,21],[18,29]], Qch:[[27,4],[23,12]], labels:[13,3,21,9,29,17,25,5]},
 {Rch:[[10,5],[14,25],[18,29]], Qch:[[27,16],[11,20]], labels:[25,13,29,17,9,5,3,21]}
]
function forest(E){
   const visited=new Set()
   function visit(x,parent){
      assert(!visited.has(x))
      visited.add(x)
      const N=neighbors(E,x)
      assert(N.length<=2)
      for(const y of N)if(y!==parent)visit(y,x)
   }
   for(const x of V)if(!visited.has(x))visit(x,-1)
}
for(const [i,{Rch,Qch,labels}] of records.entries()){
 const J=ring.concat(Rch,Qch)
 assert.equal(J.length,37)
 for(const v of V){
    const N=neighbors(J,v)
    assert(N.length<=deg(v))
    assert.equal(new Set(N).size,N.length)
    assert(N.every(u=>u%2!==v%2))
 }
 assert([1,31].every(v=>!neighbors(J,v).some(w=>high.includes(w))))
 assert(!V.some(v=>high.every(w=>neighbors(J,v).includes(w))))
 forest(PR.map(x=>ring[x]).concat(Rch))
 forest(PQ.map(x=>ring[x]).concat(Qch))
 assert.equal(J.filter(([u,v])=>B.includes(u)&&B.includes(v)).length,8)
 assert.deepEqual(labels.slice().sort((a,b)=>a-b),A.filter(u=>u%2))
 const row=A.filter(u=>u%2===0).map(w=>neighbors(J,w).filter(z=>A.includes(z)).map(z=>labels.indexOf(z)).sort().join('')).sort()
 assert.deepEqual(row,(i?'01 23 45 0 2 6 7':'01 23 45 0 2 4 6').split(' ').sort())
 assert(audit(Rch,Qch,true))
}
