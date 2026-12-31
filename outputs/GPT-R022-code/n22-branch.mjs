// Reproduce the 7-graph certificate with node n22-branch.mjs . Use --detail for
// a list of odd local records and all remaining exterior matchings.
// The graphs array contains only the added edges, one graph per string.
import assert from 'node:assert/strict'


const graphs = ["yX eX fX gX","xU eU fV gV","xU eV fU gU","yX eX fX gU","yX eX fU gX","yX eV fX gX","yX eU fV gV"]
const local = ['bw', 'wx', 'xX', 'yU', 'yV']
const real = [...local, 'wp', 'pq', 'qj', 'jd', 'js', 'qy', 'de', 'sf', 'sg']
const inside = 'xwy'
const extra = 'pqjds'
const ports = 'befgXUV'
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

assert.equal(graphs.length,7)
assert.equal(new Set(graphs).size,7)
let total=0,baseCount=0
const odd = new Map()
for (const row of graphs) {
  const added = row.split(' ')
  assert.equal(added.length,4)
  assert(added.every(e => /^[xyefg][XUV]$/.test(e)))
  assert.equal(new Set(added.map(e => e[0])).size,4)
  for (const rec of choices([...local,...added],false)) {
    const key = rec.m+'/'+rec.used
    if (rec.m===fixed && rec.used==='') {
      assert.deepEqual(rec.pieces,['bwxX','UyV'])
      baseCount++
    }
    total++
    if (!odd.delete(key)) odd.set(key,rec)
  }
}
assert.equal(baseCount,7)
assert(odd.delete(fixed+'/'))

// Index all genuine replacements by their end labels and number of
// internal vertices. The other two omitted vertices k,l are never used.
const pool = new Map()
for (const rec of choices(real,true)) {
  const id = ends(rec.m)+'/'+rec.n
  if (!pool.has(id)) pool.set(id,[])
  pool.get(id).push(rec)
}
const residue = new Set()
let checks=0,excluded=0
for (const [key,{m,used}] of odd) {
  const id = ends(m)+'/'+(inside.length+used.length)
  const replacements = pool.get(id)??[]
  const remaining = []
  for (const pairs of pairings(ends(m))) {
    const ext = pack(pairs)
    if (!single(m,ext)) continue
    checks++
    const route = replacements.find(r => single(r.m,ext))
    if (route) {
      if(process.argv.includes("--detail"))console.log("route",key,ext,route.pieces.join(","));excluded++
      continue
    }
    remaining.push(ext)
    const classKey = ext+'/'+used
    if (!residue.delete(classKey)) residue.add(classKey)
  }
  if (process.argv.includes('--detail')) {
    console.log(key,'exterior remaining:',remaining.join(' ')||'-')
  }
}
assert.deepEqual([...residue],[])
console.log({graphs:graphs.length,localChoices:total,baseCount,
             otherOdd:odd.size,checks,excluded,paired:checks-excluded,
             unresolved:residue.size})
