// Necessary conditions to extend a 15-vertex incidence graph to a 32-cycle.
// Run beside r24four-opposite.mjs. No 32-cycle matching assumptions outside D.
import assert from 'node:assert/strict'
import {after24 as left} from './r24four-opposite.mjs'

const seq=n=>Array.from({length:n},(_,i)=>i)

const bits=seq(256).map(m=>seq(8).filter(i=>m>>i&1))
function* matchings(A,left=255,j=0){
 if(j===A.length){yield [bits[left][0]];return}
 for(const v of A[j])if(left>>v&1)for(const M of matchings(A,left^(1<<v),j+1))yield [v,...M]
}
function* colors(A,M){
 const ordinary=A.flatMap((block,i)=>block.filter(x=>x!==M[i]).map(x=>[x,i+8]))
 const vals=Array(15).fill(0),stack=[]
 function* rec(j){
   if(j===ordinary.length){yield stack.slice();return}
   const [a,b]=ordinary[j]
   for(const c of [1,2])if(!((vals[a]|vals[b])&c)){
      vals[a]|=c;vals[b]|=c;stack.push([a,b,c])
      yield* rec(j+1)
      vals[a]^=c;vals[b]^=c;stack.pop()
   }
 }
 yield* rec(0)
}
function forest(E,c){
 const d=Array(19).fill(0)
 const p=seq(19)
 function find(x){return p[x]===x?x:find(p[x])}
 for(const [u,v,w] of E)if(w&c){
   if(++d[u]>2||++d[v]>2||find(u)===find(v))return false
   p[find(u)]=find(v)
 }
 return true
}

let caches=new Map()
const ringA=seq(32).map(i=>[(i+1)%32,(i+31)%32])
function chordTest(chords){
 for(const [a,b] of chords)if(![5,9,11,13].includes(Math.min(Math.abs(a-b),32-Math.abs(a-b))))return false
 const k=chords.map(([a,b])=>Math.min(a,b)*32+Math.max(a,b)).sort((a,b)=>a-b).join(',')
 if(caches.has(k))return caches.get(k)
 const g=ringA.map(a=>a.slice())
 for(const [a,b] of chords){
   function ok(x,d,used){
     if(x===b)return ![3,7,15,31].includes(d)
     for(const y of g[x])if(!(used>>y&1)&&!ok(y,d+1,used|1<<y))return false
     return true
   }
   if(!ok(a,0,1<<a)){caches.set(k,false);return false}
   g[a].push(b);g[b].push(a)
 }
 caches.set(k,true)
 return true
}
function compact(M,single,C){
 const D=seq(16).map(t=>[])
 for(const [x,y] of M.map((v,i)=>[v,i+8]).concat(single.filter(s=>s[2]===C))){
   D[x].push(y);D[y].push(x)
 }
 const paths=[]
 for(let start=0;start<8;start++)if(D[start].length===1){
  const l=[start]
  for(;;){const y=D[l.at(-1)].find(w=>w!==l.at(-2));if(y===undefined)break;l.push(y)}
  if(l.at(-1)===15)paths.unshift(l);else paths.push(l)
 }
 return paths
}
function* perms(L,arr=[]){
 if(!L.length){yield arr;return}
 for(let i=0;i<L.length;i++){
  const l=L[i],rem=L.filter((t,j)=>j!==i)
  yield* perms(rem,[...arr,l])
  yield* perms(rem,[...arr,[...l].reverse()])
 }
}
const isW=x=>x>=8
function* scenarios(M,single,C){
 const paths=compact(M,single,C),start=paths[0],rest=paths.slice(1)
 const other=single.filter(s=>s[2]!==C)
 for(const tail of perms(rest)){
   const order=[start,...tail]
   const min=order.map((l,i)=>isW(l.at(-1))===isW(order[(i+1)%order.length][0])?1:2)
   const base=16-min.reduce((a,b)=>a+b)
   const seq=[...start]
   function* place(i,b){
     let end=seq.length
     if(i===order.length-1){
       seq.push(...Array(32-end).fill(-1))
       const ind=Array(16)
       for(let k=0;k<32;k++)if(seq[k]>=0)ind[seq[k]]=k
       const chords=other.map(([a,b])=>[ind[a],ind[b]])
       if(chordTest(chords))yield {seq:[...seq],ind,chords}
       seq.length=end
       return
     }
     for(let g=0;g<=b;g+=2){
       seq.push(...Array(g+min[i]).fill(-1),...order[i+1])
       yield* place(i+1,b-g)
       seq.length=end
     }
   }
   yield* place(0,base)
 }
}

function short(D){
 const A=D.split(' ').map(w=>[...w].map(Number))

 for(const M of matchings(A)){
   const shared=M.map((v,i)=>[v,8+i,3])
   for(const single of colors(A,M)){
     const E=[...shared,...single]
     if(!forest(E,1)||!forest(E,2))continue

     if(scenarios(M,single,1).next().done)continue
     return true
   }
 }
 return false
}

const counts={},survive=[]
for(const row of left){
 const m=row.replaceAll(' ','').length
 if(m<14&&process.argv.includes('--quick')){survive.push(row);continue}
 const ok=short(row),a=counts[m]??=[0,0]
 a[+ok]++
 if(ok)survive.push(row)
 else if(process.argv.includes('--detail'))console.log(m,row)
}
console.log('32-cycle embedding by edges [rejected, undecided]',counts)
console.log('number of retained records',survive.length)
assert.deepEqual([14,15,16].map(m=>counts[m][0]),[5,21,11])
assert.equal(survive.length,3976)
if(process.argv.includes('--remaining'))console.log(JSON.stringify(survive))
export {survive,short}
