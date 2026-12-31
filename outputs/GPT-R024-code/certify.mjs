// Enumerate local edge subsets using vertex degrees and union-find.
// The second program r24audit.mjs builds disjoint paths directly.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const table=JSON.parse(readFileSync(new URL('r24rows.json',import.meta.url)))
const summary={y:[1,2,1,1,1],yf:[1,3,1,2,2],yc:[4,12,1,13,4],ycf:[17,102,5,81,11],
  ycb:[16,90,3,75,16],ycfb:[46,365,3,258,29],ya:[1,3,1,2,2],yfa:[1,4,1,3,3],yca:[18,169,9,111,34],ycfa:[52,594,3,299,34]}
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
 const B=[...name],W=[...(name==='yca'?'XZT':'XZ')],ports=W.concat(B),rows=table[name]
 let local=0,original=0,groups=0,odd=0,choices=0,noBridge=0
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
 const real='xX xw we eZ yq qj jd de'.split(' ')
 if(name==='yca')real.push('xT')
 if(B.includes('a'))real.push('at','tp','pd')
 if(B.includes('c'))real.push('cw')
 if(B.includes('b'))real.push('bw')
 if(B.includes('f'))real.push('fs','sx')
 const paths=[]
 for(const E of subsets(real)){
    if(!E.some(x=>['xT','yq','at','cw','bw','fs'].includes(x)))continue
    const p=forest(E)
    if(p)paths.push(p)
 }
 const G=new Map(),empty=new Map()
 for(const [row,z] of rows.entries()){
    const [word,req,...extra]=z.split('!')
    assert.equal(extra.length,0)
    const add=word.split('.')
    assert.equal(add.length,new Set(add).size)
    for(const e of add)assert(e.length===2&&[...B,'i'].includes(e[0])&&[...W,'L'].includes(e[1]))
    const n=x=>add.filter(e=>e.includes(x)).length
    const even=B.filter(t=>n(t)%2===0)
    if(n('i')&&n('i')%2===0)even.push('i')
    if(req!==undefined){assert(add.includes(req));assert(even.every(t=>t===req[0]))}
    else {assert.equal(even.length,1);assert.equal(n(even[0])+(even[0]==='i'?0:2),2)}
    for(const E of subsets(add)){
       if(req&&!E.includes(req))continue
       if(!E.length&&!n('i')&&!(n('L')%2)){
          const key=W.map(x=>n(x)%2).join('')
          empty.set(key,1+(empty.get(key)??0))
       }
       const p=forest(E)
       if(!p||n('i')&&p.d.i!==2||n('L')%2&&!p.d.L)continue
       local++
       const {A,D,M}=p
       if(A==='XZ'&&!D){original++;continue}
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
    const target=4+B.reduce((s,x)=>s+Number(A.includes(x))+2*Number(D.includes(x)),0)
    const valid=paths.filter(p=>p.E.length===target&&p.A===A&&[...p.D].every(x=>D.includes(x))&&join(p.M,N))
    assert(valid.length,JSON.stringify({name,key,list,target}))
    choices+=valid.length
    if(valid.every(p=>p.E.includes('de')))noBridge++
    if(process.argv.includes('--detail'))console.log({name,key,list,target,route:valid[0].E})
 }
 assert.equal(original%2,1)
 for(const count of empty.values())assert.equal(count%2,0)
 assert.deepEqual([rows.length,local,original,groups,odd],summary[name])
 console.log(JSON.stringify({name,rows:rows.length,local,original,groups,odd,choices,noBridge,empty:Object.fromEntries(empty)}))
}
assert.deepEqual(Object.keys(table).sort(),Object.keys(summary).sort())
for(const name of Object.keys(summary))verify(name)
