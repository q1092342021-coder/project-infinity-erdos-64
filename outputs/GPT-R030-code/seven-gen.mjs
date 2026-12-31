// Optional discovery replay. Proof checking does not require this module.
// For 'oldi' rows the root's two old edges must both be used if no
// new edge there is selected. Otherwise the old-edge term depends on
// the actual edge choice and is kept in a separate coordinate.
// The final certificates only have 'old0' with no new edge to 0.
import fs from 'node:fs'
import assert from 'node:assert/strict'
const n=7,max=4,limit=11
const num=1<<n,full=num-1,bits=Array.from({length:num},(_,x)=>[...Array(n).keys()].filter(i=>x>>i&1)),wt=bits.map(t=>t.length)
import {left} from '../GPT-R028-code/census.mjs'
const data=left.filter(t=>t.split(' ').filter(s=>s.length===2).length===n)
const pair=(a,b)=>1<<a|1<<b
const pairs=bits.map(T=>T.flatMap((p,j)=>T.slice(j+1).map(q=>pair(p,q))))
function* match(A){
 if(!A){yield [];return}
 const [x,...R]=bits[A]
 for(const y of R)for(const B of match(A^pair(x,y)))yield [pair(x,y),...B]
}
function ok(A,P,N){
 let m=A&-A
 for(let pre=0;pre!==m;){
   pre=m
   for(const B of [P,N])for(const x of B)if(x&m)m|=x
 }
 return (m&A)===A
}
const pairings=bits.map((B,m)=>[...match(m)])
const labels=new Map(),desc=[{c:1}],bs=new Map(),sol=[],proof=[],allkeys=new Map(),indexes=new Map()
const bit=i=>1n<<BigInt(i)
function key(A,U,N,root=-1){
 const s=A+'.'+U+'.'+N+'.'+root
 if(labels.has(s))return labels.get(s)
 const r=desc.length
 desc.push({A,U,N,root});labels.set(s,r);return r
}
let calls=0
function dict(A,U,M){
 let code=U+'_'+M.join()
 if(indexes.has(code))return indexes.get(code)
 const s=new Map()
 for(const N of pairings[A])if(ok(A,M,N)){
   for(const i of [-1,...bits[A]]){
      const j=key(A,U,N,i)
      s.set(i,(s.get(i)??0n)^bit(j))
   }
 }
 indexes.set(code,s)
 return s
}
function submit(E,f,x){
 if(!x)return
 calls++
 let h=bit(proof.length)
 while(x){
   const k=x.toString(2).length-1
   if(!bs.has(k)){
     proof.push({E,f})
     bs.set(k,{x,h});return
   }
   const b=bs.get(k);x^=b.x;h^=b.h
 }
}
let rows=0
function test(E){
 rows++
 const bad=full^E.reduce((a,b)=>a^b,0)
 const free=!bad, fix=free?bits[full]:bits[bad], f0=free?-1:fix[0]
 let vars=Array(n).fill(0n)
 const used=[],grp=Array.from({length:E.length},()=>Array(n).fill(0n))
 function walk(j,A,U,comp){
   if(j===E.length){
     if(!A){
       if(!U)for(const x of fix)vars[x]^=1n
       return
     }
     const M=[...new Set(bits[A].map(x=>comp[x]&A))].sort((a,b)=>a-b)
     const D=dict(A,U,M),x=D.get(-1)??0n
     for(const a of fix)if(!(U>>a&1))vars[a]^=A>>a&1?D.get(a)??0n:x
     for(let i=0;i<E.length;i++){
       for(const a of bits[used[i]])if(free||a===f0)grp[i][a]^=x
     }
     return
   }
   if(wt[E[j]]%2===0){used[j]=0;walk(j+1,A,U,comp)}
   for(const t of pairs[E[j]&~U]){
      const [p,q]=bits[t]
      if(comp[p]===comp[q])continue
      const L=comp[p]|comp[q],c=comp.slice()
      for(const v of bits[L])c[v]=L
      used[j]=t;walk(j+1,A^t,U|(t&A),c)
   }
 }
 walk(0,0,0,bits[full].map(x=>1<<x))
 for(const a of fix)submit(E,'old'+a,vars[a])
 for(let i=0;i<E.length;i++)for(const a of bits[E[i]])if(free||a===f0)submit(E,i+':'+a,grp[i][a])
}
const opt=bits.map((_,i)=>i).filter(i=>wt[i]>=2).sort((a,b)=>wt[a]-wt[b]||a-b)
function gen(N,E,x,at,m){
 if(N===1){
    for(const a of [-1,...bits[full]]){
       const t=full^x^(a<0?0:1<<a)
       if(wt[t]<2||wt[t]>m||opt.indexOf(t)<=at)continue
       test(E.concat(t))
    }
    return
 }
 for(let i=at+1;i<opt.length;i++){
   const t=opt[i];if(N*wt[t]>m)break
   gen(N-1,E.concat(t),x^t,i,m-wt[t])
 }
}
function solve(flags){
 const basis=new Map()
 for(let {x,h} of bs.values()){
   x&=flags
   while(x){
      const k=x.toString(2).length-1
      if(!k)return proof.filter((_,i)=>h&bit(i))
      if(!basis.has(k)){basis.set(k,{x,h});break}
      const b=basis.get(k);x^=b.x;h^=b.h
   }
 }
}
function options(A){
 const T=A.filter(t=>t.length===2),Adj=Array.from({length:15},()=>[])
 A.forEach((S,i)=>{for(const a of S){Adj[+a].push(8+i);Adj[i+8].push(+a)}})
 const opt=new Map()
 for(let j=0;j<n;j++){
   const start=8+A.indexOf(T[j])
   function go(x,V){
     if(x>start&&T.includes(A[x-8])){
       const t=pair(j,T.indexOf(A[x-8]))
       if(!opt.has(t))opt.set(t,[])
       opt.get(t).push({V,dist:V.toString(2).split('1').length/2-1})
     }
     for(const p of Adj[x])if(!(V>>p&1))go(p,V|1<<p)
   }
   go(start,1<<start)
 }
 function okset(T,k=0,V=0,t=0){
   if(k===T.length)return 1<<t
   let m=0
   for(const {V:Z,dist:r} of opt.get(T[k])??[])if(!(Z&V))m|=okset(T,k+1,V|Z,t+r)
   return m
 }
 let masks=new Map()
 for(let A=0;A<num;A++)if(wt[A]&&wt[A]%2===0){
   const M=pairings[A].map(p=>[p,okset(p)])
   for(const N of pairings[A]){
      let r=0
      for(const [P,t] of M)if(ok(A,P,N))r|=t
      masks.set(N.join(),r)
   }
 }
 return {masks,opt}
}
const masks=data.map(s=>[s,options(s.split(' ').map(x=>[...x])).masks])
for(let j=1;j<=max;j++){
 gen(j,[],0,-1,limit)
 const total=bit(desc.length)-1n
 const guaranteed=desc.reduce((r,d,i)=>!i||!wt[d.U]||wt[d.A]/2>wt[d.U]?r|bit(i):r,0n)
 const check=solve(guaranteed)
 const caches=new Map(),hit=[]
 if(check)for(const [s,M] of masks){
   let f=total
   for(let i=1;i<desc.length;i++){
      const d=desc[i]
      if(M.get(d.N.join())>>wt[d.U]&1)f^=bit(i)
   }
   if(!caches.has(f))caches.set(f,solve(f))
   if(caches.get(f))hit.push([s,caches.get(f)])
 }
 console.log({n,j,rows,calls,rk:bs.size,keys:labels.size,possible:check?.length,all:data.length,unique:caches.size,hit:hit.length})
 if(j===max){assert.deepEqual(hit,JSON.parse(fs.readFileSync(new URL('seven.json',import.meta.url))));console.log('Regenerated all four certificates')}
}
