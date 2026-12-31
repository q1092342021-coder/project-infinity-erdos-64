import assert from 'node:assert/strict'
import {left as input} from './r26four-star-run.mjs'
import {reverse,possible,triangle} from './triangle-filter.mjs'
import {reverseAgain,possibleAgain} from './triangle-recheck.mjs'
const left=[],byEdge={},byPair={}
let count=0,both=0
assert.equal(new Set(input).size,1444)
for(const row of input){
  const A=row.split(' ').map(s=>[...s].map(Number)), T=A.filter(S=>S.length===2)
  const pos=possible(A),rev=reverse(A)
  if(triangle(T,A))count++
  if(!pos&&!rev)both++
  assert.equal(pos,possibleAgain(A),row)
  assert.equal(rev,reverseAgain(A),row)
  const stage=!pos?0:rev?2:1
  ;(byEdge[A.flat().length]??=[0,0,0])[stage]++
  ;(byPair[T.length]??=[0,0,0])[stage]++
  if(stage===2)left.push(row)
  else if(process.argv.includes('--detail'))console.log(stage,row)
}
console.log('Triangles, overlap, [forward reject,reverse reject,undecided]',{count,both,byEdge,byPair,remaining:left.length})
assert.equal(count,54)
assert.equal(both,1)
assert.equal(new Set(left).size,1360)
assert.deepEqual(byEdge,{10:[0,0,2],11:[0,0,25],12:[5,0,75],13:[0,0,331],14:[31,6,480],15:[0,8,320],16:[18,16,115],17:[0,0,12]})
assert.deepEqual(byPair,{3:[54,3,107],4:[0,8,496],5:[0,19,532],6:[0,0,192],7:[0,0,33]})
if(process.argv.includes('--remaining'))console.log(JSON.stringify(left))
export {left}
