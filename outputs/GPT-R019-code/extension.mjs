// Test possible Q-only edges on two explicitly stored projected graphs.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const report=JSON.parse(readFileSync(new URL('project.log',import.meta.url),'utf8').replace(/^\uFEFF/,''))
function test({s,t,seq,z}){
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
 for(const j of L){
   link(i,j)
   if(rows.every(([x,N])=>x===i||x===j||options(x,N).length>0))pass++
   G[i].delete(j);G[j].delete(i)
 }
 return {...stats,pass}
}
for(const rec of report.status){
 const rows=rec.examples.map(test)
 assert.equal(rows.length,384)
 const cut0=rows.filter(v=>v.min===0).length
 const cut1=rows.filter(v=>v.min>0&&v.pass===0).length
 const live=rows.filter(v=>v.pass>0).length
 console.log(JSON.stringify({shortIsR:rec.shortIsR,cut0,cut1,live,first:rows[0],example:live>0?rows.findIndex(x=>x.pass):null}))
}
