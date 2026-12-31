// Project Infinity R022: parity check when omitted vertices induce P4 + P3.
// Standalone, Node.js 18+. Every letter is a formal port or an internal vertex.
// An occupied port is joined on the local side. Coinciding physical labels
// among the open ports are covered via all possible exterior matchings.
import assert from 'node:assert/strict'
const aux=["-SLLL","-SSSL","-STTL","-TLLL","LLSS-","LSLS-","LSSL-","S-LLL","SLLL-","SLSS-","SSLL-","SSSL-","SSTL-","STLT-","STSL-","T-LLL","TTLL-"]
const core='xwyg',ports='LSTUVXbce'
const cuts=['xX','wb','yU','yV','gS','gT']
const physical=[...cuts,'xw','wp','pq','qa','ad','qy','aL','de','dc']
const inner=core+'pqad'
function* subsets(edges) {
  if(!edges.length){yield [];return}
  const [a,...rest]=edges
  for(const z of subsets(rest)){yield z;yield [...z,a]}
}
// Graph components using union/find, rejecting every cycle including bigons.
function forest(edges,required) {
  const parent={},deg={}
  function find(x) {return parent[x]?find(parent[x]):x}
  for(const [v,w] of edges){
    const a=find(v),b=find(w)
    if(a===b)return
    parent[a]=b
    if((deg[v]=(deg[v]??0)+1)>2 || (deg[w]=(deg[w]??0)+1)>2)return
  }
  for(const v of inner)if(deg[v]===1 || (required.includes(v)&&!deg[v]))return
  const closed=[],endpoints={},labels=[]
  for(const v of ports){
    if(deg[v]===2)closed.push(v)
    if(deg[v]===1){
      labels.push(v)
      const k=find(v)
      endpoints[k]=(endpoints[k]??'')+v
    }
  }
  if(!labels.length)return
  const M=Object.values(endpoints).sort()
  assert(M.every(z=>z.length===2))
  return {loose:labels.join(''),D:closed.join(''),M:M.join('.'),size:[...inner].filter(v=>deg[v]).length}
}
const base=forest([...cuts,'xw'],core)
assert.deepEqual(base,{loose:'STUVXb',D:'',M:'ST.UV.Xb',size:4})
let traces=new Map(),counts=[]
for(const rule of aux) {
  assert(rule.length===5&&rule.split('-').length===2)
  const F=[...cuts,'xw',...[...'xyecg'].map((v,i)=>v+rule[i]).filter(t=>t[1]!=='-')]
  let n=0
  for(const E of subsets(F)){
    const t=forest(E,core)
    if(!t)continue
    ++n
    const id=t.M+'/'+t.D
    if(traces.has(id))traces.delete(id)
    else traces.set(id,t)
  }
  counts.push(n)
}
assert(traces.delete(base.M+'/'))
console.log('local selection counts',counts.join(','),'odd traces incl. original',traces.size+1)
const witnesses=new Map()
for(const E of subsets(physical)) {
  const t=forest(E,'')
  if(!t||t.D||t.size<4||!E.some(z=>/[pqad]/.test(z)))continue
  const key=t.loose+t.size
  const W=witnesses.get(key)??new Map()
  W.set(t.M,E.sort().join(' '))
  witnesses.set(key,W)
}
function* matchings(labels) {
  if(!labels.length){yield '';return}
  for(let i=1;i<labels.length;i++) {
    for(const rest of matchings(labels.slice(1,i)+labels.slice(i+1)))
      yield labels[0]+labels[i]+(rest?'.'+rest:'')
  }
}
// Connected iff repeated expansion from a single end reaches every label.
function joins(A,B){
  const pairs=(A+'.'+B).split('.')
  const reach=new Set([A[0]])
  for(let i=0;i<pairs.length;i++)for(const [a,b] of pairs)
    if(reach.has(a)||reach.has(b)){reach.add(a);reach.add(b)}
  return reach.size===pairs.length
}
const groups=new Map()
for(const t of traces.values()){
  const k=t.loose+'/'+t.D
  const z=groups.get(k)??[]
  z.push(t.M)
  groups.set(k,z)
}
let tests=0,odd=0,withoutDirect=0,single=0,triple=0,pair=0
for(const [group,Ms] of [...groups].sort()){
  const [loose,D]=group.split('/')
  const W=witnesses.get(loose+(4+D.length))??new Map()
  if(Ms.length===1){
    assert(W.has(Ms[0]))
    ++single
  }else if(Ms.length===2){
    assert.equal(group,'LUVbce/ST')
    assert.deepEqual([...Ms].sort(),['Lc.UV.be','Le.UV.bc'])
    assert(W.has('Lb.UV.ce'))
    ++pair
  }else{
    assert.equal(Ms.length,3)
    const common=Ms[0].split('.').filter(Z=>Ms.every(M=>M.split('.').includes(Z)))
    // Three distinct pairings differing only on a four-element set.
    assert.equal(common.length*2,loose.length-4)
    ++triple
  }
  let n=0
  for(const N of matchings(loose)){
    ++tests
    if(Ms.filter(M=>joins(M,N)).length%2===0)continue
    ++n;++odd
    const alternatives=[...W.keys()].filter(M=>joins(M,N))
    assert(alternatives.length>0,JSON.stringify({group,Ms,N}))
    if(!alternatives.some(M=>Ms.includes(M)))++withoutDirect
  }
  if(process.argv.includes('--detail'))console.log(group,Ms.join(' | '),'odd',n,'real',JSON.stringify(Object.fromEntries(W)))
}
console.log('groups',groups.size,'single',single,'triple',triple,'pair',pair,'tested matchings',tests,'odd',odd,'without direct support',withoutDirect)
console.log('OK')
