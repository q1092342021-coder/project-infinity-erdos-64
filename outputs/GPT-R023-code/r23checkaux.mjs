// GPT-R023 independent weighted local verification. The first program
// enumerates edge subsets. This one first assigns all port degrees, then
// grows a collection of disjoint open paths for each prescribed interior.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const data=JSON.parse(readFileSync(new URL('./r23-local.json',import.meta.url)))
const words=s=>s.split(' ')
const sort=s=>[...s].sort().join('')
const base=words('xw xX wb yU yV')
const real=words('wp pq qj jd qy de')
const spec={
   regular:['xwy','xye',base,real],
   middleY:['xyb','xbye',words('xX xZ yU yV bB bA'),words('xs sb sj qj jd qy de')],
   high:['xwyc','xyec',base.concat('cS','cT'),real.concat('cw')],
   highF:['xwyc','xyecf',base.concat('cS','cT'),real.concat('cw','xs','sf')],
   both:['xwby','xbyefg',base.concat('bB'),real.concat('xs','sf','bt','tg')],
   star:['xwy','xyef',base,real.concat('js','sf')],
   path:['xwyf','xyef',base.concat('fS','fT'),real.concat('ps','sf')]
}
const edgeKey=edges=>edges.map(sort).sort().join('.')
// Route endpoints are the degree-one labels, all intermediate vertices
// are taken exactly once from the given interior. Cycles cannot occur.
function paths(edges,ends,middle){
   const adj={}
   for(const [a,b] of edges){
     adj[a]=(adj[a]??'')+b
     adj[b]=(adj[b]??'')+a
   }
   const ans=[]
   function piece(free,inside,M,E){
      if(!free.length){
        if(!inside.length)ans.push({M,E:edgeKey(E)})
        return
      }
      const s=free[0]
      function step(v,rest,walk){
        for(const t of adj[v]??''){
          if(rest.includes(t))step(t,rest.replace(t,''),walk.concat(v+t))
          if(free.indexOf(t)>0)piece(free.slice(1).replace(t,''),rest,M.concat(s+t),walk.concat(v+t))
        }
      }
      step(s,inside,E)
   }
   if(ends.length&&ends.length%2===0)piece(ends,middle,[],[])
   return ans
}
function* subsets(pool,n=-1){
   if(n===0){yield '';return}
   if(n>pool.length)return
   if(!pool.length){if(n<0)yield '';return}
   yield* subsets(pool.slice(1),n)
   for(const z of subsets(pool.slice(1),n-1))yield pool[0]+z
}
function* matchings(z){
  if(!z.length){yield [];return}
  for(let i=1;i<z.length;i++)for(const r of matchings(z.slice(1,i)+z.slice(i+1)))yield [z[0]+z[i],...r]
}
function involution(pairs){
   const f={}
   for(const [a,b] of pairs){f[a]=b;f[b]=a}
   return f
}
// Compose two matching involutions and test the return time of a start
// vertex. If there are several components, it returns too soon.
function linked(P,Q){
   const start=Object.keys(Q)[0]
   let s=start,n=0
   do{s=Q[P[s]];n++}while(s!==start)
   return 2*n===Object.keys(Q).length
}
function test(name,[core,term,local,extra]){
   const graphs=data[name].map(rule=>{
      const newEdges=rule.split('.')
      assert.equal(newEdges.length,term.length-1)
      assert.equal(new Set(newEdges.map(x=>x[0])).size,term.length-1)
      const white=local.join('').replace(/[^A-Zw]/g,'')
      for(const e of newEdges)assert(e.length===2&&term.includes(e[0])&&white.includes(e[1]))
      const edges=local.concat(newEdges)
      assert.equal(new Set(edges.map(sort)).size,edges.length)
      const parity=t=>newEdges.filter(edge=>edge[1]===t).length%2
      return {edges,parity}
   })
   const physical=local.concat(extra)
   const ports=sort(new Set([...local.join('')+term].filter(t=>!core.includes(t))))
   const missing=sort(new Set([...extra.join('')].filter(t=>!(core+ports).includes(t))))
   assert(missing.length>0&&missing.length<7)
   let total=0,baseCount=0,connections=0,needs=0,untouched=0,groups=0
   const hits=graphs.map(()=>0)
   const realIndex=new Map()
   function replacements(A,k){
      const key=A+':'+k
      if(!realIndex.has(key)){
         const R=[]
         for(const inside of subsets(core+missing,k)){
           const outside=[...inside].some(s=>missing.includes(s))
           for(const r of paths(physical,A,inside))if(outside||r.E.split('.').includes('cw'))R.push(r)
         }
         realIndex.set(key,R.map(({M,E})=>({p:involution(M),E})))
      }
      return realIndex.get(key)
   }
   const legacy=edgeKey(local)
   for(const A of subsets(ports)){
     if(!A.length||A.length%2)continue
     const free=[...ports].filter(z=>!A.includes(z)).join('')
     for(const D of subsets(free))for(const used of core.includes('w')?[false,true]:[true]){
       const inside=(used?core:core.replace('w',''))+D
       const unused=[...free].filter(t=>/[A-Z]/.test(t)&&!D.includes(t)).join('')
       const selected=[]
       for(const [idx,{edges,parity}] of graphs.entries()){
         if(!used&&parity('w'))continue
         for(const r of paths(edges,A,inside)){
           total++
           if(r.E===legacy){
             baseCount++;hits[idx]++;continue
           }
           selected.push({p:involution(r.M),parity})
         }
       }
       if(!selected.length)continue
       groups++
       for(const exterior of matchings(A)){
         const N=involution(exterior)
         const good=selected.filter(t=>linked(t.p,N))
         if(!good.length)continue
         for(const O of subsets(unused)){
           const sums=new Map()
           for(const {parity} of good){
             const key=[...O].map(parity).join('')
             sums.set(key,(sums.get(key)??0)+1)
           }
           for(const [q,n] of sums){
             connections++
             if(!(n%2))continue
             needs++
             const r=replacements(A,inside.length).filter(x=>linked(x.p,N))
             assert(r.length,JSON.stringify({name,A,D,used,exterior,O,q,n}))
             if(!r.some(x=>!x.E.split('.').includes(name==='middleY'?'js':'pw')))untouched++
             if(process.argv.includes('--detail'))console.log({name,A,D,used,exterior,O,q,n,route:r[0].E})
           }
         }
       }
     }
   }
   assert.equal(baseCount%2,1)
   assert(hits.every(x=>x===1))
   assert(needs>0)
   console.log({name,graphs:graphs.length,total,baseCount,groups,connections,needs,unresolvedWithoutWP:untouched})
}
assert.deepEqual(Object.keys(data).sort(),Object.keys(spec).sort())
for(const row of Object.entries(spec))test(...row)
