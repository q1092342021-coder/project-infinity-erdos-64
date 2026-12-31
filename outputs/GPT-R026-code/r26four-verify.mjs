// Enumerate local edge subsets using vertex degrees and union-find.
// The second program r25eighteen-audit.mjs builds disjoint paths directly.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const table=JSON.parse(readFileSync(new URL('r26four.json',import.meta.url)))
const shapes=['111000','322000','221100','312100','213100','312200','221210','231220']
const pairs=['ey','ea','eb','ya','yb','ab']
const fields={A:'yac',B:'ya',S:'xyab',C:'xyabc'}
function covers(mask,need){
   return [...need].every((v,i)=>(Number(v)&Number(mask[i]))===Number(v))
}
function checkCoverage(){
   for(const mask of shapes){
     for(const kind of 'SC')assert(table[mask+kind])
     for(const x of 'yab')for(const kind of 'AB'){
        const a=[...'yab'].filter(t=>t!==x)
        const orientations=[a[0]+a[1]+x,a[1]+a[0]+x]
        assert(orientations.some(o=>{
          const name={e:'e',y:o[0],a:o[1],b:o[2]}
          const m=pairs.map(([i,j])=>mask[pairs.findIndex(t=>t.includes(name[i])&&t.includes(name[j]))]).join('')
          return Object.keys(table).some(z=>z.endsWith(kind)&&covers(m,z.slice(0,6)))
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
 const kind=name.at(-1),short='SC'.includes(kind),B=[...fields[kind]],W=[...(short?'Z':'XZ')],ports=W.concat(B),rows=table[name]
 const length=short?2:4,origin=short?'Zx':'XZ'
 assert(/^[0-3]{6}[ABSC]$/.test(name))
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
 const core=short?['xw','we','eZ']:['Xx','xw','we','eZ']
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
 for(let i=0;i<6;i++)for(const size of [4,6]){
   if(!(Number(name[i])&(size===4?1:2)))continue
   const [u,v]=pairs[i].replace('b',short?'b':'x')
   const s=u+(size===4?'qjd':'qjdup')+v
   collect([...s.slice(1)].map((t,i)=>s[i]+t))
 }
 const G=new Map(),empty=new Map()
 for(const [row,z] of rows.entries()){
    const [word,req,...extra]=z.split('!')
    assert.equal(extra.length,0)
    const add=word.split('.')
    assert.equal(add.length,new Set(add).size)
    for(const e of add)assert(e.length===2&&[...B,'i'].includes(e[0])&&[...W,'L','M'].includes(e[1]))
    const n=x=>add.filter(e=>e.includes(x)).length
    if(short)assert.equal(n('i'),0)
    const even=B.filter(t=>n(t)%2===0)
    if(n('i')&&n('i')%2===0)even.push('i')
    if(req!==undefined){assert(add.includes(req));assert(even.every(t=>t===req[0]))}
    else {assert.equal(even.length,1);assert.equal(n(even[0])+(even[0]==='i'?0:2),2)}
    for(const E of subsets(add)){
       if(req&&!E.includes(req))continue
       if(!E.length&&!n('i')&&!(n('L')%2)&&!(n('M')%2)){
          const key=W.map(x=>n(x)%2).join('')
          empty.set(key,1+(empty.get(key)??0))
       }
       const p=forest(E)
       if(!p||n('i')&&p.d.i!==2||n('L')%2&&!p.d.L||n('M')%2&&!p.d.M)continue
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
 
 console.log(JSON.stringify({name,rows:rows.length,local,original,groups,odd,choices,essential,empty:Object.fromEntries(empty)}))
}
for(const name of Object.keys(table))verify(name)
