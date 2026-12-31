// Reads only bundled files. Run with --full to repeat the searches as well.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
const file=s=>new URL('./GPT-R013-'+s,import.meta.url)
const data=JSON.parse(readFileSync(file('results.json'),'utf8'))
function inspect(G,L){
  const n=G.length,cycles=new Set(),pairs=[],missed=[],loose=[]
  const used=Array(n).fill(false)
  const all=G.map(()=>G.map(()=>new Set()))
  for(let a=0;a<n;a++){
    assert(G[a].length>=3&&new Set(G[a]).size===G[a].length)
    for(const w of G[a])assert(w!==a && G[w].includes(a))
    function visit(v,k){
      used[v]=true
      all[a][v].add(k)
      for(const w of G[v]){
        if(w===a&&k>=2)cycles.add(k+1)
        if(!used[w])visit(w,k+1)
      }
      used[v]=false
    }
    visit(a,0)
    for(let b=a+1;b<n;b++){
      const P=all[a][b]
      if(!L.some(k=>P.has(k)))pairs.push([a,b])
      if(G[a].includes(b)){
        if(!L.some(k=>P.has(k+1)))missed.push([a,b])
      }else if(!L.some(k=>P.has(k-1)))loose.push([a,b])
    }
  }
  assert(!L.some(k=>cycles.has(k)))
  return {pairs,missed,loose,spectrum:[...cycles].sort((a,b)=>a-b)}
}
for(const r of data.roots){
  for(const L of r.N===10?[[4]]:[[4,6],[4,5,6]]){
    const z=inspect(r.graph,L)
    assert.deepEqual(z.spectrum,r.cycles)
    assert.deepEqual(z.missed,[])
    assert.deepEqual(z.loose,[])
    assert.equal(z.pairs.length,3)
    assert.equal(new Set(z.pairs.flat()).size,6)
    for(const [i,j] of z.pairs)assert(r.graph[i].includes(j))
    console.log({order:r.N,L,exceptions:z.pairs})
  }
}
for(const r of data.fixed48.representatives){
  const z=inspect(r.graph,[4,8])
  assert.deepEqual(z.spectrum,r.spectra)
  assert.deepEqual(z.pairs,r.exc.map(([i,j])=>[i,j]))
  assert.deepEqual(z.missed,[])
  assert.deepEqual(z.loose,[])
  console.log({order:24,triangles:r.tri,exceptions:z.pairs})
}
// Block labels are [a,b,c,A,B,C,x,y]. The first two x ports
// coincide at vertex 4 in the smaller graph. Split them for order 24.
function blocks(split){
  const H=Array.from({length:split?24:23},()=>[])
  function join(i,j){H[i].push(j);H[j].push(i)}
  const parts=[[0,1,2,3,6,7,4,5],[11,8,10,15,22,20,split?23:4,14],[16,12,17,18,13,19,9,21]]
  for(const [a,b,c,A,B,C,x,y] of parts){
    for(const [i,j] of [[a,b],[a,c],[b,c],[A,B],[A,C],[B,C],[a,A],[x,b],[x,B],[y,c],[y,C]])join(i,j)
  }
  if(split)join(4,23)
  join(5,9);join(21,14)
  return H.map(r=>r.sort((a,b)=>a-b))
}
const U=blocks(false),V=blocks(true)
assert.deepEqual(U,data.fixed4910.graph)
assert(V.every(r=>r.length===3))
const s=inspect(U,[4,9,10])
assert.deepEqual(s.loose,[])
assert.deepEqual(s.pairs,[])
assert.deepEqual(s.spectrum,data.orders.find(r=>r.N===23).cur[0])
inspect(V,[4,9,10])
console.log('Checked the two block constructions of orders 23 and 24.')
for(const r of data.orders){
  assert.equal(r.doubles,0)
  assert.equal(r.nonadjacent,0)
  assert.equal(r.adjacent,({10:3,16:8,24:20})[r.N]??0)
  if(r.N<=18)assert.deepEqual(data.ordersWithoutPruning.find(x=>x.N===r.N).cur,r.cur)
}
assert.deepEqual(data.order24exceptionSpectra,[data.fixed48.representatives.find(x=>x.tri===6).spectra])
console.log('Quick checks passed. No enumeration is repeated without --full.')
if(process.argv.includes('--full')){
  function run(program,...args){
    console.log('Running',program,...args)
    const raw=execFileSync(process.execPath,[fileURLToPath(file(program+'.mjs')),...args.map(String)],{encoding:'utf8',maxBuffer:1<<24})
    return raw.split(/\r?\n/).filter(x=>x.startsWith('{')).map(x=>JSON.parse(x))
  }
  for(const policy of [3,0])assert.deepEqual(run('unique',policy),[policy?data.fixed4910.fast:data.fixed4910.unpruned])
  const [stats,...reps]=run('four',3)
  assert.deepEqual({...stats,representatives:reps},data.fixed48)
  assert.deepEqual(run('search',18,0).filter(x=>!x.type),data.ordersWithoutPruning)
  const rows=run('search',24,3)
  assert.deepEqual(rows.filter(x=>!x.type),data.orders)
  assert.deepEqual(rows.filter(x=>x.type&&x.N<=23),data.roots)
  const high=rows.filter(x=>x.type&&x.N===24)
  assert.equal(high.length,20)
  for(const x of high)assert.deepEqual(x.cycles,data.order24exceptionSpectra[0])
  console.log('All searches match.')
}
