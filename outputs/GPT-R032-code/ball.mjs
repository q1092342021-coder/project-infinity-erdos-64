// Vertices within distance three of a 32-cycle. Input is generated in memory.
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
const lines=execFileSync(process.execPath,[fileURLToPath(new URL('short.mjs',import.meta.url)),'--emit'],{encoding:'utf8'}).trim().split('\n')
const base=JSON.parse(lines.pop())
const rows=lines.map(line=>JSON.parse(line))
assert.equal(rows.length,134)
const bit=i=>1<<i
const hist={},spec=[0,0,0],unique=[0,0,0]
let min=1000
for(const edges of rows){
 const G=Array.from({length:32},(_,i)=>[(i+31)%32,(i+1)%32])
 for(const [x,y] of edges){G[x].push(y);G[y].push(x)}
 const free=G.flatMap((a,i)=>a.length===2?[i]:[])
 const route=Array.from({length:32},()=>new Int32Array(32))
 for(let i=0;i<32;i++){
   function dfs(v,d,seen){
     route[i][v]|=bit(d)
     if(d===31)return
     for(const w of G[v])if(!(seen&bit(w)))dfs(w,d+1,seen|bit(w))
   }
   dfs(i,0,bit(i))
 }
 // A 32-cycle other than the perimeter would use a chord. Remove that
 // chord to obtain a 31-path between its ends. Conversely such a simple
 // path cannot itself use the chord.
 const single=edges.every(([x,y])=>!(route[x][y]&bit(31)))
 const regular=G.every(a=>a.length<=4)&&G.filter(a=>a.length===4).length<=1
 const possible=(x,y,d,limit)=>{
   if((x+y+d)%2)return false
   for(let k=4;k<=limit;k*=2)if(k>d&&(route[x][y]&bit(k-d)))return false
   return true
 }
 if(single&&regular){
   let fives=0
   for(let i of free)for(let j of free)if(j>i){
     for(const d of [2,3,4,6])assert(!possible(i,j,d,32))
     if(possible(i,j,5,32))fives++
   }
   assert(fives<=1)
   spec[free.length-18]++
   unique[fives]++
 }
 // General bipartite case. 32 need not be unique.
 const q=new Uint8Array(32),excluded=new Set(),paired=new Set(),six=new Int32Array(32)
 let four=0
 for(let i of free){
   for(let j=0;j<32;j++)if(possible(i,j,3,16))q[i]++
   for(let j of free)if(i<j){
     assert(!possible(i,j,2,16))
     if(possible(i,j,3,16)){paired.add(i);paired.add(j)}
     if(possible(i,j,4,16))four++
     if([3,4,5].some(d=>possible(i,j,d,16))){excluded.add(i);excluded.add(j)}
     if(possible(i,j,6,16)){six[i]|=bit(j);six[j]|=bit(i)}
   }
 }
 function weight(M){
   let sum=0
   while(M){
     const i=31-Math.clz32(M&-M)
     M&=M-1
     if(!(M&six[i]))sum+=4-q[i]
     else return sum+Math.max(4-q[i]+weight(M&~six[i]),weight(M))
   }
   return sum
 }
 const pool=free.filter(i=>!excluded.has(i)&&q[i]<4)
 const extra=weight(pool.reduce((m,i)=>m|bit(i),0))
 const bound=32+3*free.length-paired.size-four+extra
 min=Math.min(bound,min)
 hist[bound]=(hist[bound]??0)+1
}
assert.equal(min,108)
assert.equal(spec[0]+spec[1],108)
console.log(JSON.stringify({base,min,hist,spec,unique}))
