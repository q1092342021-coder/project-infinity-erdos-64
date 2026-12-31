// Direct construction and independent checks of the local finite facts in R028.
// No dependencies. White labels in the incidence lists are local to each part.
import assert from 'node:assert/strict'

const pairsD=[[0,4],[2,14],[3,10],[5,13],[6,8],[7,12],[9,11]]
const pairsE=[[0,5],[1,14],[2,11],[4,6],[7,9],[8,13],[10,12]]
const pairsP=[[1,9],[2,11],[3,7],[5,10],[6,8]]
const widths={
  6:[3,5,1,4,0,2],
  7:[1,3,0,4,6,2,5],
  8:[1,5,0,7,3,6,2,4],
  9:[2,4,0,5,3,7,1,8,6],
  10:[2,4,0,5,9,1,7,3,8,6],
  11:[2,4,0,5,3,6,8,1,10,7,9]
}

class Graph {
 constructor(){this.N=[];this.W=[]}
 black(n){return Array.from({length:n},()=>this.N.push([])-1)}
 white(...B) {
    assert.equal(B.length,new Set(B).size)
    for(const i of B)this.N[i].push(this.W.length)
    this.W.push(B)
    return this.W.length-1
 }
 chain(B){for(let j=1;j<B.length;j++)this.white(B[j-1],B[j])}
 end(even){
    const S=this.black(even?8:3)
    const rows=even?['18','129','23','349','45a','568','67a','27']:['13','12','23']
    for(let w=1;w<=(even?10:3);w++)this.white(...S.filter((_,i)=>rows[i].includes(w.toString(16))))
    return S
 }
 head(pairs){
    const S=this.black(pairs===pairsP?12:15)
    this.chain(S)
    for(const [i,j] of pairs)this.white(S[i],S[j])
    return S
 }
 band(t){
    const p=widths[t]
    assert.deepEqual(p.toSorted((a,b)=>a-b),Array.from({length:t},(_,i)=>i))
    const A=this.black(t),B=this.black(t)
    this.chain(A);this.chain(B)
    for(let i=0;i<t;i++)this.white(A[i],B[p[i]])
    return [A,B]
 }
 adj(){
   const n=this.N.length
   return this.N.map(S=>S.map(w=>w+n)).concat(this.W)
 }
 // Count simple paths by length. Force a chosen internal vertex if provided.
 paths(x,y,must=-1){
   const adj=this.adj(),used=adj.map(()=>false),hist={}
   function walk(i,d){
     if(i===y){if(must<0||used[must])hist[d]=(hist[d]??0)+1;return}
     used[i]=true
     for(const j of adj[i])if(!used[j])walk(j,d+1)
     used[i]=false
   }
   walk(x,0)
   return hist
 }
 // A cycle starting at its smallest black vertex can be followed in either direction.
 cycles(limit=8){
   const adj=this.adj(),used=adj.map(()=>false),hist={}
   for(let start=0;start<this.N.length;start++){
     function walk(i,d,first){
       used[i]=true
       for(const j of adj[i]){
          if(j===start&&d>=3&&i>first)hist[d+1]=(hist[d+1]??0)+1
          if(j>start&&!used[j]&&d+1<limit)walk(j,d+1,d?first:j)
       }
       used[i]=false
     }
     walk(start,0,-1)
   }
   assert(!hist[4]&&!hist[8])
   return hist
 }
 // Ordinary shortest length in the bipartite graph.
 distance(X,Y){
    const adj=this.adj(),Q=X.slice(),d=adj.map(()=>Infinity)
    for(const a of X)d[a]=0
    for(const x of Q)for(const i of adj[x])if(d[i]===Infinity){d[i]=d[x]+1;Q.push(i)}
    return Math.min(...Y.map(y=>d[y]))
 }
}

for(const label of ['L3','L8','P','D','E']){
  const g=new Graph(),B=label[0]==='L'?g.end(label==='L8'):g.head(label==='D'?pairsD:label==='P'?pairsP:pairsE)
  const h=g.paths(B[0],B.at(-1)),n=B.length
  const short=g.cycles()
  assert.equal(h[2*n-2],1)
  const test=label==='E'?g.paths(B[0],B[3]):h
  if(label[0]!=='L')for(const i of [2,4,10,12])assert(!test[i])
  if(label==='E')assert(g.distance([B.at(-1)],[B[0]])>=4&&g.distance([B.at(-1)],[B[3]])>=6)
  console.log({label,short,h,test})
}
for(const t of Object.keys(widths).map(Number)){
   const g=new Graph(),[A,B]=g.band(t),Z=[A[0],B[0]],X=[A.at(-1),B.at(-1)]
   const short=g.cycles(),d=g.distance(Z,X),u=g.distance([Z[0]],[Z[1]]),v=g.distance([X[0]],[X[1]])
   const a=g.distance([Z[0]],X); assert(d>=4&&u>=4&&v>=4&&(t===6||a>=8))
   // Join the two left corners by a fresh white vertex.
   // The desired two spanning paths are in bijection with paths through that vertex.
   const j=g.white(...X)+2*t
   const count=g.paths(...Z,j)[4*t-2]
   assert.equal(count,1)
   console.log({t,short,d,a,u,v,count})
}

function example(even,sizes) {
 const g=new Graph(),L=g.end(even),y=L[even?2:1],P=g.head(pairsP),D=g.head(pairsD),E=g.head(pairsE)

 const U=g.white(P[11],D[0],E[3]),V=g.white(P[0],D.at(-1),E[0])
 let [x,z]=[P[0],E.at(-1)]
 const top=[],bottom=[]
 for(const t of sizes){
   const [A,B]=g.band(t)
   g.white(x,A[0]);g.white(z,B[0])
   x=A.at(-1);z=B.at(-1)
   top.push(...A);bottom.push(...B)
 }
 g.white(x,L[0]);g.white(z,L.at(-1))
 const ring=[...L.toReversed(),...top.toReversed(),...P,...D,...E,...bottom]
 const k=g.N.length
 assert.equal(ring.length,k);assert.equal(new Set(ring).size,k)
 const whiteCycle=ring.map((i,j)=>g.N[i].find(w=>g.N[ring[(j+1)%k]].includes(w)))
 assert(!whiteCycle.includes(undefined)&&new Set(whiteCycle).size===k)
 for(let w=0;w<g.W.length;w++)assert.equal(g.W[w].length,whiteCycle.includes(w)&&[U,V,...(even?[1]:[])].includes(w)?3:2)
 for(let i=0;i<k;i++)assert.equal(g.N[i].length,[y,P[4],D[1]].includes(i)?2:3)
 const hist=g.cycles(16)
 assert(hist[16])
 const min=g.distance([y],[k+U,k+V])
 assert(min>=15)
 if(k===64)assert.deepEqual([g.W.length-k,min,hist[16]],[29,17,30])
 console.log({k,sizes,extra:g.W.length-k,hist,min})
}
for(const size of [[7],[8],[9],[6,8],[7,9],[6,7,8]])for(const even of [false,true])example(even,size)

