// Objects left after the three-terminal tests, including both directions.
import assert from 'node:assert/strict'
import {left as input} from './r25eighteen-run.mjs'
import {reverse} from './r25eighteen-filter.mjs'
import {reverseAgain} from './r25eighteen-recheck.mjs'
const left=[],counts={},sizes={}
for(const row of input){
  const A=row.split(' ').map(s=>[...s].map(Number))
  const pairs=A.filter(S=>S.length===2)
  assert(pairs.length>=2)
  const forward=pairs.length===2
  if(forward){
    assert.equal(new Set(pairs.flat()).size,4)
    assert(pairs.flat().some(x=>A.filter(S=>S.includes(x)).length<=2))
  }
  const valid=reverse(A,true)
  assert.equal(valid,reverseAgain(A,true),row)
  const stage=forward?0:valid?2:1
  ;(counts[A.flat().length]??=[0,0,0])[stage]++
  if(stage===2){left.push(row);sizes[pairs.length]=(sizes[pairs.length]??0)+1}
  else if(process.argv.includes('--detail'))console.log('mixed',stage,row)
}
console.log('R025 mixed [forward reject, reverse reject, undecided]',counts)
console.log('remaining by pair count',sizes,'total',left.length)
assert.deepEqual(counts,{9:[2,0,0],10:[0,0,2],11:[20,0,30],12:[0,3,83],13:[168,28,429],14:[0,50,548],15:[314,105,761],16:[0,17,191],17:[10,1,50]})
assert.deepEqual(sizes,{3:181,4:1070,5:610,6:200,7:33})
assert.equal(new Set(left).size,2094)
const contactCounts={}
for(const row of left){
  const A=row.split(' ').map(s=>[...s])
  const T=A.filter(s=>s.length===2)
  if(T.length!==3)continue
  const contacts=T.map(S=>S.reduce((sum,x)=>sum+3-A.filter(U=>U.includes(x)).length,0))
  const m=Math.max(...contacts)
  contactCounts[m]=(contactCounts[m]??0)+1
}
console.log('maximum number of contacts at one of three pairs',contactCounts)
assert.equal(contactCounts[1],undefined)
assert.equal(contactCounts[0],undefined)
assert.deepEqual(contactCounts,{2:41,3:114,4:26})
if(process.argv.includes('--remaining'))console.log(JSON.stringify(left))
export {left}
