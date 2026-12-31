// Enumerate local edge subsets using vertex degrees and union-find.
// The second program triangle-audit.mjs builds disjoint paths directly.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const table=JSON.parse(readFileSync(new URL('triangle.json',import.meta.url)))
const names=['C3','L2','F2','TC','TY']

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
 const contact=name[0]==='T',small=name==='C3',one=contact||small
 const B=[...(contact?'byea':small?'xyac':name==='F2'?'yaf':'ya')]
 const W=[...(contact?'XT':small?'Z':'XZ')],ports=W.concat(B),rows=table[name]
 const origin=contact?'Xb':small?'Zx':'XZ'
 let local=0,original=0,groups=0,odd=0,choices=0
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
 const real=contact?['xX','xw','wb','xT','pw']:small?['xw','we','eZ','cw']:['xX','xw','we','eZ']
 if(name==='L2')real.push('yq','qp','pu','uj','jt','ta')
 else if(name==='F2')real.push('xs','sf','yq','qp','pw','pu','uk','kd','de')
 else real.push('yq','qp','pu','uk','kd','de','uj','jt','ta')
 const paths=[]
 for(const E of subsets(real)){
    if(!E.some(x=>['xT','yq','cw','xs','de','ta','pw'].includes(x)))continue
    const p=forest(E)
    if(p)paths.push(p)
 }
 const G=new Map(),empty=new Map()
 for(const [row,z] of rows.entries()){
    const [word,req,...extra]=z.split('!')
    assert.equal(extra.length,0)
    const add=word.split('.')
    assert.equal(add.length,new Set(add).size)
    for(const e of add)assert(e.length===2&&[...B,'i'].includes(e[0])&&[...W,'L','M'].includes(e[1]))
    const n=x=>add.filter(e=>e.includes(x)).length
    const even=B.filter(t=>n(t)%2===0)
    if(n('i')&&n('i')%2===0)even.push('i')
    if(req!==undefined){assert(add.includes(req));assert(even.every(t=>t===req[0]))}
    else {assert.equal(even.length,1);assert.equal(n(even[0])+(even[0]==='i'?0:2),2)}
    for(const E of subsets(add)){
       if(req&&!E.includes(req))continue
       // A cycle using only added edges needs 2(4+#i) edges or more,
       // with all positive degrees equal to two.
       if(E.length>=8+2*Number(n('i')>0))
          assert([...new Set(E.join(''))].some(t=>E.filter(e=>e.includes(t)).length!==2))
       if(!E.length&&!n('i')&&!(n('L')%2)&&!(n('M')%2)){
          const key=W.map(x=>n(x)%2).join('')
          empty.set(key,1+(empty.get(key)??0))
       }
       const p=forest(E)
       if(!p||n('i')&&p.d.i!==2||n('L')%2&&!p.d.L||n('M')%2&&!p.d.M)continue
       local++
       const {A,D,M}=p
       if(A===origin&&!D){if(name!=='TY'||n('T')%2)original++;continue}
       for(const N of match(A)){
          if(!join(M,N))continue
          for(const O of subsets(W.filter(t=>!p.d[t]))){
             if(name==='TY'&&O.includes('T')&&n('T')%2===0)continue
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
    const target=(one?2:4)+B.reduce((s,x)=>s+Number(A.includes(x))+2*Number(D.includes(x)),0)
    const valid=paths.filter(p=>p.E.length===target&&p.A===A&&[...p.D].every(x=>D.includes(x))&&join(p.M,N))
    assert(valid.length,JSON.stringify({name,key,list,target}))
    choices+=valid.length

    if(process.argv.includes('--detail'))console.log({name,key,list,target,route:valid[0].E})
 }
 assert.equal(original%2,1,name)
 for(const count of empty.values())assert.equal(count%2,0)

 console.log(JSON.stringify({name,rows:rows.length,local,original,groups,odd,choices,empty:Object.fromEntries(empty)}))
}
assert.deepEqual(Object.keys(table).sort(),names.sort())
for(const name of names)verify(name)
