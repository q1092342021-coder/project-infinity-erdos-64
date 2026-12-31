// Project Infinity R022. Reconstruct the arguments without a table of
// surviving pairings. Node.js. No import from the first checkers.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const words=x=>x.split(' ')
const sort=x=>[...x].sort().join('')
const rows=JSON.parse(readFileSync(new URL('n22.json',import.meta.url)))
const translate=(source,strings)=>words(strings).map(rule=>{
  assert.equal(rule.length,source.length)
  return [...source].map((z,i)=>z+rule[i]).filter(e=>e[1]!=='-').join(' ')
})
const common=words('bw wx xX yU yV')
const cases=[
  ['27','xwy','xyefg',common,'wp pq qj jd jT qf dg sy se',rows],
  ['7','xwy','xyefg',common,'wp pq qj jd js qy de sf sg',[
     'yX eX fX gX','xU eU fV gV','xU eV fU gU','yX eX fX gU',
     'yX eX fU gX','yX eV fX gX','yX eU fV gV']],
  ['17','xwyg','xyecg',[...common,'gS','gT'],'wp pq qa ad qy aL de dc',
    translate('xyecg','-SLLL -SSSL -STTL -TLLL LLSS- LSLS- LSSL- S-LLL SLLL- SLSS- SSLL- SSSL- SSTL- STLT- STSL- T-LLL TTLL-')],
  ['11','xwyc','xyec',[...common,'cS','cT'],'wp pq qa ad qy aL de',
    translate('xyec','-SLL -TLL S-SL S-TL S-LL SST- SSL- STL- T-LL TSS- LLL-')],
  ['5','xwy','xye',common,'wp pq qj jd qy de',[
    'eX yX','eU yX','eV yX','eU xU','eV xU']]
]
function* matching(ends){
  if(!ends){yield [];return}
  for(let i=1;i<ends.length;i++)
    for(const tail of matching(ends.slice(1,i)+ends.slice(i+1)))yield [ends[0]+ends[i],...tail]
}
// On the local side, assemble open paths by growing one from the first open
// endpoint. Only the prescribed interior set (including saturated labels)
// may be used between endpoints. This generates no closed components.
function routes(edges,open,interior){
   const g={}
   for(const [x,y] of edges){(g[x]??=[]).push(y);(g[y]??=[]).push(x)}
   const out=[]
   function step(left,free,pairs){
     if(!left){if(!free)out.push(pairs);return}
     const a=left[0]
     function extend(v,rest){
       for(const t of g[v]??[]){
         if(rest.includes(t))extend(t,rest.replace(t,''))
         if(left.indexOf(t)>0)step(left.slice(1).replace(t,''),rest,pairs.concat(a+t))
       }
     }
     extend(a,free)
   }
   step(open,interior,[])
   return out
}
function closes(A,B){
   const map=M=>Object.fromEntries(M.flatMap(([x,y])=>[[x,y],[y,x]]))
   assert.equal(A.length,B.length)
   const u=map(A),v=map(B),s=A[0][0]
   let p=s
   for(let k=1;k<=A.length;k++){
     p=v[u[p]]
     if(p===s)return k===A.length
   }
   throw Error('malformed pairings')
}
function combinations(pool,n){
 if(n===0)return ['']
 if(n<0||pool.length<n)return []
 return [...combinations(pool.slice(1),n),...combinations(pool.slice(1),n-1).map(t=>pool[0]+t)]
}
function test([label,core,odd,base,real,data]){
 const edges=[...base,...words(real)]
 const ports=sort(new Set([...edges.join('')].filter(z=>!core.includes(z)&&!('pqjads'.includes(z)))))
 const extras=sort(new Set([...edges.join('')].filter(z=>'pqjads'.includes(z))))
 assert.equal(data.length,Number(label))
 const baseOpen=sort([...base.join('')].filter(z=>ports.includes(z)))
 const all=data.map(s=>{
   const add=words(s)
   assert(add.every(([u,v])=>odd.includes(u)&&ports.includes(v)&&v===v.toUpperCase()))
   assert.equal(new Set(add.map(x=>x[0])).size,odd.length-1)
   assert.equal(add.length,odd.length-1)
   return base.concat(add)
 })
 let total=0,originals=0,groups=0,connections=0,force=0,weak=0
 // Each port label is either absent, an endpoint, or a saturated interior.
 function split(i,A,D){
   if(i<ports.length){
     split(i+1,A,D);split(i+1,A+ports[i],D);split(i+1,A,D+ports[i]);return
   }
   if(!A||A.length%2)return
   const patterns=all.flatMap(E=>routes(E,A,core+D))
   if(!patterns.length)return
   total+=patterns.length
   if(!D&&A===baseOpen){
     const ref=routes(base,A,core)
     assert.equal(ref.length,1)
     const id=ref[0].join(',')
     const n=patterns.filter(M=>M.join(',')===id).length
     // The original edges are present in every graph. Thus no extra
     // selection has the same signature as the original.
     assert.equal(n,data.length);originals+=n
     for(let n=patterns.length-1;n>=0;n--)if(patterns[n].join(',')===id)patterns.splice(n,1)
   }
   if(!patterns.length)return
   groups++
   const blueprints=combinations(core+extras,core.length+D.length).filter(z=>[...z].some(t=>extras.includes(t)))
   const options=E=>blueprints.flatMap(z=>routes(E,A,z))
   const good=options(edges)
   const omit=options(edges.filter(e=>e!=='wp'))
   for(const N of matching(A)){
      connections++
      if(patterns.filter(M=>closes(M,N)).length%2===0)continue
      force++
      assert(good.some(M=>closes(M,N)),JSON.stringify({label,A,D,N}))
      if(!omit.some(M=>closes(M,N)))weak++
   }
 }
 split(0,'','')
 assert.equal(originals,data.length)
 assert(force>0)
 console.log({label,total,originals,groups,connections,force,unresolvedWithoutWP:weak})
}
for(const t of cases)test(t)
