// Enumerate local edge subsets using vertex degrees and union-find.
// The second program five-audit.mjs builds disjoint paths directly.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const table=JSON.parse(readFileSync(new URL('five.json',import.meta.url)))
import {profiles} from './five-filter.mjs'
const totals={}
const shapes=['2221220100','2111100221','2211120202','2111210322','2111200221','2211100001','2211230202','2211221102']
assert.deepEqual(shapes,profiles)
const pairs=['ey','ea','eb','eo','ya','yb','yo','ab','ao','bo']
const fields={A:'xyabc',B:'xyab',S:'xyabo',C:'xyaboc'}
function covers(mask,need){
   return [...need].every((v,i)=>(Number(v)&Number(mask[i]))===Number(v))
}
function checkCoverage(){
   for(const mask of shapes){
     for(const kind of 'SC')assert(table[mask+kind])
     for(const x of 'yabo')for(const kind of 'AB'){
        const a=[...'yabo'].filter(t=>t!==x)
        const orientations=a.flatMap(y=>a.filter(t=>t!==y).map(t=>y+t+a.find(s=>s!==y&&s!==t)+x))
        assert(orientations.some(o=>{
          const name={e:'e',y:o[0],a:o[1],b:o[2],o:o[3]}
          const m=pairs.map(([i,j])=>mask[pairs.findIndex(t=>t.includes(name[i])&&t.includes(name[j]))]).join('')
          return Object.keys(table).some(z=>z.endsWith(kind)&&covers(m,z.slice(0,10)))
        }))
     }
   }
}
checkCoverage()
function* subsets(L) {
  for(let a=0;a<2**L.length;a++)yield L.filter((e,j)=>a>>j&1)
}
function* match(A){
 if(!A.length){yield [];return}
 for(let i=1;i<A.length;i++)for(const L of match(A.slice(1,i)+A.slice(i+1)))yield [A[0]+A[i],...L]
}
function join(M,N){
 const S=new Set([M[0][0]])
 for(const v of S)for(const [a,b] of [...M,...N]){
    if(a===v)S.add(b)
    if(b===v)S.add(a)
 }
 return S.size===M.length*2
}
function verify(name){
 const kind=name.at(-1),ordinary='SC'.includes(kind),B=[...fields[kind]],W=['Z'],ports=W.concat(B),rows=table[name]
 const length=2,origin='Zx'
 assert(/^[0-3]{10}[ABSC]$/.test(name))
 let local=0,original=0,groups=0,odd=0,choices=0,essential=0
 function forest(E){
    const d={},comp={}
    function root(v){return comp[v]?root(comp[v]):v}
    for(const [u,v] of E){
       const x=root(u),y=root(v)
       if(x===y)return
       comp[x]=y
       d[u]=(d[u]??0)+1;d[v]=(d[v]??0)+1
       if(d[u]>2||d[v]>2)return
    }
    if(Object.keys(d).some(z=>!ports.includes(z)&&d[z]!==2))return
    const A=ports.filter(z=>d[z]===1).join(''),D=ports.filter(z=>d[z]===2).join('')
    if(!A)return
    const part={}
    for(const x of A)part[root(x)]=(part[root(x)]??'')+x
    const M=Object.values(part)
    assert(M.every(s=>s.length===2))
    return {A,D,M,d,E}
 }
 const core=['xw','we','eZ']
 if(B.includes('c'))core.push('cw')
 const paths=[]
 function collect(bridge){
   for(const local of subsets(core)){
      if(!bridge.length&&!local.includes('cw'))continue
      const p=forest(bridge.concat(local))
      if(p)paths.push(p)
   }
 }
 collect([])
 for(let i=0;i<10;i++)for(const size of [4,6]){
   if(!(Number(name[i])&(size===4?1:2)))continue
   const [u,v]=pairs[i].replace('o',ordinary?'o':'x')
   const s=u+(size===4?'qjd':'qjdup')+v
   collect([...s.slice(1)].map((t,i)=>s[i]+t))
 }
 const G=new Map(),empty=new Map()
 for(const [row,z] of rows.entries()){
    const [word,req,...extra]=z.split('!')
    assert.equal(extra.length,0)
    const add=word.split('.')
    assert.equal(add.length,new Set(add).size)
    for(const e of add)assert(e.length===2&&B.includes(e[0])&&[...W,'L','M'].includes(e[1]))
    const n=x=>add.filter(e=>e.includes(x)).length
    const deg=t=>n(t)+(t==='x'&&!ordinary?1:2)
    const even=B.filter(t=>deg(t)%2===0)
    if(req!==undefined){assert(add.includes(req));assert(even.every(t=>t===req[0]))}
    else {assert.equal(even.length,1);assert.equal(deg(even[0]),2)}
    for(const E of subsets(add)){
       if(req&&!E.includes(req))continue
       // In A/B, x has only one exterior edge. An empty local use of x cannot cover it.
       if(!ordinary&&!E.some(e=>e.includes('x')))continue
       if(!E.length&&!(n('L')%2)&&!(n('M')%2)){
          const key=W.map(x=>n(x)%2).join('')
          empty.set(key,1+(empty.get(key)??0))
       }
       const p=forest(E)
       if(!p||n('L')%2&&!p.d.L||n('M')%2&&!p.d.M)continue
       local++
       const {A,D,M}=p
       if(A===origin&&!D){original++;continue}
       for(const N of match(A)){
          if(!join(M,N))continue
          for(const O of subsets(W.filter(t=>!p.d[t]))){
             const key=JSON.stringify([A,D,N,O,O.map(x=>n(x)%2)])
             if(!G.has(key))G.set(key,{A,D,N,list:[]})
             G.get(key).list.push([row,E])
          }
       }
    }
 }
 for(const [key,{A,D,N,list}] of G){
    groups++
    if(list.length%2===0)continue
    odd++
    const target=length+B.reduce((s,x)=>s+Number(A.includes(x))+2*Number(D.includes(x)),0)
    const valid=paths.filter(p=>p.E.length===target&&p.A===A&&[...p.D].every(x=>D.includes(x))&&join(p.M,N))
    assert(valid.length,JSON.stringify({name,key,list,target}))
    choices+=valid.length
    if(valid.every(p=>p.E.some(uv=>uv.includes('j'))))essential++
    if(process.argv.includes('--detail'))console.log({name,key,list,target,route:valid[0].E})
 }
 assert.equal(original%2,1)
 for(const count of empty.values())assert.equal(count%2,0)
 
 const stat=totals[kind]??=Array(7).fill(0)
 ;[1,rows.length,local,original,groups,odd,choices].forEach((n,i)=>stat[i]+=n)
 console.log(JSON.stringify({name,rows:rows.length,local,original,groups,odd,choices,essential,empty:Object.fromEntries(empty)}))
}
for(const name of Object.keys(table))verify(name)
assert.deepEqual(totals,{S:[8,281,2490,78,1010,152,152],C:[8,447,7151,208,2195,268,268],
 B:[29,313,1795,167,975,259,323],A:[29,524,4937,355,2315,597,677]})
