// Independent audit of the 17-graph table.
import assert from 'node:assert/strict'
const rules = '-SLLL -SSSL -STTL -TLLL LLSS- LSLS- LSSL- S-LLL SLLL- SLSS- SSLL- SSSL- SSTL- STLT- STSL- T-LLL TTLL-'.split(' ')
const local = ['bw','wx','xX','yU','yV','gS','gT']
const real = [...local,'wp','pq','qa','ad','de','qy','aL','dc']
const inside = 'xwyg'
const extra = 'pqad'
const ports = 'LSTUVXbce'
const fixed = 'ST.UV.Xb'
const sort = s => [...s].sort().join('')
const pack = pairList => pairList.map(sort).sort().join('.')
const ends = matching => sort(matching.replaceAll('.', ''))

// Return all pairings of abstract labels, including the possibility that
// an exterior path has length zero when two labels are the same vertex.
function* pairings(labels) {
  if (labels.length===0) { yield []; return }
  const [u,...others] = labels
  for (const v of others) {
    for (const rest of pairings(others.filter(t => t!==v))) yield [u+v,...rest]
  }
}

// Two perfect matchings close to one circuit iff their union is connected.
// Each port label has degree two, with multiplicity.
function single(a,b) {
  assert.equal(ends(a),ends(b))
  const seen = new Set([a[0]])
  const edges = [...a.split('.'),...b.split('.')]
  for (const t of seen) for (const [u,v] of edges) {
    if (t===u) seen.add(v)
    if (t===v) seen.add(u)
  }
  return seen.size===ends(a).length
}

// Work with *distinct labels*. Actual identifications are allowed when
// taking the exterior matching, as proved in the accompanying text.
function* choices(edges, physical) {
  for (let mask=0; mask<2**edges.length; mask++) {
    const adj = Object.fromEntries([...(inside+extra+ports)].map(v => [v,[]]))
    for (let j=0;j<edges.length;j++) if ((mask>>j)&1) {
      const [u,v] = edges[j]
      adj[u].push(v)
      adj[v].push(u)
    }
    const deg = v => adj[v].length
    if (Object.keys(adj).some(v => deg(v)>2)) continue
    const occupied = [...ports].filter(v => deg(v)===2)
    const live = [...(inside+extra)].filter(v => deg(v)===2)
    if (physical) {
      if (occupied.length || [...(inside+extra)].some(v => deg(v)===1)) continue
      if (!live.some(v => extra.includes(v))) continue
    } else if (![...inside].every(v => deg(v)===2)) continue
    const seen = new Set()
    const pieces = []
    for (const a of ports) if (deg(a)===1 && !seen.has(a)) {
      let path = a
      seen.add(a)
      while (true) {
        const next = adj[path.at(-1)].find(v => !seen.has(v))
        if (!next) break
        seen.add(next)
        path+=next
      }
      assert(path.length>=2 && deg(path.at(-1))===1)
      pieces.push(path)
    }
    // A component containing no end is a cycle. It cannot be spanning.
    if (Object.keys(adj).some(v => deg(v)>0 && !seen.has(v))) continue
    assert(pieces.length>0)
    const m = pack(pieces.map(s => s[0]+s.at(-1)))
    const used = sort(occupied)
    const n = live.length
    assert.equal(n+used.length,pieces.reduce((s,path)=>s+path.length-2,0))
    yield {m,used,n,pieces}
  }
}


const odd = new Set()
const counts = []
for(const r of rules) {
   assert.equal(r.length,5)
   const added = [...r].map((v,i)=>'xyecg'[i]+v).filter(z=>z[1]!=='-')
   assert.equal(added.length,4)
   let n=0
   for(const {m,used} of choices([...local,...added],false)){
      const id=m+'/'+used
      if(!odd.delete(id))odd.add(id)
      n++
   }
   counts.push(n)
}
assert.deepEqual(counts,[30,20,30,30,18,16,16,20,20,12,16,10,16,16,18,20,16])
assert.equal(odd.size,106)
assert(odd.delete(fixed+'/'))
const triples = [
  ['LSTE','UV.Xb',''],['LSTb','UV',''],['LSTZ','Xb',''],
  ['LSce','UV.Xb','T'],['LTce','UV.Xb','S'],['LTZE','Xb','S'],
  ['STbE','UV','L'],['STZE','Xb','L'],['Tbce','UV','LS'],
  ['TZbE','','LS']
]
function* variations(row){
   for(const [v,values] of Object.entries({Z:['U','V'],I:['S','T'],E:['c','e'],D:['LS','LT','ST']})){
      if(row.some(s=>s.includes(v))){
         for(const x of values)yield* variations(row.map(t=>t.replaceAll(v,x)))
         return
      }
   }
   yield row
}
let tripleCount=0
for(const row of triples)for(const [four,others,used] of variations(row)){
   for(const sub of pairings(four)){
      const key=pack([...sub,...(others?others.split('.'):[])])+'/'+sort(used)
      assert(odd.delete(key),key)
   }
   tripleCount++
}
assert.equal(tripleCount,22)
const direct = [
 ['LE.UV.Xb','I','LadE UyV bwxX'],
 ['Lb.UV','I','Laqpwb UyV'],
 ['LZ.Xb','I','LaqyZ bwxX'],
 ['LE.Zb','ST','LadE Zyqpwb'],
 ['ST.Zb','L','SgT Zyqpwb'],
 ['UV.bE','D','UyV bwpqadE'],
 ['ZE.Xb','D','ZyqadE bwxX'],
 ['LZ.Xb.ce','ST','LaqyZ bwxX cde'],
 ['ST.UV.Xb.ce','L','SgT UyV bwxX cde']
]
function check(m,used,paths) {
  const actual=[],inner=[]
  for(const segment of paths.split(' ')){
      for(let i=0;i<segment.length-1;i++)assert(real.map(sort).includes(sort(segment.slice(i,i+2))))
      actual.push(segment[0]+segment.at(-1))
      inner.push(...segment.slice(1,-1))
  }
  assert.equal(pack(actual),pack(m.split('.')))
  assert.equal(inner.length,4+used.length)
  assert.equal(inner.length,new Set(inner).size)
  assert(inner.every(v=>(inside+extra).includes(v))&&inner.some(v=>extra.includes(v)))
}
let directCount=0
for(const row of direct)for(const [m,used,paths] of variations(row)){
   const key=pack(m.split('.'))+'/'+sort(used)
   assert(odd.delete(key),key)
   check(m,used,paths)
   directCount++
}
assert.equal(directCount,37)
assert.deepEqual([...odd].sort(),['Lc.UV.be/ST','Le.UV.bc/ST'])
check('Lb.UV.ce','ST','Laqpwb UyV cde')
console.log({counts,tripleCount,directCount,odd})
