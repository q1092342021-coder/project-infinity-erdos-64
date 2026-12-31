// Two independent applications of the four-terminal path theorem.
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {which,forward,reverse} from './r26four-filter.mjs'
import {forwardAgain,reverseAgain} from './r26four-recheck.mjs'
const url=new URL('../GPT-R025-code/census.mjs',import.meta.url)
const {left:input}=await import(existsSync(url)?url:new URL('../outputs/GPT-R025-code/census.mjs',import.meta.url))
assert.equal(new Set(input).size,2094)
const byEdge={},byPair={},first={},left=[]
for(const row of input){
   const A=row.split(' ').map(s=>[...s].map(Number)), T=A.filter(S=>S.length===2)
   const stage=forward(A)?0:reverse(A)?2:1
   assert.equal(stage,forwardAgain(A)?0:reverseAgain(A)?2:1,row)
   ;(byEdge[A.flat().length]??=[0,0,0])[stage]++
   ;(byPair[T.length]??=[0,0,0])[stage]++
   if(stage===0){
      const key=which(T,A)
      first[key]=(first[key]??0)+1
   }
   if(stage===2)left.push(row)
   else if(process.argv.includes('--detail'))console.log(stage,row)
}
console.log('R026 four [forward reject,reverse reject,undecided]',{byEdge,byPair,first})
assert.deepEqual(byEdge,{10:[0,0,2],11:[5,0,25],12:[0,0,83],13:[98,0,331],14:[0,23,525],15:[376,56,329],16:[0,39,152],17:[38,0,12]})
assert.deepEqual(byPair,{3:[0,17,164],4:[517,48,505],5:[0,45,565],6:[0,8,192],7:[0,0,33]})
assert.equal(left.length,1459)
if(process.argv.includes('--remaining'))console.log(JSON.stringify(left))
export {left}
