// Necessary local condition under beta=0. Rows are colour-preserving isomorphism representatives.
import assert from 'node:assert/strict'
import fs from 'node:fs'
const {table}=JSON.parse(fs.readFileSync(new URL('r23search-color.json',import.meta.url)))
const left=[],counts=[0,0,0,0,0,0]
for(const {p,m,pass} of table){
 const stat=[0,0,0,0,0,0],ok=[]
 for(const record of pass){
    const blocks=record.split(' '),E=blocks.filter(s=>s.length===2)
    assert.equal(p,E.length)
    let key=0
    if(p===2){
       const [A,B]=E
       const j=[...A].find(v=>B.includes(v))
       if(j!==undefined){
         const d=C=>blocks.filter(s=>s.includes(C.replace(j,''))).length
         key=Math.min(d(A),d(B))
         if(key===3&&blocks.filter(t=>t.includes(j)).length===3)key=blocks.includes(j)?4:5
       }
    }
    counts[key]++;stat[key]++
    if(!key||key===5)ok.push(record)
    if(key===5&&process.argv.includes('--detail'))console.log(m,record)
 }
 if(p===2)console.log({m,pass:pass.length,stat,keep:ok.length})
 left.push(...ok)
}
console.log({counts,left:left.length})
assert.deepEqual(counts,[4043,157,228,15,1,4])
assert.equal(left.length,4047)
assert.equal(new Set(left).size,left.length)
