// Second verifier for the R027 tables. Node.js 24+, no dependencies.
// Given terminal degrees, grow a disjoint set of paths, always from the
// first free endpoint. A real replacement can have fewer internal ports.
import fs from 'node:fs'
import assert from 'node:assert/strict'
const tables=JSON.parse(fs.readFileSync(new URL('five.json',import.meta.url),'utf8'))
const names=Object.keys(tables),counts=[]
assert(names.every(key=>/^[0-3]{10}[ABSC]$/.test(key)))
const list=['2221220100','2111100221','2211120202','2111210322','2111200221','2211100001','2211230202','2211221102']
// Encode the ten pairs by bit masks on e,y,a,b,o. Require every branch
// to be supported even after identifying x with any eligible member of y,a,b,o.
function coupons(code,order){
   const masks=new Set()
   let h=0
   for(let i=0;i<4;i++)for(let j=i+1;j<=4;j++){
      const pair=(1<<order[i])|(1<<order[j])
      if(+code[h]&1)masks.add(pair)
      if(+code[h]&2)masks.add(pair+32)
      h++
   }
   return [...masks]
}
for(const m of list){
  const allowed=coupons(m,[0,1,2,3,4])
  assert(tables[m+'S']&&tables[m+'C'])
  for(const b of [1,2,3,4])for(const t of ['A','B']){
     const U=[1,2,3,4].filter(x=>x!==b)
     const ok=U.some(y=>U.some(a=>a!==y&&names.some(id=>id.endsWith(t)&&coupons(id,[0,y,a,10-b-y-a,b]).every(u=>allowed.includes(u)))))
     assert(ok)
  }
}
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
function parse(line,B,white,adjacent){
  const [es,force,...extra]=line.split('!')
  assert.equal(extra.length,0)
  const edges=es.split('.')
  assert.equal(new Set(edges).size,edges.length)
  for(const e of edges)assert(e.length===2&&B.includes(e[0])&&(white+'LM').includes(e[1]))
  const d=t=>edges.filter(e=>e.includes(t)).length
  const degrees=[...B].map(b=>[b,d(b)+(b==='x'&&adjacent?1:2)])
  if(force!==undefined){
     assert(edges.includes(force))
     assert(degrees.every(([b,k])=>b===force[0]||k%2===1))
  }else{
     const even=degrees.filter(([b,k])=>!(k%2))
     assert.equal(even.length,1)
     assert.equal(even[0][1],2)
  }
  const options=[...subsets('LM')].filter(S=>[...'LM'].every(t=>S.includes(t)?d(t)>=2:d(t)%2===0))
  return {edges,d,options,force}
}
function audit(name){
 const adjacent='AB'.includes(name[10]),B={A:'xyabc',B:'xyab',S:'xyabo',C:'xyaboc'}[name[10]],white='Z',origin='Zx',cost=2
 const rows=tables[name].map(z=>parse(z,B,white,adjacent)),ports=white+B
 const core='xw ew eZ'.split(' ')
 if(B.includes('c'))core.push('cw')
 const all=[core],ends=adjacent?'eyabx':'eyabo'
 for(const mask of coupons(name,[0,1,2,3,4])){
    const [u,v]=[...ends].filter((x,i)=>mask>>i&1)
    const path=mask>=32?[u+'L','Lh','hM','Mk','kN','N'+v]:[u+'L','Lh','hM','M'+v]
    all.push(core.concat(path))
 }
 const nb=S=>minus(S,white).length
 let local=0,original=0,odd=0,groups=0,choices=0
 // A cycle entirely on old edges is possible if no added edge is
 // forced, no new black is present and every new white can be missed.
 for(const absent of subsets(white)){
   const vectors=new Set()
   for(const t of rows){
      if(adjacent||t.force||!t.options.includes(''))continue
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
       // x has degree one in F, so it must appear among local ports of degree one or two.
       if(adjacent&&!(A+D).includes('x'))continue
       const systems=[]
       for(const [id,{edges,options,force,d}] of rows.entries()){
          for(const l of options)grow(edges,A,D+l,true,(M,E)=>{
             if(force&&!E.includes(force))return
             local++
             if(A===origin&&!D){original++;return}
             systems.push({id,M,d})
          })
       }
       if(!systems.length)continue
       const Olist=[...subsets(minus(white,A+D))]
       const target=cost+nb(A)+2*nb(D)
       const realSystems=[]
       for(const [j,real] of all.entries()){
          const inside=minus([...new Set(real.join(''))].join(''),ports)
          grow(real,A,D+inside,false,(M,E)=>{
             if(E.length!==target) return
             if(j>0?!E.includes('Lh'):!E.includes('cw'))return
             realSystems.push({M,E})
          })
       }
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
 counts.push([1,rows.length,local,original,groups,odd,choices])
 console.log(JSON.stringify({name,rows:rows.length,local,original,groups,odd,choices}))
}
for(const name of names)audit(name)
assert.deepEqual(counts[0].map((_,i)=>counts.reduce((s,row)=>s+row[i],0)),[74,1565,16373,808,6495,1276,1420])
