import {left as input} from '../GPT-R027-code/census.mjs'
import {forward,reverse} from './ports-filter.mjs'
import {forwardAgain,reverseAgain} from './ports-recheck.mjs'
import assert from 'node:assert/strict'
assert.equal(input.length,1128)
assert.equal(new Set(input).size,1128)
const left=[],byEdge={},byPair={},byShape={}
let overlap=0,forwardRejected=0,reverseRejected=0
for(const row of input){
  const A=row.split(' ').map(s=>[...s].map(Number))
  const T=A.filter(S=>S.length===2)
  const key=forward(A),f=Boolean(key),r=!reverse(A)
  assert.equal(f,forwardAgain(A),row)
  assert.equal(r,!reverseAgain(A),row)
  forwardRejected+=Number(f)
  reverseRejected+=Number(r)
  overlap+=Number(f&&r)
  const stage=f?0:r?1:2
  ;(byEdge[A.flat().length]??=[0,0,0])[stage]++
  ;(byPair[T.length]??=[0,0,0])[stage]++
  if(f)byShape[key]=(byShape[key]??0)+1
  if(stage===2)left.push(row)
  else if(process.argv.includes('--detail'))console.log('R028',row,{key,r})
}
assert.deepEqual([forwardRejected,reverseRejected,overlap],[161,10,3])
assert.deepEqual(byEdge,{10:[0,0,2],11:[0,0,25],12:[10,0,59],13:[0,0,331],
   14:[114,1,224],15:[0,4,303],16:[37,2,9],17:[0,0,7]})
assert.deepEqual(byPair,{3:[0,1,92],4:[0,4,476],5:[161,2,169],6:[0,0,190],7:[0,0,33]})
assert.deepEqual(byShape,{'1000000111':52,'1002002100':69,'2000122111':8,'2203106010':4,
   '2600001121':2,'0025102020':7,'0212000212':5,'0112000213':8,'0661020110':6})
assert.equal(input.length-forwardRejected-reverseRejected+overlap,left.length)
assert.equal(new Set(left).size,960)
console.log('R028 ports [forward, additional reverse, remaining]',{forwardRejected,reverseRejected,overlap,byEdge,byPair,byShape,remaining:left.length})
if(process.argv.includes('--remaining'))console.log(JSON.stringify(left))
export {left}
