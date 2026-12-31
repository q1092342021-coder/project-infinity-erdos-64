// Apply the hand-proved star rule after the four-terminal certificates.
import assert from 'node:assert/strict'
import {left as input} from './r26four-run.mjs'
import {forward,reverse} from './r26four-star-filter.mjs'
import {forwardAgain,reverseAgain} from './r26four-star-recheck.mjs'
const left=[],byEdge={},byPair={}
assert.equal(new Set(input).size,1459)
for(const row of input){
   const A=row.split(' ').map(s=>[...s].map(Number))
   const stage=forward(A)?0:reverse(A)?2:1
   assert.equal(stage,forwardAgain(A)?0:reverseAgain(A)?2:1,row)
   const t=A.filter(S=>S.length===2).length
   ;(byEdge[A.flat().length]??=[0,0,0])[stage]++
   ;(byPair[t]??=[0,0,0])[stage]++
   if(stage===2)left.push(row)
   else if(process.argv.includes('--detail'))console.log(stage,row)
}
console.log('R026 star [forward reject,reverse reject,undecided]',{byEdge,byPair,remaining:left.length})
assert.deepEqual(byEdge,{10:[0,0,2],11:[0,0,25],12:[3,0,80],13:[0,0,331],14:[8,0,517],15:[0,1,328],16:[3,0,149],17:[0,0,12]})
assert.deepEqual(byPair,{3:[0,0,164],4:[0,1,504],5:[14,0,551],6:[0,0,192],7:[0,0,33]})
assert.equal(left.length,1444)
if(process.argv.includes('--remaining'))console.log(JSON.stringify(left))
export {left}
