// Independent verification of the three small compatibility tables.
// A block is one white vertex adjacent to the black labels it contains.
import assert from 'node:assert/strict'
const cases=['012 034 135 236','012 034 135 067','012 034 135 267']
const vertices=[...'01234567']
const pairs=vertices.flatMap(a=>vertices.filter(b=>a<b).map(b=>a+b))
function admissible(blocks){
  if(vertices.some(a=>blocks.filter(z=>z.includes(a)).length>3))return false
  function walk(at,path,used){
    for(const b of blocks)if(b.includes(at)&&!used.includes(b)){
      for(const x of b)if(x!==at){
        if(x===path[0]&&(path.length===2||path.length===4))return true
        if(path.length<4&&!path.includes(x)&&walk(x,path+x,[...used,b]))return true
      }
    }
    return false
  }
  return !vertices.some(x=>walk(x,x,[]))
}
for(const line of cases){
  const A=line.split(' ')
  assert(admissible(A))
  const B=pairs.filter(z=>admissible([...A,z]))
  for(const ij of B)for(const a of vertices)
    assert(![...ij].every(i=>B.includes([i,a].sort().join(''))))
  const C=B.flatMap(x=>B.filter(y=>x<y&&admissible([...A,x,y])).map(y=>x+'+'+y))
  const triples=[]
  for(const x of B)for(const y of B)for(const z of B){
    if(!C.includes(x+'+'+y)||!C.includes(x+'+'+z)||!C.includes(y+'+'+z))continue
    assert(admissible([...A,x,y,z]))
    triples.push([x,y,z].join(' '))
  }
  console.log(line,'|',B.join(' '),'|',C.join(' '),'|',triples)
}
