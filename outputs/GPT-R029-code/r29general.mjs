// R029. White vertices 0..7 form the four boundary pairs. The root is
// white 8. A sentinel c=8 means that the degree-two vertex is outside.
// A row represents the three white neighbours of a black vertex.
import assert from 'node:assert/strict'
const seq=n=>Array.from({length:n},(_,i)=>i)
const S=seq(8),I=seq(4)
function perm(A) {return A.length?A.flatMap(x=>perm(A.filter(y=>y!==x)).map(P=>[x,...P])):[[]]}
const group=perm(I).flatMap(p=>seq(16).map(flip=>S.map(x=>2*p[x>>1]+((x&1)^(flip>>(x>>1)&1)))))
const sets=[[]]
for(let i=0;i<8;i++)for(let j=i+1;j<8;j++)if(i>>1!==j>>1){
 const edge=[i,j]
 for(const A of sets.slice()){
   if(A.every(T=>T.some(y=>edge.includes(y))?T.every(y=>edge.some(x=>x>>1===y>>1)):T.some(y=>!edge.some(x=>x>>1===y>>1))))sets.push(A.concat([edge]))
 }
}
const candidates=[]
for(const t of [[],[0,2,4]]){
 for(const A of sets){
   if(t.length&&A.some(e=>e.some(x=>t.includes(x))||e.every(x=>x<6)))continue
   for(const c of [...S,8]){
     const a=A.concat(t.length?[t]:[]),d=S.map(x=>2-Number(x===c)-a.filter(e=>e.includes(x)).length)
     if(d.some(n=>n<0)||d.reduce((r,k)=>r+k,0)+I.filter(i=>d[2*i]+d[2*i+1]).length+A.length>15)continue
     const key=p=>(c===8?8:p[c])+':'+a.map(e=>e.map(x=>p[x]).sort().join('')).sort().join(',')
     const code=key(S)
     if(group.some(p=>key(p)<code&&(!t.length||t.every(x=>t.includes(p[x])))))continue
     candidates.push({a,d,c})
   }
 }
}
// Overlap matrix of at most two pairs on each side of a group.
function* pattern(s,t){
 const seen=new Set()
 for(const mask of seq(1<<(s*t))){
   const row=seq(s).map(i=>seq(t).filter(j=>mask>>(i*t+j)&1))
   const key=perm(seq(s)).flatMap(P=>perm(seq(t)).map(Q=>P.flatMap(i=>Q.map(j=>+row[i].includes(j))).join(''))).sort()[0]
   if(seen.has(key)||mask===15)continue
   seen.add(key)
   const a=seq(s).map(()=>[]), b=seq(t).map(()=>[])
   let n=0
   for(let i=0;i<s;i++)for(const j of row[i]){a[i].push(n);b[j].push(n++)}
   for(const e of a.concat(b))while(e.length<2)e.push(n++)
   yield {a,b,n}
 }
}
function* layouts(A,d,i,n){
 if(n>24)return
 if(i===4){yield A;return}
 for(let P of pattern(d[2*i],d[2*i+1])){
   let B=A.slice()
   for(let [j,Q] of [P.a,P.b].entries())for(const e of Q)B.push([2*i+j,...e.map(v=>v+n)])
   yield* layouts(B,d,i+1,n+P.n)
 }
}
// A step in the projection uses the label of one black vertex. Labels
// and white vertices must each be distinct along a simple path.
function prohibited(A,N,depth){
 const edges=seq(N).map(()=>[])
 for(const [i,T] of A.entries())for(const x of T)for(const y of T)if(x!==y)edges[x].push([y,1<<i])
 const bad=seq(N).map(()=>0)
 for(let x=9;x<N;x++){
   function dfs(v,k,black,white){
     if(k===1||k===3||k===7)bad[x]|=1<<v
     if(k===depth)return
     for(const [w,i] of edges[v])if(!(white>>w&1)&&!(black&i))dfs(w,k+1,black|i,white|1<<w)
   }
   dfs(x,0,0,1<<x)
 }
 return bad
}
const stats={}
function analyze(A,c,depth=7){
  const key=(c<8?'s':'o')+'-'+(24-A.length)
  const rec=stats[key]??=[0,0,0]
  rec[0]++
  const bad=prohibited(A,24,depth)
  const cap=seq(24).map(x=>3-A.filter(T=>T.includes(x)).length)
  const triples=[]
  for(let x=9;x<24;x++)for(let y=x+1;y<24;y++)if(!(bad[x]>>y&1))for(let z=y+1;z<24;z++)if(!((bad[x]|bad[y])>>z&1))triples.push([x,y,z])
  const unused=seq(15).map(i=>i+9).filter(x=>cap[x]===3)
  assert(unused.length<=2)
  assert(triples.every(T=>T.some(v=>unused.includes(v))))
  assert(3*unused.length<24-A.length)
  if(triples.length<24-A.length)return
  rec[1]++
  const needed=seq(15).map(i=>9+i).reduce((sum,x)=>sum+Math.max(0,cap[x]-triples.filter(T=>T.includes(x)).length),0)
  if(process.argv.includes('--show'))console.log({key,c,shape:A.map(T=>T.join('.')).join(' '),triples,needed})
  if(needed>+(c===8))return
  rec[2]++
}
for(const {a,d,c} of candidates){
 let n=9
 const A=I.map(i=>[8,i*2,i*2+1]).concat(a.map(T=>T.length===2?T.concat(n++):T))
 for(const T of layouts(A,d,0,n))analyze(T,c)
}
console.log(sets.length,candidates.length,stats)
assert.equal(candidates.length,33)
assert.deepEqual(stats,{'s-8':[5,0,0],'s-9':[53,1,0],'s-10':[6,1,0],'o-8':[3,0,0],'o-9':[1,0,0]})
