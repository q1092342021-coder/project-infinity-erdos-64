// Node.js 20+, no dependencies. Check the auxiliary Hamilton parity certificates.
// Local nodes 0,...,16. Outside ports are distinct labels 21,...,55, not assumed
// to represent distinct graph vertices. Repeated use of a single label is joined.
import assert from 'node:assert/strict'
import fs from 'node:fs'
const rows=JSON.parse(fs.readFileSync(new URL(fs.existsSync(new URL('../GPT-R020-code/',import.meta.url))?'../GPT-R020-code/r20p-rfix.json':'../outputs/GPT-R020-code/r20p-rfix.json',import.meta.url),'utf8')).R
const range=n=>Array.from({length:n},(_,i)=>i)
const ring=range(16).map(i=>[i,(i+1)%16])
const sig=E=>E.map(([p,q])=>[Math.min(p,q),Math.max(p,q)]).sort(([a,b],[c,d])=>a-c||b-d)
const ports=i=>i===0?[21,22]:i===16?[39,40]:[i%2?40+i:21+i]
const variants={
  119:[[43,0]], 143:[[45,0]], 142:[[47,47],[47,4],[45,4]]
}
function paths(E,required){
 const adj=range(56).map(()=>[])
 for(const [u,v] of E){
   if(u===v||adj[u].length===2||adj[v].length===2)return
   adj[u].push(v);adj[v].push(u)
 }
 for(let i=0;i<=16;i++)if(adj[i].length===1)return
 if(required.some(i=>adj[i].length!==2))return
 const used=[],dropped=[],pairs=[]
 let left=E.length
 for(let u=21;u<56;u++){
   if(adj[u].length===2){dropped.push(u);continue}
   if(used[u]||adj[u].length!==1)continue
   let v=adj[u][0],p=u
   left--
   while(adj[v].length===2){
     const w=adj[v][0]===p?adj[v][1]:adj[v][0]
     p=v;v=w;left--
   }
   assert(v>16&&v>u)
   pairs.push([u,v]);used[v]=true
 }
 if(left||!pairs.length)return
 return {pairs,dropped}
}
function check(index){
 const {z,a,b,qr,pr,chords,beta1}=rows[index]
 const ys=beta1[0].ys,local=[0,z,...b,16],present=new Set(local)
 assert.equal(beta1.length,1)
 assert.deepEqual(ys,[z-6,z-2])
 assert.deepEqual(a,range(7).map(i=>z-7+i))
 const fixed=[...ring,...chords,...ys.map(x=>[16,x])]
 const internal=fixed.filter(([x,y])=>present.has(x)&&present.has(y))
 const exits=new Map()
 for(const x of local.concat(a.filter(t=>t%2)))if(!chords.flat().includes(x))
   for(const p of ports(x))exits.set(p,x)
 const stubs=[...exits].map(([p,x])=>[x,p])
 const qexit=stubs.filter(([x,p])=>present.has(x))
 const base=[...internal,...qexit]
 assert(qr.every(i=>internal.includes(ring[i])))
 const Q=[...qr.map(i=>ring[i]),...chords,...qexit]
 const trueBoundary=paths(Q,local)
 assert(trueBoundary&&trueBoundary.dropped.length===0)
 const realKey=JSON.stringify(trueBoundary)
 const forest=new Map(),counts=[]
 for(const [extraY,extra1] of variants[index]){
   // First replace the 1-0 edge by 1-extra1 (possibly keep 1-0).
   const E=[...base.filter(([x,y])=>!(x===0&&y===1)),[1,extra1],[16,extraY]]
   for(const x of [16,...b.filter(t=>t%2)])assert.equal(E.filter(e=>e.includes(x)).length,3)
   assert(E.length<30)
   const degree=new Uint8Array(56),occ=[]
   let n=0
   function subset(i){
     if(i===E.length){
       if(local.some(x=>degree[x]!==2))return
       const s=paths(occ,local);if(!s)return
       const k=JSON.stringify(s)
       if(!forest.has(k))forest.set(k,{...s,tally:variants[index].map(()=>0)})
       forest.get(k).tally[counts.length]++
       if(k===realKey)assert.deepEqual(sig(occ),sig(Q))
       n++
       return
     }
     subset(i+1)
     const [x,y]=E[i]
     if(degree[x]===2||degree[y]===2)return
     degree[x]++;degree[y]++;occ.push(E[i]);subset(i+1);occ.pop();degree[x]--;degree[y]--
   }
   subset(0);counts.push(n)
 }
 // Build one physical route forest for each odd class other than Q.
 function witness({pairs,dropped}){
   const M=pairs.flat().map(p=>[exits.get(p),p])
   const target=10+dropped.length-pairs.length
   const need=new Uint8Array(56)
   for(const [x,y] of M){need[x]++;need[y]++}
   const chosen=[]
   function dfs(i){
     if(chosen.length===target){
       if(need.slice(0,17).includes(1))return
       const p=paths([...chosen,...M],[])
       if(p&&JSON.stringify(p.pairs)===JSON.stringify(pairs))return sig(chosen)
       return
     }
     if(fixed.length-i<target-chosen.length)return
     const [x,y]=fixed[i]
     if(need[x]<2&&need[y]<2){
       need[x]++;need[y]++;chosen.push(fixed[i]);const w=dfs(i+1)
       if(w)return w
       chosen.pop();need[x]--;need[y]--
     }
     return dfs(i+1)
   }
   const result=dfs(0)
   assert(result,'Missing route forest '+JSON.stringify({index,pairs,dropped}))
   assert.equal(new Set([...result,...M].flat().filter(x=>x<=16)).size,10+dropped.length)
   return result
 }
 let canceled=0,replaced=0,root=0
 const certificate=[]
 for(const [k,record] of forest){
   const count=record.tally.reduce((a,b)=>a+b)
   if(k===realKey){root+=count;record.kind='Q'}
   else if(!(count%2)){canceled++;record.kind='even'}
   else{replaced++;record.kind='replacement';record.real=witness(record)}
   certificate.push(record)
 }
 assert.equal(root,variants[index].length)
 assert(root%2)
 const summary={index,z,counts,totalClasses:forest.size,canceled,replaced,root}
 console.log(JSON.stringify(summary))
 return {summary,certificate}
}
const out=[119,143,142].map(check)
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(out,null,2)+'\n')
