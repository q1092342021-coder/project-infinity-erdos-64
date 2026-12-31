// From the 3684 rows remaining after GPT-R024. Node.js >= 24.
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {forward,reverse} from './r25eighteen-filter.mjs'
import {forwardAgain,reverseAgain} from './r25eighteen-recheck.mjs'
const url=new URL('../GPT-R024-code/chain.mjs',import.meta.url)
const {left:input}=await import(existsSync(url)?url:new URL('../outputs/GPT-R024-code/chain.mjs',import.meta.url))
assert.equal(new Set(input).size,3684)
assert.equal(input.filter(row=>row.split(' ').filter(s=>s.length===2).length===2).length,523)
const counts={},left=[]
for(const row of input){
  const A=row.split(' ').map(s=>[...s].map(Number))
  const phase=forward(A)?0:reverse(A)?2:1
  const check=forwardAgain(A)?0:reverseAgain(A)?2:1
  assert.equal(check,phase,row)
  ;(counts[A.flat().length]??=[0,0,0])[phase]++
  if(phase===2)left.push(row)
  else if(process.argv.includes('--detail'))console.log(phase,row)
}
console.log('R025 three terminals [forward reject, reverse reject, undecided]',counts)
console.log('left',left.length)
assert.deepEqual(counts,{9:[0,0,2],10:[7,0,2],11:[0,0,50],12:[90,0,86],13:[0,0,625],
  14:[499,0,598],15:[0,8,1180],16:[243,12,208],17:[0,12,61],18:[1,0,0]})
assert.equal(left.length,2812)
if(process.argv.includes('--remaining'))console.log(JSON.stringify(left))
export {left}
