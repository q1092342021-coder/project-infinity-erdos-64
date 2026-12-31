// Check the 27-graph hand table with node hand.mjs. Use --detail for
// a list of odd local records and all remaining exterior matchings.
// The input file contains only the added edges, one graph per string.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const graphs = JSON.parse(readFileSync(new URL('./n22.json', import.meta.url)))
const local = ['bw', 'wx', 'xX', 'yU', 'yV']
const real = [...local, 'wp', 'pq', 'qj', 'jd', 'jT', 'qf', 'dg', 'sy', 'se']
const inside = 'xwy'
const extra = 'pqjds'
const ports = 'befgXUVT'
const fixed = 'UV.Xb'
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

assert.equal(graphs.length,27)
assert.equal(new Set(graphs).size,27)
let total=0,baseCount=0
const odd = new Map()
for (const row of graphs) {
  const added = row.split(' ')
  assert.equal(added.length,4)
  assert(added.every(e => /^[xyefg][XUVT]$/.test(e)))
  assert.equal(new Set(added.map(e => e[0])).size,4)
  for (const rec of choices([...local,...added],false)) {
    const key = rec.m+'/'+rec.used
    if (rec.m===fixed && rec.used==='') {
      assert.equal(sort(rec.pieces.join('')),sort('bwxXUyV'))
      baseCount++
    }
    total++
    if (!odd.delete(key)) odd.set(key,rec)
  }
}
assert.equal(baseCount,27)
assert(odd.delete(fixed+'/'))

// Index all genuine replacements by their end labels and number of
// internal vertices. The other two omitted vertices k,l are never used.
const pool = new Map()
for (const rec of choices(real,true)) {
  const id = ends(rec.m)+'/'+rec.n
  if (!pool.has(id)) pool.set(id,[])
  pool.get(id).push(rec)
}


function drop(m,i='',replacement){
  const id = pack(m.split('.'))+'/'+sort(i)
  assert(odd.delete(id),id)
  if(replacement){
    const rs=pool.get(ends(m)+'/'+(3+i.length))??[]
    assert(rs.some(r=>r.m===pack(m.split('.'))))
  }
}
function triple(four,m='',i='') {
   for(const p of pairings(four))drop(p.join('.')+(m?'.'+m:''),i)
}
triple('Vbef','','UX')
triple('Tbef','UV','X')
triple('VXbf','Tg','U')
triple('TUVb')
triple('TUVf','Xb')
for(const z of 'UV'){
  let v=z==='U'?'V':'U'
  triple('T'+z+'bf','',v)
  for(let h of 'ef')triple('T'+z+'b'+h,'','X')
  drop(z+'e.Xb','T',true)
  drop(z+'e.bf','T'+v,true)
  for(let m of ['Tb','Tf.Xb','Tg.Xb'])drop(m,z,true)
}
for(let i of ['UV','TU','TV'])for(let m of ['bg','Xb.fg'])drop(m,i,true)
drop('Tg.bf','UV',true)
drop('UV.bf','T',true)
drop('Ue.Xb','V',true)
drop('Vb.Xe','U')
drop('VX.be','U')
assert(pool.get('VXbe/4').some(r=>r.m==='Ve.Xb'))
for(let h of 'ef')for(let m of ['TH.UV.bg','TV.Ug.bH','Tg.UH.Vb'])drop(m.replace('H',h),'X')
for(let m of ['Tg.Ub.VX','TU.Vg.Xb','Tb.UV.Xg','Tg.UV.Xb'])drop(m)
assert.equal(odd.size,0)
console.log('OK')
function sumOfClosures(vertices,items,expected){
 const masks=items.map(m=>[...pairings(vertices)].map(n=>Number(single(m,pack(n)))))
 const sums=masks[0].map((_,i)=>masks.reduce((s,v)=>s+v[i],0)).join('')
 assert.equal(sums,expected)
 console.log(vertices,sums)
}
for(const h of 'ef')sumOfClosures('TUVb'+h+'g',['TH.UV.bg','TV.Ug.bH','Tg.UH.Vb'].map(x=>x.replace('H',h)),'222202222220022')
sumOfClosures('TUVXbg',['Tg.Ub.VX','TU.Vg.Xb','Tb.UV.Xg','Tg.UV.Xb'],'222422224222022')
