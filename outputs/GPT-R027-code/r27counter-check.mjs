// Project Infinity R027. Node 22+, no dependencies.
// Build the original bipartite graph, then enumerate simple paths and
// all cycles covering the black side, without using the cut argument.
import assert from 'node:assert/strict'

function build(m,odd) {
 const N=[]
 let nw=0
 function block(word) {
   const rows=word.split(' ').map(row=>[...row].map(z=>parseInt(z,16)+nw-1))
   const start=N.length
   N.push(...rows)
   nw=1+Math.max(...rows.flat())
   return [start,start+rows.length-1]
 }
 const [a,b]=block(odd?'13 12 23':'16 12 236 347 245 57')
 const U=nw+1,V=nw+6
 const [c,d]=block('17 12 23c 34f 45 56f 67c 78d 289 9ae abd be')
 function connect(a,b){N[a].push(nw);N[b].push(nw++)}
 function rail(n){return Array.from({length:n},()=>N.push([])-1)}
 const A=rail(4+m),B=rail(4+m)
 for(const [x,y,L] of [[c,a,A],[d,b,B]]) {
   let t=x
   for(const v of L){connect(t,v);t=v}
   connect(t,y)
 }
 for(let i=0;i<m+4;i++)connect(A[i],B[i===0?3:i===3?0:i])
 return {N,U,V,nw,c,A,B}
}

function audit(m,odd){
 const {N,U,V,nw,c,A,B}=build(m,odd),k=N.length,r=2*k
 assert.equal(k,(odd?23:26)+2*m)
 const W=Array.from({length:nw},()=>[])
 for(let i=0;i<k;i++){
    assert.equal(N[i].length,[1,c+1,c+4].includes(i)?2:3)
    assert.equal(new Set(N[i]).size,N[i].length)
    for(const j of N[i])W[j].push(i)
    for(let j=0;j<i;j++)assert(N[i].filter(t=>N[j].includes(t)).length<2)
 }
 assert(!N[1].includes(U)&&!N[1].includes(V))
 assert.equal(nw-k,m+(odd?9:10))
 for(let j=0;j<nw;j++)assert.equal(W[j].length,j===U||j===V||(!odd&&j===1)?3:2)
 // The rows are in left block, right block, A rail and B rail order.
 const ring=[...Array.from({length:c},(_,i)=>c-1-i),...A.toReversed(),...Array.from({length:12},(_,t)=>t+c),...B]
 function whiteOfCycle(black){
   assert.equal(new Set(black).size,black.length)
   const white=black.map((x,t)=>N[x].find(j=>N[black[(t+1)%black.length]].includes(j)))
   assert(!white.includes(undefined))
   assert.equal(new Set(white).size,black.length)
   return white
 }
 const marked=whiteOfCycle(ring)
 assert.equal(marked.length,k)
 assert(marked.includes(U)&&marked.includes(V))
 for(let j=0;j<nw;j++)if(!marked.includes(j))assert.equal(W[j].length,2)
 whiteOfCycle([c+7,c+8,c+9,c+10])
 const G=N.map(L=>L.map(x=>k+x)).concat(W)
 const used=G.map(()=>false)
 function count(u,v,L){
    const n=[]
    function visit(w,l){
      if(w===v){n[l]=(n[l]??0)+1;return}
      used[w]=true
      for(const i of G[w])if(!used[i])visit(i,l+1)
      used[w]=false
    }
    visit(u,L)
    return n
 }
 // Black 1 has degree two. Leave it along edge to white 0.
 const y=1
 assert(N[y].includes(0))
 const h=count(k,y,1)[r]??0
 assert.equal(h,1)
 const P=count(y,k+U,0),Q=count(y,k+V,0),R=count(k+U,k+V,0)
 for(const z of [P,Q])for(const t of [5,13,r-3])assert(!z[t])
 for(const t of [2,6,14,r-2])assert(!R[t])
 for(const z of [P,Q])for(const t of Object.keys(z).map(Number))assert(15<=t&&t<=r-5)
 for(const t of Object.keys(R).map(Number))assert([4,8,10].includes(t)||(16<=t&&t<=r-10))
 function span(a){const keys=Object.keys(a).map(Number);return [keys[0],keys.at(-1)]}
 console.log(JSON.stringify({m,odd,k,r,extra:nw-k,h,yU:span(P),yV:span(Q),UV:span(R)}))
}

audit(2,false)
for(let m=3;m<=5;m++)for(const odd of [true,false])audit(m,odd)
