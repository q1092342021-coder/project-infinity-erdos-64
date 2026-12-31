// Second verifier for nine path tables. Node.js 24+, no dependencies.
// Given terminal degrees, grow a disjoint set of paths, always from the
// first free endpoint. A real replacement can have fewer internal ports.
import fs from 'node:fs'
import assert from 'node:assert/strict'
const tables=JSON.parse(fs.readFileSync(new URL('rows.json',import.meta.url),'utf8'))
const names=["meet","meetc","meetf","meetcf","both","basicf","basiccf","basicc","six"]

assert.deepEqual(Object.keys(tables).sort(),[...names].sort())

const minus=(S,T)=>[...S].filter(a=>!T.includes(a)).join('')
function* subsets(S) {
 if(!S.length){yield '';return}
 for(const t of subsets(S.slice(1))){yield t;yield S[0]+t}
}
function* pairs(A){
 if(!A.length){yield [];return}
 for(const b of A.slice(1)){
    const ab=A[0]+b
    for(const m of pairs(minus(A,ab)))yield [ab,...m]
 }
}
function single(M,N){
 // Count alternating steps before returning to the starting label.
 const inv=P=>Object.fromEntries(P.flatMap(([a,b])=>[[a,b],[b,a]]))
 const m=inv(M),n=inv(N),a=N[0][0]
 let v=a
 for(let i=1;i<=N.length;i++){
   v=n[m[v]]
   if(v===a)return i===N.length
 }
 throw Error('mismatched endpoint sets')
}
function grow(E,A,mid,requireAll,emit){
 const adj={}
 for(const uv of E)for(const [a,b] of [uv,uv[1]+uv[0]])(adj[a]??=[]).push([b,uv])
 function start(free,left,M,seen){
    if(!free){
      if(!requireAll||!left)emit(M,seen)
      return
    }
    const a=free[0]
    function dfs(v,unused,edges){
      for(const [w,edge] of adj[v]??[]){
         if(unused.includes(w))dfs(w,minus(unused,w),edges.concat(edge))
         if(free.indexOf(w)>0)start(minus(free,a+w),unused,M.concat(a+w),edges.concat(edge))
      }
    }
    dfs(a,left,seen)
 }
 start(A,mid,[],[])
}
function parse(line,B,white){
  const [es,force,...extra]=line.split('!')
  assert.equal(extra.length,0)
  const edges=es.split('.')
  assert.equal(new Set(edges).size,edges.length)
  for(const e of edges)assert(e.length===2&&(B+'i').includes(e[0])&&(white+'LM').includes(e[1]))
  const d=t=>edges.filter(e=>e.includes(t)).length
  const core=d('i')?'i':''
  // No complete black-covering cycle can be local: fewer than 4+#core
  // white or black vertices have two or more incident added edges.
  assert(Math.min(...[B+core,white+'LM'].map(S=>[...S].filter(t=>d(t)>=2).length))<4+core.length)
  const degrees=[...(B+core)].map(b=>[b,d(b)+(b==='i'?0:2)])
  if(force!==undefined){
     assert(edges.includes(force))
     assert(degrees.every(([b,k])=>b===force[0]||k%2===1))
  }else{
     const even=degrees.filter(([b,k])=>!(k%2))
     assert.equal(even.length,1)
     assert.equal(even[0][1],2)
  }
  const options=[...subsets('LM')].filter(S=>[...'LM'].every(t=>S.includes(t)?d(t)>=2:d(t)%2===0))
  return {edges,d,core,options,force}
}
function audit(name) {
 const [B,white,originalPair,originalPath,cost]={
   basicf:['byef','X','Xb','Xx xw wb',2],
   basiccf:['byecf','X','Xb','Xx xw wb',2],
   basicc:['byec','XT','Xb','Xx xw wb',2],
   meet:['y','XZ','XZ','Xx xw we eZ',4],
   meetf:['yf','XZ','XZ','Xx xw we eZ',4],
   meetc:['yc','XZ','XZ','Xx xw we eZ',4],
   meetcf:['ycf','XZ','XZ','Xx xw we eZ',4],
   both:['ye','XB','XB','Xx xw wb bB',4],
   six:['ye','XB','XB','Xx xw wb bB',4]
 }[name]
 const ports=white+B,rows=tables[name].map(z=>parse(z,B,white))
 const red=(name==='six'?'yq qj ju uk kd de':'yq qp pw').split(' ')
 if(white.includes('T'))red.push('xT')
 if(B.includes('f'))red.push('xs','sf')
 if(B.includes('c'))red.push('cw')
 const real=originalPath.split(' ').concat(red)
 const inside=minus([...new Set(real.join(''))].join(''),ports)
 const nb=S=>minus(S,white).length
 let local=0,original=0,odd=0,groups=0,choices=0
 // A cycle entirely on old edges is possible if no added edge is
 // forced, no new black is present and every new white can be missed.
 for(const absent of subsets(white)){
   const vectors=new Set()
   for(const t of rows){
      if(t.force||t.core||!t.options.includes(''))continue
      const word=[...absent].map(w=>t.d(w)&1).join('')
      if(!vectors.delete(word))vectors.add(word)
   }
   assert.equal(vectors.size,0,JSON.stringify([B,absent,...vectors]))
 }
 for(const A of subsets(ports)){
    if(!A.length||A.length%2)continue
    const Nlist=[...pairs(A)]
    const free=minus(ports,A)
    for(const D of subsets(free)){
       const systems=[]
       for(const [id,{edges,core,options,force,d}] of rows.entries()){
          for(const l of options)grow(edges,A,D+core+l,true,(M,E)=>{
             if(force&&!E.includes(force))return
             local++
             if(A===originalPair&&!D){original++;return}
             systems.push({id,M,d})
          })
       }
       if(!systems.length)continue
       const Olist=[...subsets(minus(white,A+D))]
       const target=cost+nb(A)+2*nb(D)
       const realSystems=[]
       grow(real,A,D+inside,false,(M,E)=>{
          if(E.length!==target||!E.some(e=>red.includes(e)))return
          realSystems.push({M,E})
       })
       for(const N of Nlist){
          const good=systems.filter(x=>single(x.M,N))
          const available=realSystems.filter(x=>single(x.M,N))
          for(const O of Olist){
             const byWeight=new Map()
             for(const x of good){
                const wt=[...O].map(t=>x.d(t)%2).join('')
                if(!byWeight.has(wt))byWeight.set(wt,[])
                byWeight.get(wt).push(x.id)
             }
             for(const [wt,indexes] of byWeight){
                groups++
                if(indexes.length%2===0)continue
                odd++
                assert(available.length,JSON.stringify({B,A,D,N,O,wt,indexes,target}))
                choices+=available.length
                if(process.argv.includes('--detail'))console.log(JSON.stringify({B,A,D,N,O,wt,indexes,target,witness:available[0].E}))
             }
          }
       }
    }
 }
 assert.equal(original%2,1)
 console.log(JSON.stringify({name,rows:rows.length,local,original,groups,odd,choices}))
}
for(const name of names)audit(name)
