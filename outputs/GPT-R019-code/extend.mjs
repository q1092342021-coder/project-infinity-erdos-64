// Test possible Q-only edges on two explicitly stored projected graphs.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const report=JSON.parse(readFileSync(new URL('project.log',import.meta.url),'utf8').replace(/^\uFEFF/,''))
const certificates=[]
function test({s,t,seq,z}){
 const root=[]
 certificates.push(root)
 const G=Array.from({length:136},()=>new Set())
 let fresh=10
 const colors=Array(G.length).fill(-1)
 function link(u,v){G[u].add(v);G[v].add(u)}
 function make(order,l){
    const path=[0]
    for(let i=0;i<5;i++){
      for(let j=1;j<l[i];j++)path.push(fresh++)
      path.push(order[2*i+1]);if(i<4)path.push(order[2*i+2])
    }
    for(const [j,u] of path.entries()){
      if(colors[u]>=0)assert.equal(colors[u],j%2)
      colors[u]=j%2
      if(j>0)link(path[j-1],u)
    }
    return path
 }
 const A=make([0,1,2,3,4,5,6,7,8,9],s),B=make(seq,t)
 assert.equal(fresh,136)
 const free=G.map((_,i)=>i).filter(i=>i>=10)
 assert(free.every(i=>G[i].size===2))
 link(0,9)
 // While growing a simple path from a chosen start, mark all destinations
 // that would close a forbidden cycle on adding one edge. The link costs zero.
 const seen=new Uint8Array(136)
 function options(i,candidates){
   const ok=new Set(candidates.filter(j=>!G[i].has(j)&&colors[i]!==colors[j]))
   function dfs(u,d){
     if(d===3||d===7||d===15||d===31||d===63||d===127)ok.delete(u)
     if(d>127||!ok.size)return
     seen[u]=1
     for(const v of G[u])if(!seen[v])dfs(v,d+Number(!((u===0&&v===9)||(u===9&&v===0))))
     seen[u]=0
   }
   dfs(i,0)
   return [...ok]
 }
 const rows=free.map(i=>[i,options(i,free)])
 rows.sort((x,y)=>x[1].length-y[1].length)
 const candidates=rows.reduce((s,x)=>s+x[1].length,0)/2
 const stats={min:rows[0][1].length,vertex:rows[0][0],max:rows.at(-1)[1].length,candidates}
 const [i,L]=rows[0]
 let pass=0
 // An uncovered vertex needs at least one further edge. Candidate partners
 // may already be covered: the recursion deliberately relaxes degrees.
 function depth(prev,left,node){
   if(left===0)return 0
   const next=[]
   for(const [x,N] of prev){
      if(G[x].size>2)continue
      const live=options(x,N)
      if(live.length===0){node.push(x);return 0}
      next.push([x,live])
   }
   next.sort((a,b)=>a[1].length-b[1].length)
   if(left===1)return 1
   const [x,live]=next[0]
   node.push(x)
   let best=0
   for(const y of live){
      link(x,y)
      const child=[];node.push(y,child)
      const steps=depth(next,left-1,child)
      G[x].delete(y);G[y].delete(x)
      best=Math.max(best,steps)
      if(best===left-1)break
   }
   return best+1
 }
 root.push(i)
 let status=0
 for(const j of L){
   link(i,j)
   const child=[];root.push(j,child)
   const left=depth(rows,4,child)
   if(left>0)pass++
   status=Math.max(status,left)
   G[i].delete(j);G[j].delete(i)
 }
 return {...stats,pass,status}
}
for(const rec of report.status){
 const rows=rec.examples.map(test)
 assert.equal(rows.length,384)
 const cut0=rows.filter(v=>v.min===0).length
 const cut1=rows.filter(v=>v.min>0&&v.pass===0).length
 const levels=[1,2,3,4].map(n=>rows.filter(v=>v.status===n).length)
 const live=rows.filter(v=>v.status===4).length
 console.log(JSON.stringify({shortIsR:rec.shortIsR,cut0,cut1,levels,live,first:rows[0],example:live>0?rows.findIndex(x=>x.status===4):null}))
}
assert.equal(certificates.length,768)
console.log(JSON.stringify(certificates))
