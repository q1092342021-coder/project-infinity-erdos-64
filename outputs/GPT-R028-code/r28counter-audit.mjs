// R028. Independent verification on labelled edges between black vertices.
// Each white vertex gives one edge or a triangle of three edges of the same colour.
import assert from 'node:assert/strict'

function chain(start,n){
  return Array.from({length:n-1},(_,i)=>[start+i,start+i+1])
}
function incidence(n,white){
  const adj=Array.from({length:n},()=>[])
  for(const [w,row] of white.entries())for(const x of row)for(const y of row)
    if(x!==y)adj[x].push([y,w])
  for(const s of adj)assert.equal(new Set(s.map(([x])=>x)).size,s.length,'4-cycle')
  // 8-cycle iff two 2-edge paths between the same endpoints have
  // different internal vertices and all four labels are different.
  for(let x=0;x<n;x++){
    const pairs=Array.from({length:n},()=>[])
    for(const [m,u] of adj[x])for(const [y,v] of adj[m])if(x<y&&u!==v){
      for(const [a,b,c] of pairs[y])
        assert(a===m||new Set([b,c,u,v]).size<4,'8-cycle')
      pairs[y].push([m,u,v])
    }
  }
  return adj
}
function paths(adj,a,b,shared=-1){
  // Dynamic programme indexed by (set of black vertices, last vertex,
  // use of the unique degree-three white). Other labels cannot repeat
  // on black-simple paths because they occur on a single edge.
  const n=adj.length,tot=1<<n
  const F=Array.from({length:tot},()=>new Map()),out={}
  F[1<<a].set(a,1)
  for(let mask=1;mask<tot;mask++)for(const [end,count] of F[mask]){
    const v=end%n,used=end>=n
    if(v===b){
      const len=2*(mask.toString(2).replaceAll('0','').length-1)
      out[len]=(out[len]??0)+count
      continue
    }
    for(const [j,w] of adj[v])if(!(mask&(1<<j))&&!(used&&w===shared)){
      const M=F[mask|(1<<j)],k=j+((used||w===shared)?n:0)
      M.set(k,(M.get(k)??0)+count)
    }
  }
  return out
}
for(const [n,W,q] of [
  [3,[...chain(0,3),[0,2]],-1],
  [8,[[0,1],[1,2,7],[2,3],[3,4],[4,5],[5,6],[6,7],[0,5],[1,3],[4,6]],1],
  [13,[...chain(0,13),[0,5],[2,10],[3,12],[4,8],[6,11],[7,9]],-1],
  [13,[...chain(0,13),[0,5],[1,12],[2,7],[4,9],[6,11],[8,10]],3]
]){
  const adj=incidence(n,W)
  const h=paths(adj,0,n-1,n===8?q:-1)
  assert.equal(h[2*n-2],1)
  console.log({n,q,h})
  if(n===13){
    const p=q<0?h:paths(adj,0,q)
    for(const t of [2,4,12])assert(!p[t])
    if(q===3)assert(adj[12].every(([x])=>x!==0&&x!==3))
    console.log({p})
  }
}
for(const digits of ['351402','2405361','26137504','240537186','2405917386','24053681a79']){
  const t=digits.length,n=2*t
  const W=[...chain(0,t),...chain(t,t),...[...digits].map((x,i)=>[i,t+parseInt(x,16)])]
  const adj=incidence(n,W)
  const dist=adj.map((s,i)=>adj.map((_,j)=>i===j?0:s.some(([x])=>x===j)?2:Infinity))
  for(let k=0;k<n;k++)for(let i=0;i<n;i++)for(let j=0;j<n;j++)
    dist[i][j]=Math.min(dist[i][j],dist[i][k]+dist[k][j])
  const Z=[0,t],X=[t-1,2*t-1]
  const d=Math.min(...Z.flatMap(x=>X.map(y=>dist[x][y])))
  const u=dist[Z[0]][Z[1]],v=dist[X[0]][X[1]]
  assert(d>=(t>=9?8:4)&&u>=6&&v>=4)
  // The complement of any spanning linkage is a perfect matching.
  // For each matching, the residual degrees are correct automatically.
  // Check that its two paths cross and that no separate cycle remains.
  let tested=0,accepted=0
  const mate=Array(n).fill(-1)
  function enumerate(){
    const i=mate.indexOf(-1)
    if(i!==-1){
      for(const [j] of adj[i])if(mate[j]===-1){
        mate[i]=j;mate[j]=i
        enumerate()
        mate[i]=mate[j]=-1
      }
      return
    }
    tested++
    const used=new Set()
    for(const first of Z){
      if(used.has(first))return
      let v=first
      while(true){
        used.add(v)
        const next=adj[v].filter(([j])=>j!==mate[v]&&!used.has(j))
        if(!next.length)break
        assert.equal(next.length,1)
        v=next[0][0]
      }
      if(!X.includes(v))return
    }
    if(used.size===n)accepted++
  }
  enumerate()
  assert.equal(accepted,1)
  console.log({t,d,u,v,tested,accepted})
}
