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
  [12,[...chain(0,12),[1,9],[2,11],[3,7],[5,10],[6,8]],11],
  [15,[...chain(0,15),[0,4],[2,14],[3,10],[5,13],[6,8],[7,12],[9,11]],14],
  [15,[...chain(0,15),[0,5],[1,14],[2,11],[4,6],[7,9],[8,13],[10,12]],3]
]){
  const adj=incidence(n,W)
  const h=paths(adj,0,n-1)
  assert.equal(h[2*n-2],1)
  const p=paths(adj,0,q)
  for(const t of [2,4,10,12])assert(!p[t])
  if(q===3){
    assert(!paths(adj,14,0)[2])
    const z=paths(adj,14,3)
    assert(!z[2]&&!z[4])
  }
  console.log({n,q,h,p})
}
for(const digits of ['351402','1304625','15073624','240537186','2405917386','24053681a79']){
  const t=digits.length,n=2*t
  const W=[...chain(0,t),...chain(t,t),...[...digits].map((x,i)=>[i,t+parseInt(x,16)])]
  const adj=incidence(n,W)
  const dist=adj.map((s,i)=>adj.map((_,j)=>i===j?0:s.some(([x])=>x===j)?2:Infinity))
  for(let k=0;k<n;k++)for(let i=0;i<n;i++)for(let j=0;j<n;j++)
    dist[i][j]=Math.min(dist[i][j],dist[i][k]+dist[k][j])
  const Z=[0,t],X=[t-1,2*t-1]
  const d=Math.min(...Z.flatMap(x=>X.map(y=>dist[x][y])))
  const u=dist[Z[0]][Z[1]],v=dist[X[0]][X[1]]
  const a=Math.min(...X.map(x=>dist[0][x])); assert(d>=4&&u>=4&&v>=4&&(t===6||a>=8))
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
  console.log({t,d,a,u,v,tested,accepted})
}

