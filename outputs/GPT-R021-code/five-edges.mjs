// Apply the no-six-cycle result only when all three omitted whites are cubic.
import fs from 'node:fs'
import assert from 'node:assert/strict'
const read=name=>JSON.parse(fs.readFileSync(new URL('../GPT-R020-code/'+name+'.json',import.meta.url),'utf8'))
const {R}=read('r20p-rfix'),{P}=read('r20p-pfix'),cert=read('rewrite')
const ring=Array.from({length:16},(_,i)=>[i,(i+1)%16])
function examine(row,s,cubic) {
 const inside=ring.concat(row.chords).filter(e=>e.every(x=>s.includes(x)))
 const d=x=>inside.filter(pair=>pair.includes(x)).length
 if(!cubic){
   assert(inside.length<=5)
   return 'PQ'
 }
 const parts=[],visited=new Set()
 for (const root of s)if(!visited.has(root)){
   let count=0
   const flood=x=>{
     if(visited.has(x))return
     visited.add(x);count++
     for (const pair of inside)if(pair.includes(x))flood(pair.find(y=>y!==x))
   }
   flood(root);parts.push(count)
 }
 parts.sort((a,b)=>b-a)
 const b=s.filter(x=>x%2).map(d).sort().join('')
 const w=s.filter(x=>!(x%2)).map(d).sort().join('')
 assert(inside.length>=5)
 if(inside.length!==5 || parts.length!==2){
   if(parts.length===1&&inside.length===6){
     assert.equal(b+w,'1122222')
     return 'path7'
   }
   return 'cycle'
 }
 assert.equal(w,'122')
 const name={'0122:61':'path6','1112:52':'path5','1112:43':'path4','0113:61':'fork6'}[b+':'+parts.join('')]
 assert(name)
 return name
}
for(const name of ['P','R0']){
 const stats={cycle:[],path7:[],kept:[]},histogram={}
 for(const {i,name:key,a,b,bridge} of cert){
    if(key!==name||bridge||!a.survive.length||!b.survive.length)continue
    const row=(name==='P'?P:R)[i]
    const pair=[examine(row,row.a,true),examine(row,row.b,name!=='P')].sort()
    const status=pair.includes('cycle')?'cycle':pair.includes('path7')?'path7':'kept'
    stats[status].push(i)
    if(status==='kept') (histogram[pair.join('+')]??=[]).push(i)
 }
 console.log(name,'cycles',stats.cycle.length,'path7',stats.path7,'kept',stats.kept.length)
 const totals=Object.fromEntries(Object.entries(histogram).map(([k,a])=>[k,a.length]))
 console.log(totals)
 if(process.argv.includes('--detail'))console.log(histogram)
 assert.deepEqual(Object.values(stats).map(xs=>xs.length),name==='P'?[10,6,51]:[36,31,60])
}
