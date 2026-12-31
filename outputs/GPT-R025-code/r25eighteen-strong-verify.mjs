// Enumerate local edge subsets using vertex degrees and union-find.
// The second program r25eighteen-strong-audit.mjs builds disjoint paths directly.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const table=JSON.parse(readFileSync(new URL('r25eighteen-strong.json',import.meta.url)))
const summary={ya:[6,26,1,47,16],yfa:[27,166,1,121,16],yca:[74,717,1,516,40],ycfa:[47,390,1,271,26],
  a:[2,4,1,3,1],ac:[3,9,1,9,4],y:[1,2,1,1,1],yc:[4,12,1,13,4]}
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
 const B=[...name],W=[...((name==='yca'||name==='ya')?'XZT':'XZ')],ports=W.concat(B),rows=table[name]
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
 if((name==='yca'||name==='ya'))real.push('xT')
 if(!B.includes('y'))real[4]='xq'
 if(B.includes('c'))real.push('cw')
 if(B.includes('f'))real.push('fs','sx')
 const paths=[]
 for(const E of subsets(real)){
    if(!E.some(x=>['xT','yq','xq','cw','fs'].includes(x)))continue
    const p=forest(E)
    if(p)paths.push(p)
 }
 const G=new Map(),empty=new Map()
 for(const [row,z] of rows.entries()){
    const [word,req,...extra]=z.split('!')
    assert.equal(extra.length,0)
    const add=word.split('.')
    assert.equal(add.length,new Set(add).size)
    for(const e of add)assert(e.length===2&&[...B,'i'].includes(e[0])&&[...W,'L',...((name==='yca'||name==='ya')?[]:['M'])].includes(e[1]))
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
