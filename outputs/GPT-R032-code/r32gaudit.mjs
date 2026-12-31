import assert from 'node:assert/strict'
import fs from 'node:fs'
const read=p=>fs.readFileSync(p,'utf8').trim().split(/\r?\n/).map(JSON.parse)
const input=read(process.argv[2]||'r32arcall.jsonl')
const seq=n=>Array.from({length:n},(_,i)=>i)
const clr=i=>+(i>=8)
const key=L=>L.map(([a,b,d])=>[Math.min(a,b),Math.max(a,b),d].join('-')).sort().join(',')
const rowkey=R=>JSON.stringify([R.id,R.x,R.u,R.mask,R.type,key(R.path),key(R.shared),key(R.P),key(R.R)])
const allKeys=new Map()
assert.equal(input.length,84)
for(const [i,row] of input.entries())allKeys.set(rowkey(row),i)
assert.equal(allKeys.size,84)
let totals=[0,1].map(()=>({routes:0,unique:0,allocations:0,blocked:0}))
let hist={},list=[]
function pieces(E){
  const g=seq(17).map(()=>[])
  for(const [i,j] of E){g[i].push(j);g[j].push(i)}
  const blocks=[]
  let seen=0
  for(let x=0;x<17;x++)if(g[x].length===1&&!(seen>>x&1)){
    let y=x
    while(true){
      seen|=1<<y
      const z=g[y].find(t=>!(seen>>t&1))
      if(z===undefined)break
      y=z
    }
    blocks.push([x,y])
  }
  assert.equal(blocks.length+E.length,seq(17).filter(x=>seen>>x&1).length)
  return blocks
}
// Form an oriented necklace of the old paths. Fix the first component and direction.
function* necklaces(A){
  const [[first,next],...others]=A
  function* build(last,rest,L){
    if(!rest.length){yield L.concat([[last,first]]);return}
    for(const q of rest)for(const [v,w] of [q,[q[1],q[0]]])
      yield* build(w,rest.filter(t=>t!==q),L.concat([[last,v]]))
  }
  yield* build(next,others,[])
}
const powers=[4,8,16,32,64,128]
// Each simple cycle is enumerated by its largest edge id and the path through
// smaller ids that remains when removing that edge. Parallel edges stay distinct.
function admissible(core,L,load){
  const all=(1<<L.length)-1
  const ok=seq(all+1).map(()=>new Uint8Array(load+1).fill(1))
  const g=seq(17).map(()=>[])
  let short=0,long=0
  function add(a,b,len=1,mask=0){
    function find(x,seen,d,bits){
      if(x===b){
        if(bits===all){
          if(powers.includes(d+load)) {
            assert.equal(d+load,128)
            long++
          }
        }else if(!bits){
          if(powers.includes(d)){assert.equal(d,32);short++}
        }else for(let p of powers)if(d<p&&p<=d+load)ok[bits][p-d]=0
        return
      }
      for(let [v,l,m] of g[x])if(!(seen>>v&1))find(v,seen|1<<v,d+l,bits|m)
    }
    find(a,1<<a,len,mask)
    g[a].push([b,len,mask]);g[b].push([a,len,mask])
  }
  for(const e of core)add(...e)
  L.forEach(([u,v],i)=>add(u,v,0,1<<i))
  assert.equal(short,1);assert(long>=1)
  if(long>1)return null
  for(let s=1;s<all;s++)for(let d=0;d<=load;d++)ok[s][d]&=ok[s^all][load-d]
  return ok
}
function lengths(L,ok,load,accept){
  const d=[],sum=new Int16Array(1<<L.length)
  function grow(i,left){
    if(i===L.length){if(!left)accept(L.map(([x,y],j)=>[x,y,d[j]]));return}
    const b=1<<i,min=clr(L[i][0])===clr(L[i][1])?2:3
    outer:for(let z=min;z<=left;z+=2){
      if((i===L.length-1)&&z!==left)continue
      for(let s=0;s<b;s++){
         sum[s|b]=sum[s]+z
         if(!ok[s|b][sum[s|b]])continue outer
      }
      d[i]=z;grow(i+1,left-z)
    }
  }
  grow(0,load)
}
// Work with weighted intervals. Split just the one containing the source, if any.
function isolate(C){
  const arcs=[],colors=seq(17).map(clr),pos=[...seq(17).map(()=>null)]
  for(let [a,b,len=1] of C){
    let P=[a]
    for(let i=1;i<len;i++){
      P.push(colors.length)
      pos.push([arcs.length,i]);colors.push(colors[a]^(i&1))
    }
    assert.equal(colors[b],colors[a]^(len&1));P.push(b);arcs.push(P)
  }
  assert.equal(colors.length,144)
  assert.equal(colors.slice(16).reduce((a,x)=>a+x,0),64)
  const degree=new Int8Array(144)
  for(const P of arcs)for(let j=1;j<P.length;j++){degree[P[j-1]]++;degree[P[j]]++}
  assert.equal(degree[16],3)
  assert(degree.slice(17).every(d=>d===2))
  function probe(source){
    const g=seq(144).map(()=>[]),allowed=new Set(seq(128).map(x=>x+16).filter(x=>colors[x]!==colors[source]))
    function put(P){
      g[P[0]].push(P);g[P.at(-1)].push(P.slice().reverse())
    }
    for(const [id,P] of arcs.entries()){
      if(pos[source]?.[0]!==id)put(P)
      else {let j=pos[source][1];put(P.slice(0,j+1));put(P.slice(j))}
    }
    let seen=new Uint8Array(144)
    function walk(u,d,prev){
      seen[u]=1
      for(const I of g[u]){
        if(I[1]===prev)continue
        const v=I.at(-1),e=I.length-1
        for(const h of [1,3,7,15,31,63,127]){
          let s=h-d
          if(s>0&&(s<e||(s===e&&!seen[v])))allowed.delete(I[s])
        }
        if(d+e<127&&!seen[v]&&allowed.size)walk(v,d+e,I[e-1])
      }
      seen[u]=0
    }
    walk(source,0,-1);return allowed.size
  }
  for(let x=16;x<144;x++)if(!probe(x))return x
  return -1
}
for(const [idx,R] of input.entries()){
  let t=totals[R.type],target=R.shared.concat(R.type?R.P:R.R)
  let B=pieces(target),core=[...R.shared,...R.P,...R.R,...R.path]
  let load=128-target.length
  for(const L of necklaces(B)){
    if(!L.every(([v,w])=>R.type&&(v===16||w===16)?v>=8&&w>=8:clr(v)!==clr(w)))continue
    t.routes++
    const ok=admissible(core,L,load)
    if(!ok)continue
    t.unique++
    lengths(L,ok,load,links=>{
      t.allocations++
      list.push(idx+':'+key(links))
      let fail=isolate([...core,...links])
      hist[fail]=(hist[fail]||0)+1
      if(fail>=16)t.blocked++
    })
  }
}
console.log(JSON.stringify({totals,hist}))
if(process.argv[3]){
  const cmp=read(process.argv[3]).map(q=>{
    const i=allKeys.get(rowkey(q));assert(i!==undefined)
    return i+':'+key(q.links)
  })
  assert.deepEqual(cmp.sort(),list.sort())
  console.log('same assignments',cmp.length)
}
assert.equal(list.length,188)
assert.equal(totals.reduce((n,t)=>n+t.blocked,0),188)
