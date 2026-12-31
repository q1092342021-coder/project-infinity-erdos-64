// A is the 16-step path, B the 128-step path. M has four shared edges.
// In code vertices 0,9 are u,v. The auxiliary edge between them has weight 0.
import assert from 'node:assert/strict'
const r=128, target=r-4
const pairs=[1,3,5,7], linear=Array.from({length:10},(_,i)=>i)
const bit=i=>1<<i
const chosen=(mask,i)=>(mask&bit(i))!==0
const forbidden=x=>x===2||(x>=4&&(x&(x-1))===0)
function* orders(left=pairs,seq=[0]){
 if(!left.length){yield [...seq,9];return}
 for(const p of left)for(const d of [0,1])
   yield*orders(left.filter(q=>p!==q),[...seq,p+d,p+1-d])
}
function* short(left=12,seq=[]){
 if(seq.length===4){yield [...seq,left];return}
 for(let a=1;a<=left-4+seq.length;a++)yield* short(left-a,[...seq,a])
}
function ends(seq){return [0,2,4,6,8].map(i=>seq.slice(i,i+2))}
const A=ends(linear)
const M=[[1,2],[3,4],[5,6],[7,8]]
function circuits(edges){
 const adj=linear.map(()=>[]),out=new Set()
 for(const [i,[u,v]] of edges.entries()){adj[u].push([v,i]);adj[v].push([u,i])}
 function dfs(start,u,seen,E){
   for(const [v,j] of adj[u]){
     if(chosen(E,j))continue
     const e=E|bit(j)
     if(v===start)out.add(e)
     else if(v>start&&!chosen(seen,v))dfs(start,v,seen|bit(v),e)
   }
 }
 for(let i=0;i<10;i++)dfs(i,i,bit(i),0)
 assert(out.has(15|(31<<4)|bit(14)))
 assert(out.has(15|(31<<9)|bit(14)))
 return [...out].filter(x=>x!==(15|(31<<4)|bit(14))&&x!==(15|(31<<9)|bit(14)))
}
// A segment exclusive to P has doubled PQ edges at h and z only at its ends.
// At an internal vertex, 11 impossible, 00 denotes degree 4. Those vertices
// have to be at least three steps apart.
const memo=new Map()
function legalP(length,first,last){
 const key=4*length+2*first+last
 if(memo.has(key))return memo.get(key)
 let states=new Set([first*4+3])
 for(let i=1;i<length;i++){
   const next=new Set()
   for(const x of states)for(const y of [0,1]){
     const prev=x>>2,gap=x&3
     if(prev&&y)continue
     const high=!prev&&!y
     if(high&&gap<3)continue
     next.add(y*4+(high?1:Math.min(3,gap+1)))
   }
   states=next
 }
 const ok=[...states].some(x=>(x>>2)===last)
 memo.set(key,ok);return ok
}
function legal(R,e,z,L){
 const [x,y]=e
 if(R)return L%2===Number(x!==z&&y!==z)
 return legalP(L,Number(x===0||x===z),Number(y===9||y===z))
}

// Independent circuit verification using the 6 non-tree edges.
// A and M form the spanning path 0,1,...,9. Every even subgraph
// is uniquely determined by the chosen B edges and the temporary link.
function checkList(edges){
 const out=[]
 for(let y=1;y<64;y++){
   let end=0,mask=y<<9
   for(let i=9;i<15;i++)if(chosen(mask,i))end^=bit(edges[i][0])|bit(edges[i][1])
   let side=0
   for(let x=0;x<9;x++){
     side^=(end>>x)&1
     if(side)mask|=bit(x%2?(x-1)/2:4+x/2)
   }
   const support=edges.flatMap(([a,b],i)=>chosen(mask,i)?[a,b]:[])
   const points=new Set(support)
   assert.equal(points.size*2,support.length)
   const reach=new Set([support[0]])
   for(const v of reach)for(let i=0;i<support.length;i+=2){
      if(support[i]===v)reach.add(support[i+1])
      if(support[i+1]===v)reach.add(support[i])
   }
   if(points.size===reach.size)out.push(mask)
 }
 return out
}
function checkAll(list,seq,s,t,colors,isR,z){
 const lengths=[1,1,1,1,...s,...t,0]
 assert(Math.max(...t)>64)
 assert.equal(t.reduce((a,b)=>a+b),124)
 assert.equal(s.reduce((a,b)=>a+b),12)
 assert.equal(colors[z],0)
 for(const [i,edge] of ends(seq).entries()){
   assert(t[i]>0&&legal(!isR,edge,z,t[i]))
   assert.equal(t[i]%2,colors[edge[0]]^colors[edge[1]])
 }
 const good=[]
 for(const mask of list){
   let len=0
   for(let x=mask;x;x&=x-1)len+=lengths[31-Math.clz32(x&-x)]
   assert(len>=4 && len%2===0)
   if((len&(len-1))===0)good.push(mask)
 }
 assert.equal(good.length,2)
 assert(good.includes(15|(31<<4)|bit(14))&&good.includes(15|(31<<9)|bit(14)))
}

const patterns=[]
for(const s of short()){
 let pos=0;const colors=[0]
 for(const [i,x] of s.entries()){
   pos+=x;colors.push(pos%2)
   if(i<4)colors.push(++pos%2)
 }
 assert.equal(pos,16)
 for(const z of linear.slice(1,-1)){
   if(colors[z])continue
   for(const isR of [true,false]){
     if(A.every((e,i)=>legal(isR,e,z,s[i])))patterns.push({s,z,isR,colors})
   }
 }
}
const pop=Array.from({length:32},(_,i)=>i.toString(2).replaceAll('0','').length)
let trials=0
function solve(cycles,s,sets){
 const ban=Array.from({length:5},()=>new Uint8Array(131))
 const bin=Array.from({length:5},()=>Array.from({length:5},()=>new Uint8Array(131)))
 for(const mask of cycles){
   let fixed=pop[mask&15]
   for(let i=0;i<5;i++)if(chosen(mask,i+4))fixed+=s[i]
   let m=(mask>>9)&31
   const inverse=pop[m]>=3
   if(inverse){m=31^m;fixed+=target}
   if(!m){if(forbidden(fixed))return;continue}
   const a=31-Math.clz32(m&-m)
   const b=31-Math.clz32(m&(m-1))
   for(const p of [2,4,8,16,32,64,128]){
     const d=inverse?fixed-p:p-fixed
     if(d<1||d>target)continue
     if(b===-1)ban[a][d]=1
     else bin[a][b][d]=bin[b][a][d]=1
   }
 }
 const val=sets.map((S,i)=>S.filter(x=>!ban[i][x]))
 if(val.some(S=>!S.length))return
 const order=[0,1,2,3,4].sort((i,j)=>val[i].length-val[j].length)
 const take=Array(5).fill(0)
 function search(t,sum){
   trials++
   const i=order[t]
   test:for(const x of val[i]){
      if(x>sum)break
      if(t===4&&(x!==sum||x<=64))continue
      if(t<4&&sum-x<=64)continue
      for(let h=0;h<t;h++){
        const j=order[h]
        if(bin[i][j][x+take[j]])continue test
      }
      take[i]=x
      if(t===4||search(t+1,sum-x))return true
   }
   return false
 }
 if(search(0,target))return take
}
// Independent expansion for the first survivor of each type.
// Add one edge at a time. All paths between its two endpoints already
// present close simple cycles for the first time on this edge.
function expand(seq,s,t){
 const adj=Array.from({length:140},()=>[])
 let fresh=10
 function edge(u,v){
   assert(u!==v&&!adj[u].includes(v))
   adj[u].push(v);adj[v].push(u)
 }
 function make(R,weights){
    const path=[0]
    for(let i=0;i<5;i++){
      for(let j=1;j<weights[i];j++)path.push(fresh++)
      path.push(R[2*i+1]);if(i<4)path.push(R[2*i+2])
    }
    assert.equal(new Set(path).size,path.length)
    return path
 }
 const U=make(linear,s),V=make(seq,t)
 assert.equal(U.length,17);assert.equal(V.length,r+1)
 assert.equal(fresh,136)
 const inPath=adj.map(()=>false)
 function walk(u,v,d,cb){
   if(u===v){cb(d);return}
   inPath[u]=true
   for(const x of adj[u])if(!inPath[x])walk(x,v,d+1,cb)
   inPath[u]=false
 }
 const sizes=[]
 for(const R of [U,V])for(let i=1;i<R.length;i++){
    const x=R[i-1],y=R[i]
    if(i>0&&M.some(([a,b])=>(a===x&&b===y)||(a===y&&b===x)))continue
    walk(x,y,1,d=>{assert(d%2===0&&!forbidden(d));sizes.push(d)})
    edge(x,y)
 }
 for(const [x,y] of M){
    walk(x,y,1,d=>{assert(d%2===0&&!forbidden(d));sizes.push(d)})
    edge(x,y)
 }
 const lengths=[]
 walk(0,9,0,d=>{if(forbidden(d))lengths.push(d)})
 assert.deepEqual(lengths.sort((a,b)=>a-b),[16,128])
 return {lengths,cycles:sizes.sort((a,b)=>a-b)}
}
const Ls=Array.from({length:target},(_,i)=>i+1)
const status=[true,false].map(isR=>({shortIsR:isR,patterns:patterns.filter(p=>p.isR===isR).length,total:0,color:0,lengths:0,orders:0}))
let ordersSeen=0
for(const seq of orders()){
 ordersSeen++
 const B=ends(seq),cycles=circuits([...M,...A,...B,[0,9]])
 const all=checkList([...M,...A,...B,[0,9]])
 assert.equal(all.length,cycles.length+2)
 for(const mask of cycles)assert(all.includes(mask))
 const hits=new Set()
 for(const {s,z,isR,colors} of patterns){
   const rec=status[isR?0:1]
   rec.total++
   const sets=B.map(e=>Ls.filter(L=>(colors[e[0]]^colors[e[1]])===L%2&&legal(!isR,e,z,L)))
   if(sets.some(S=>S.length===0))continue
   rec.color++
   const t=solve(cycles,s,sets)
   if(t){
     checkAll(all,seq,s,t,colors,isR,z)
     if(!hits.has(rec))(rec.examples??=[]).push({s,z,seq,t})
     hits.add(rec);rec.lengths++
     if(!rec.witness)rec.witness={s,z,seq,t,...expand(seq,s,t)}
   }
 }
 for(const rec of hits)rec.orders++
}
assert.equal(ordersSeen,384)
assert.deepEqual(status.map(s=>[s.patterns,s.color,s.lengths,s.orders]),[[280,107520,107520,384],[224,10752,10752,384]])
console.log(JSON.stringify({ordersSeen,status,trials}))
