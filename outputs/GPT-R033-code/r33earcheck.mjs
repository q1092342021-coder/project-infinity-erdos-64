// R033 independent verifier. No input files. Node.js v24.
import assert from 'node:assert/strict'
const N=32
const cycle=()=>Array.from({length:N},(_,x)=>[(x+1)%N,(x+N-1)%N])
const join=(g,x,y)=>{g[x].push(y);g[y].push(x)}
const del=(g,x,y)=>{g[x].pop();g[y].pop()}
const canon=edges=>{
  // A representative starts at a chord of smallest span and reads
  // along its shorter arc. No bipartition colour is privileged.
  const d=Math.min(...edges.map(([x,y])=>Math.min(Math.abs(y-x),N-Math.abs(y-x))))
  let best
  for(const edge of edges)for(let [a,b] of [edge,[edge[1],edge[0]]]) {
    let e=(a+d)%N===b?1:(a+N-d)%N===b?-1:0
    if(!e)continue
    const id=edges.map(([x,y])=>{
       x=(N+(x-a)*e)%N;y=(N+(y-a)*e)%N
       return 32*Math.min(x,y)+Math.max(x,y)
    }).sort((a,b)=>a-b).join('.')
    if(best===undefined||id<best)best=id
  }
  return best
}
function allRings(nChord=6) {
  const graph=cycle(),edges=[],codes=new Map(),counts=[0,0]
  // One repeated endpoint, if present, is taken to 0. Otherwise any
  // chord endpoint may be 0. Reflect so at least one chord from 0
  // runs forward at most 15 steps. Place the remaining even endpoints
  // in increasing order. Only 0 may be used twice.
  function forbidden(x) {
    let banned=0
    function paths(u,len,used) {
      if(len===1||len===3||len===7||len===15||len===31)banned|=1<<u
      if(len===31)return
      for(const v of graph[u])if(!(used>>>v&1))paths(v,len+1,used|(1<<v))
    }
    paths(x,0,1<<x)
    return banned
  }
  function choose(at,repeat) {
    if(edges.length===nChord) {
      counts[repeat]++
      codes.set(canon(edges),edges.slice())
      return
    }
    let min=edges.length<=repeat?0:at
    let max=min===0?0:N-2*(nChord-edges.length)
    for(let x=min;x<=max;x+=2) {
      const bad=forbidden(x)
      for(let y=1;y<(edges.length?32:16);y+=2) {
        if(graph[y].length!==2||bad>>>y&1)continue
        join(graph,x,y);edges.push([x,y])
        choose(x+2,repeat)
        edges.pop();del(graph,x,y)
      }
    }
  }
  choose(0,0);choose(0,1)
  console.log({nChord,counts,orbits:codes.size})
  return codes
}

// For every pair (u,v), all edge sets with boundary {u,v} are a fixed
// tree path XOR arbitrary fundamental cycles. They include every simple
// path. When following the component from u, ignore disjoint cycles and
// reject branch vertices. A surviving walk always is a simple path.
function paths(g) {
  const n=g.length
  const parent=Array(n).fill(-1),level=Array(n).fill(0),order=[0]
  parent[0]=0
  for(const x of order)for(const y of g[x])if(parent[y]<0) {
    parent[y]=x;level[y]=level[x]+1;order.push(y)
  }
  assert.equal(n,order.length)
  const bit=g.map(a=>{const r=new Int32Array(n);a.forEach((y,i)=>r[y]=1<<i);return r})
  const next=g.map(a=>{const r=new Int32Array(16).fill(-1);a.forEach((y,i)=>r[1<<i]=y);return r})
  const tree=(i,j,extra=false)=>{
    const mark=new Uint8Array(n)
    function flip(a,b){mark[a]^=bit[a][b];mark[b]^=bit[b][a]}
    if(extra)flip(i,j)
    while(i!==j) {
      if(level[i]<level[j]){let k=i;i=j;j=k}
      flip(i,parent[i]);i=parent[i]
    }
    return mark
  }
  const cycles=[]
  for(let x=0;x<n;x++)for(let y of g[x])if(x<y&&parent[y]!==x&&parent[x]!==y)cycles.push(tree(x,y,true))
  assert.ok(cycles.length<=14)
  const choices=1<<cycles.length
  const local=Array.from({length:n},(_,x)=>{
    const a=new Uint8Array(choices)
    for(let h=1;h<choices;h++)a[h]=a[h&(h-1)]^cycles[31-Math.clz32(h&-h)][x]
    return a
  })
  return (u,v)=>{
    let lengths=0
    const route=tree(u,v)
    outer:for(let q=0;q<choices;q++) {
      let x=u,p=0,d=0
      while(x!==v) {
        const y=next[x][local[x][q]^route[x]^p]
        if(y===-1||d===31)continue outer
        p=bit[y][x];x=y;d++
      }
      lengths|=1<<d
    }
    return lengths
  }
}
const masks=Array.from({length:9},(_,d)=>[4,8,16,32].reduce((a,k)=>k>d?a|1<<(k-d):a,0))
function candidates(g,col) {
  const path=paths(g),ans=[]
  const has4=g.some(v=>v.length===4)
  function open(u){return g[u].length===2||u<32&&!has4}
  for(let x=0;x<g.length;x++)for(let y=0;y<x;y++){
    if(!open(x)||!open(y)||g[x].length!==2&&g[y].length!==2)continue
    const first=x<32||g[x].includes(y)?2:1
    const end=g[x].length===2&&g[y].length===2?8:4
    const lens=path(x,y)
    for(let d=first;d<=end;d++)if((d&1)===(col[x]^col[y])&&!(lens&masks[d]))ans.push({x,y,d})
  }
  ans.sort((a,b)=>a.d-b.d)
  return ans
}

const growth=[0,1,3,7,13]
function heightScore(g,L) {
  // Choose heights for all free roots. Degree 3 ring vertices (still
  // potentially m) have height 0. Treat every possible extra path as a
  // constraint h_x+h_y <= d-1. Maximise the separate-tree volume.
  const n=g.length, cap=g.map(a=>a.length===2?4:0)
  const lim=Array.from({length:n},()=>new Uint8Array(n).fill(8))
  const vertices=g.flatMap((a,i)=>a.length===2?[i]:[])
  for(const {x,y,d} of L) {
    cap[x]=Math.min(cap[x],d-1);cap[y]=Math.min(cap[y],d-1)
    lim[x][y]=lim[y][x]=Math.min(d-1,lim[x][y])
  }
  const neighbours=cap.map((_,x)=>vertices.filter(y=>cap[x]+cap[y]>lim[x][y]))
  let best=-1
  function visit(H) {
    let ceiling=0,p=-1,deg=0
    for(const x of vertices) {
      ceiling+=growth[H[x]]
      let r=0
      for(const y of neighbours[x])if(H[x]+H[y]>lim[x][y])r++
      if(r>deg){deg=r;p=x}
    }
    if(ceiling<=best)return
    if(p<0){best=ceiling;return}
    for(let a=H[p];a>=0;a--) {
      const f=H.slice()
      f[p]=a
      for(const y of neighbours[p])f[y]=Math.min(f[y],lim[p][y]-a)
      visit(f)
    }
  }
  visit(cap)
  return best
}
function solve(edges,stats) {
  const ring=cycle()
  for(const [i,j] of edges)join(ring,i,j)
  function expand(g,color,excluded,depth) {
    stats.nodes++
    const n=g.length
    stats.orders[n]=(stats.orders[n]??0)+1
    assert.ok(n<100)
    const list=candidates(g,color).filter(({x,y,d})=>!excluded.has((x*100+y)*10+d))
    function prove(k) {
      const val=heightScore(g,list.slice(k))
      if(!depth&&!k) {
        stats.initial[val]=(stats.initial[val]??0)+1
        if(n+val-13<=144)stats.left++
      }
      return n+val-13>144
    }
    if(prove(0))return
    // Find the shortest prefix whose collective absence yields an
    // order contradiction. Therefore the first actual path lies there.
    let lo=0,hi=list.length
    assert.ok(prove(hi),'root volumes insufficient even with no remaining path')
    while(hi>lo+1) {
      const k=(lo+hi)>>1
      if(prove(k))hi=k;else lo=k
    }
    for(let i=0;i<hi;i++) {
      const {x,y,d}=list[i]
      const G=g.map(row=>row.slice()),c=color.slice()
      let p=y
      for(let j=1;j<d;j++) {
        const v=G.length
        c.push(1-c[p]);G.push([]);join(G,p,v);p=v
      }
      assert.notEqual(c[p],c[x])
      join(G,p,x)
      expand(G,c,new Set(excluded),depth+1)
      excluded.add((x*100+y)*10+d)
    }
  }
  expand(ring,ring.map((_,i)=>i%2),new Set(),0)
}
const qty=Number(process.argv[2]??6)
const cases=allRings(qty)
const stats={nodes:0,left:0,orders:{},initial:{}}
for(const row of cases.values())solve(row,stats)
console.log(JSON.stringify({nodes:stats.nodes,left:stats.left,orders:stats.orders}))
if(process.argv.includes('--hist'))console.log(JSON.stringify(stats.initial))
if(qty===6){
  assert.equal(cases.size,1156)
  assert.equal(stats.left,45)
  assert.equal(stats.nodes,1649)
}
if(qty===5){
  assert.equal(cases.size,5130)
  assert.equal(stats.left,961)
  assert.equal(stats.nodes,15866)
}
