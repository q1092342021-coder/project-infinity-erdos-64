// The R026 census is the sole source of input. Process flags may also affect
// prior imports. With --remaining the final line always carries this remainder.
import assert from 'node:assert/strict'
import {left as input} from '../GPT-R026-code/census.mjs'
import {fiveWitness,forwardFive,reverse} from './five-filter.mjs'
import {forwardAgain,reverseAgain} from './five-recheck.mjs'

assert.equal(input.length,1360)
assert.equal(new Set(input).size,1360)
const left=[],byEdge={},byPair={},byShape={}
let overlap=0,forwardRejected=0,reverseRejected=0
for(const row of input){
  const A=row.split(' ').map(s=>[...s].map(Number))
  const T=A.filter(S=>S.length===2)
  const f=forwardFive(A),r=!reverse(A)
  assert.equal(f,forwardAgain(A),row)
  assert.equal(r,!reverseAgain(A),row)
  forwardRejected+=Number(f)
  reverseRejected+=Number(r)
  overlap+=Number(f&&r)
  const stage=f?0:r?1:2
  ;(byEdge[A.flat().length]??=[0,0,0])[stage]++
  ;(byPair[T.length]??=[0,0,0])[stage]++
  if(f){
     const key=fiveWitness(T,A).type
     byShape[key]=(byShape[key]??0)+1
  }
  if(stage===2)left.push(row)
  else if(process.argv.includes('--detail'))console.log('R027',row,{f,r})
}
assert.deepEqual([forwardRejected,reverseRejected,overlap],[191,54,13])
assert.deepEqual(byShape,{'2221220100':46,'2111100221':36,'2211120202':26,'2111210322':17,
  '2111200221':22,'2211100001':23,'2211230202':11,'2211221102':10})
assert.deepEqual(byEdge,{10:[0,0,2],11:[0,0,25],12:[6,0,69],13:[0,0,331],
  14:[136,5,339],15:[0,13,307],16:[49,18,48],17:[0,5,7]})
assert.deepEqual(byPair,{3:[0,14,93],4:[0,16,480],5:[191,9,332],6:[0,2,190],7:[0,0,33]})
assert.equal(input.length-forwardRejected-reverseRejected+overlap,left.length)
assert.equal(new Set(left).size,1128)
console.log('R027 five terminals [forward reject, additional reverse reject, undecided]',{
  forwardRejected,reverseRejected,overlap,byEdge,byPair,byShape,remaining:left.length
})
if(process.argv.includes('--remaining'))console.log(JSON.stringify(left))
export {left}
