// Run with node n21-isolate.mjs . Uses only Node's built-in assertion library.
// Check both five-graph tables, all allowed terminal coincidences, and
// every listed substitution. This is a finite check of the local argument.
import assert from 'node:assert/strict'

const local = ['bw', 'wx', 'xX', 'yU', 'yV']
const inner = 'xwy'
const cases = [
  {
    name: 'six-cycle plus isolated vertex',
    omitted: 'pqjdksL',
    real: ['pq','qj','jd','dk','ks','sp','wp','yq','de','sf'],
    added: ['xU eU fX','yX eX fw','yX ew fX','xU eX fw','xU ew fU'],
    rows: [
      'Vb/U Vb.Xf/U UV.Xb UV.bf/X Ve.Xb/U Ve.bf/XU',
      'Vf/X Uf/X UV.Xf UV.ef/X Vb/X Ub/X UV.Xb UV.be/X',
      'Ve/X Ue/X UV.Xe UV.ef/X Vb/X Ub/X UV.Xb UV.bf/X',
      'Vf/U Vf.Xe/U UV.Xf UV.ef/X XV.bf/U Ve.bf/XU Vb/U Vb.Xe/U UV.Xb UV.be/X',
      'Ve/U UV.Xe Vf.Xe/U XV.be/U Vb/U UV.Xb Vf.Xb/U'
    ],
    triples: ['Vb.Xf/U XV.bf/U Vf.Xb/U','Ve.Xb/U Vb.Xe/U XV.be/U'],
    replace: {
      'Vb/U':'bwpqyV', 'Vf/X':'Vyqpsf', 'Vf/U':'Vyqpsf',
      'Uf/X':'Uyqpsf', 'Ve/X':'Vyqjde', 'Ve/U':'Vyqjde',
      'Ue/X':'Uyqjde', 'UV.ef/X':'UyV edksf'
    }
  },
  {
    name: 'six-cycle plus leaf',
    omitted: 'qjaldkp',
    real: ['qj','ja','al','ld','dk','kq','qp','wj','ya','de'],
    added: ['eX yX','eU yX','eV yX','eU xU','eV xU'],
    rows: [
      'bX.UV be.UV/X bU/X bV/X',
      'bX.UV bX.eV/U bU/X bV/X be/UX bV.eU/X',
      'bX.UV bX.eU/V bU/X bV/X be/VX bU.eV/X',
      'bX.UV bX.eV/U bV/U',
      'bX.UV bX.eU/V bV/U be/UV'
    ],
    triples: ['be.UV/X bV.eU/X bU.eV/X'],
    replace: {
      'bU/X':'bwjayU','bV/X':'bwjayV',
      'be/UX':'bwjalde','be/VX':'bwjalde','be/UV':'bwjalde'
    }
  }
]

const sorted = s => [...s].sort().join('')
const pairs = s => s.split('.').map(sorted).sort().join('.')
function canonical(record) {
  const [paths,used=''] = record.split('/')
  return pairs(paths)+'/'+sorted(used)
}
function graph(edges) {
  const g = new Map()
  for (const [u,v] of edges) {
    if (!g.has(u)) g.set(u,[])
    if (!g.has(v)) g.set(v,[])
    g.get(u).push(v)
    g.get(v).push(u)
  }
  return g
}

// Enumerate subsets directly. A component with no degree-one end is a cycle.
function choices(edges) {
  const records = []
  for (let mask=0; mask<2**edges.length; mask++) {
    const chosen = edges.filter((_,j) => mask & (1<<j))
    const g = graph(chosen)
    if ([...inner].some(v => g.get(v)?.length!==2)) continue
    if ([...g.values()].some(a => a.length>2)) continue
    const used = [...g.keys()].filter(v => !inner.includes(v) && g.get(v).length===2)
    const ends = [...g.keys()].filter(v => g.get(v).length===1)
    const pieces = []
    const seen = new Set()
    for (const a of ends) {
      if (seen.has(a)) continue
      let b = a
      while (true) {
        seen.add(b)
        const next = g.get(b).find(t => !seen.has(t))
        if (!next) break
        b = next
      }
      assert.notEqual(a,b)
      pieces.push(a+b)
    }
    if (seen.size!==g.size) continue
    const rec = canonical(pieces.join('.')+'/'+used.join(''))
    if (rec===canonical('UV.bX')) assert.deepEqual(chosen,local)
    records.push(rec)
  }
  return records.sort()
}

function checkTriple(triple) {
  const records = triple.split(' ').map(canonical)
  const [initial,filled] = records[0].split('/')
  const ports = sorted(initial.replaceAll('.',''))
  assert.equal(ports.length,4)
  assert.equal(new Set(ports).size,4)
  assert.equal(new Set(records).size,3)
  for (const rec of records) {
    const [part,used] = rec.split('/')
    assert.equal(used,filled)
    assert.equal(sorted(part.replaceAll('.','')),ports)
  }
  // All three exterior perfect matchings on the four labels. If two
  // terminals coincide, that pair is already joined by a zero-edge path.
  for (const be of [false,true]) for (const X of ['X','U','V']) {
    const id = t => t==='b' && be?'e':t==='X'?X:t
    const all = [...(ports+filled+filled)].map(id)
    if (all.some(v => all.filter(t => t===v).length>2)) continue
    for (const outer of records) {
      const ext = outer.split('/')[0].split('.')
      if ([...ports].some(a => [...ports].some(b => a!==b && id(a)===id(b)
        && !ext.includes(sorted(a+b))))) continue
      let good = 0
      for (const rec of records) {
        const g = graph([...ext,...rec.split('/')[0].split('.')])
        const seen = new Set([ports[0]])
        for (const v of seen) for (const t of g.get(v)) seen.add(t)
        if (seen.size===4) good++
      }
      assert.equal(good,2)
    }
  }
}

function checkReplacement(c,rec,routes) {
  const [paths,filled] = canonical(rec).split('/')
  const realEdges = new Set([...local,...c.real].map(sorted))
  const actual = []
  let internal = ''
  for (const path of routes.split(' ')) {
    for (let i=1;i<path.length;i++) assert(realEdges.has(sorted(path.slice(i-1,i+1))))
    actual.push(path[0]+path.at(-1))
    internal += path.slice(1,-1)
  }
  assert.equal(pairs(actual.join('.')),paths)
  assert.equal(internal.length,3+filled.length)
  assert.equal(new Set(internal).size,internal.length)
  assert([...internal].every(v => (inner+c.omitted).includes(v)))
  const used = [...internal].filter(v => c.omitted.includes(v))
  assert(used.length>0 && used.length<c.omitted.length)
}

for (const c of cases) {
  const odd = new Set()
  let count = 0
  for (let i=0;i<c.added.length;i++) {
    const added = c.added[i].split(' ')
    const blacks = c.name.includes('isolated')?'xyef':'xye'
    assert(added.every(([a,b]) => blacks.includes(a) && 'wXUV'.includes(b)))
    assert.equal(new Set(added.map(e => e[0])).size,blacks.length-1)
    const row = choices([...local,...added])
    assert.deepEqual(row,c.rows[i].split(' ').map(canonical).sort())
    count += row.length
    for (const rec of row) if (!odd.delete(rec)) odd.add(rec)
  }
  const nOdd = odd.size
  for (const triple of c.triples) {
    checkTriple(triple)
    for (const rec of triple.split(' ')) assert(odd.delete(canonical(rec)))
  }
  for (const [rec,routes] of Object.entries(c.replace)) {
    checkReplacement(c,rec,routes)
    assert(odd.delete(canonical(rec)))
  }
  assert.deepEqual([...odd],[canonical('UV.bX')])
  console.log(c.name, {count,nOdd,triples:c.triples.length,
    replacements:Object.keys(c.replace).length,remaining:[...odd]})
}
