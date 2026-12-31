// Run node outputs/GPT-R013-search.mjs 24 3
// Second argument: bit 1 enables order pruning, bit 2 sibling pruning.
// Output counts labelled search leaves, NOT non-isomorphic graphs.
import assert from 'node:assert/strict'
const limit=Number(process.argv[2]??18), policy=Number(process.argv[3]??3)
assert(Number.isInteger(limit)&&limit>=4&&limit<=29)
assert(Number.isInteger(policy)&&policy>=0&&policy<=3)
let N, prev=[],cur=[],ncall,nleaf,adjacent,nonadjacent,doubles, path=0
const g=new Int32Array(30), D=new Int32Array(30), ord=new Int32Array(30)
const list=m=>Array.from({length:30},(_,i)=>i).filter(i=>m>>i&1)
const picture=()=>Array.from(g.slice(0,N),list)
function add(a,b){g[a]|=1<<b; g[b]|=1<<a; D[a]++; D[b]++}
function del(a,b){g[a]^=1<<b; g[b]^=1<<a; D[a]--; D[b]--}
// Lengths are numbers of edges, bit j represents length j.
// seen excludes the terminal vertex (bit b) from all internal vertices.
function dfs(u,b,seen,j){
 if(g[u]&b)path|=1<<j
 let q=g[u]&~seen
 while(q){
   const z=q&-q; q-=z
   dfs(31-Math.clz32(z),b,seen|z,j+1)
 }
}
function paths(a,b){path=0;dfs(a,1<<b,(1<<a)|(1<<b),1);return path}
function dominated(m){
 for(const x of prev)if((m&x)===x)return true
 return false
}
// Independent check at a surviving leaf. Direct DFS, array adjacency,
// no early cutoff. Enumerate paths ending anywhere and close cycles.
function check(m,sets){
 const adj=picture(),used=Array(N).fill(false)
 let cycles=0
 const p=[0,0,0]
 for(let start=0;start<N;start++){
   assert(adj[start].length===D[start]&&D[start]>=3)
   function walk(u,k){
     used[u]=true
     if(start===1&&u===2)p[0]|=1<<k
     if(start===1&&u===3)p[1]|=1<<k
     if(start===2&&u===3)p[2]|=1<<k
     for(const v of adj[u]){
       if(v===start&&k>=2)cycles|=1<<(k+1)
       if(!used[v])walk(v,k+1)
     }
     used[u]=false
   }
   walk(start,0)
 }
 assert.equal(cycles,m)
 assert.equal(cycles&16,0)
 assert(!dominated(m))
 assert.deepEqual(p,sets)
}
// For every surviving exceptional leaf of order <=23, check the full
// classification. A 10-vertex leaf forces L={4} through 10. A 16-vertex
// leaf forces L={4,6} or {4,5,6} through 16 by the smaller order-14 graph.
function classify(m){
 assert(N===10||N===16)
 const full=(1<<(N+1))-8
 assert.equal(full&~m,N===10?16:112)
 if(N===16)assert(dominated(m|64)) // L avoiding 6 would be impossible
 const H=picture(),triangles=[]
 for(let a=0;a<N;a++){
   assert.equal(H[a].length,3)
   for(const b of H[a])for(const c of H[a])
     if(a<b&&b<c&&H[b].includes(c))triangles.push([a,b,c])
 }
 assert.equal(triangles.length,(N-1)/3)
 assert.equal(new Set(triangles.flat()).size,N-1)
 const q=H.findIndex((_,x)=>!triangles.flat().includes(x))
 const parts=[[q],...triangles]
 const index=x=>parts.findIndex(v=>v.includes(x))
 const R=parts.map((X,i)=>X.flatMap(x=>H[x].map(index)).filter(j=>j!==i))
 for(const Y of R){assert.equal(Y.length,3);assert.equal(new Set(Y).size,3)}
 // A simple cubic graph of order four is K4. In order six test K3,3.
 if(N===16)for(let i=0;i<R.length;i++)
   for(const j of R[i])assert.notEqual(R[0].includes(i),R[0].includes(j))
 let count=0
 for(let a=0;a<N;a++)for(let b=a+1;b<N;b++){
   const p=paths(a,b)
   if(!H[a].includes(b))assert(p&(N===10?8:40)) // no supergraph
   const tri=parts[index(a)]
   const opposite=index(a)===index(b)&&!H[q].includes(a)&&!H[q].includes(b)&&tri.some(x=>H[q].includes(x))
   assert.equal(!(p&(N===10?16:80)),opposite)
   if(opposite){count++;if(N===16)assert(!(p&32))}
 }
 assert.equal(count,3)
}
function leaf(m){
 nleaf++
 if(!cur.some(x=>(x&m)===x)){cur=cur.filter(x=>(x&m)!==m);cur.push(m)}
 const sets=[paths(1,2),paths(1,3),paths(2,3)]
 check(m,sets)
 for(let i=0;i<3;i++){
   const s=m|sets[i]
   if((s&16)||dominated(s))continue
   if(N<=23)classify(m)
   if(sets[i]&2)adjacent++; else nonadjacent++
   if(adjacent+nonadjacent===1||N>=24)
       console.log(JSON.stringify({type:'one',N,i,cycles:list(m),paths:sets.map(list),graph:picture()}))
   for(let j=i+1;j<3;j++){
     const t=s|sets[j]
     if((t&16)||dominated(t))continue
     if(doubles++===0)console.log(JSON.stringify({type:'two',N,i,j,cycles:list(m),paths:sets.map(list),graph:picture()}))
   }
 }
}
// The first edge of any path from u selects an old neighbour. 
// Accumulate the lengths to all possible destinations in one traversal.
const tables=Array.from({length:100},()=>new Int32Array(30))
function explore(u,seen,j,tab){
 tab[u]|=1<<j
 let q=g[u]&~seen
 while(q){
   const bit=q&-q;q-=bit
   explore(31-Math.clz32(bit),seen|bit,j+1,tab)
 }
}
function go(u,n,lo,m){
 ncall++
 if(u===n){if(n===N)leaf(m);return}
 if(D[u]>=3){ord[u]=lo;go(u+1,n,1,m);return}
 let last=-1,tab=null
 for(let v=lo;v<n;v++){
   if(u===v||(g[u]>>v&1)||((policy&1)&&v<u&&u<ord[v]))continue
   if((policy&2)&&v>u&&D[v]===1){if(g[v]===last)continue;last=g[v]}
   // A path u-a-b-v of length 3 would close a forbidden 4-cycle.
   let b=g[u],ok=true
   while(b){let a=b&-b;b-=a;if(g[31-Math.clz32(a)]&g[v]){ok=false;break}}
   if(!ok)continue
   // All new cycles come from old simple paths.
   if(!tab){
      tab=tables[3*u+D[u]]
      tab.fill(0)
      explore(u,1<<u,0,tab)
   }
   const c=m|(tab[v]<<1)
   if(dominated(c))continue
   add(u,v);go(u,n,v+1,c);del(u,v)
 }
 if(n<N){add(u,n);go(u,n+1,n+1,m);del(u,n)}
}
add(0,1);add(0,2);add(0,3)
for(N=4;N<=limit;N++){
 ncall=nleaf=adjacent=nonadjacent=doubles=0;cur=[]
 go(1,4,1,0)
 console.log(JSON.stringify({policy,N,ncall,nleaf,adjacent,nonadjacent,doubles,cur:cur.map(list)}))
 for(const m of cur){prev=prev.filter(x=>(x&m)!==m);prev.push(m)}
}
