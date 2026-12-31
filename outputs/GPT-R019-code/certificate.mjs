// Stand-alone check of the 768 rejection trees. This checker does not
// call the generator or use its candidate sets, traversal order or scores.
import fs from 'node:fs'
import assert from 'node:assert/strict'
function readJSON(name){return JSON.parse(fs.readFileSync(new URL(name,import.meta.url),'utf8').replace(/^\uFEFF/,''))}
const trees=readJSON('rejection.json'),report=readJSON('project.log')
const count=[0,0,0,0],cuts=[0,0,0,0],cost=[3,7,15,31,63,127]
let k=0
function verify({s,t,seq},root){
 const graph=Array.from({length:136},()=>[])
 const side=new Int8Array(136).fill(-1)
 let id=10
 function join(x,y){graph[x].push(y);graph[y].push(x)}
 for(const [S,L] of [[[0,1,2,3,4,5,6,7,8,9],s],[seq,t]]){
   const path=[0]
   for(let i=1;i<10;i++){
     if(i%2)for(let j=1;j<L[(i-1)/2];j++)path.push(id++)
     path.push(S[i])
   }
   assert.equal(new Set(path).size,path.length)
   for(const [i,x] of path.entries()){
      if(side[x]<0)side[x]=i&1
      assert.equal(side[x],i&1)
      if(i>0&&!graph[x].includes(path[i-1]))join(x,path[i-1])
   }
 }
 assert.equal(id,136)
 assert.equal(graph[0].length,2);assert.equal(graph[9].length,2)
 for(let x=1;x<=8;x++)assert.equal(graph[x].length,3)
 for(let x=10;x<136;x++)assert.equal(graph[x].length,2)
 const mark=new Uint8Array(136)
 function audit(node,d){
   assert(d<=3 && node.length%2===1)
   const x=node[0];assert(x>=10 && x<136 && graph[x].length===2)
   count[d]++
   if(node.length===1)cuts[d]++
   // Compute exactly which targets are impossible. The 0-9 link is
   // implicit. All other edges cost 1, including the proposed x-y.
   const reject=new Uint8Array(136)
   function walk(v,dist){
      if(cost.includes(dist))reject[v]=1
      mark[v]=1
      if(dist<127)for(const u of graph[v])if(mark[u]===0)walk(u,dist+1)
      if((v===0||v===9)&&!mark[9-v])walk(9-v,dist)
      mark[v]=0
   }
   walk(x,0)
   const slots=new Map()
   for(let i=1;i<node.length;i+=2){
      assert(!slots.has(node[i]))
      slots.set(node[i],node[i+1])
   }
   for(let y=10;y<136;y++){
      if(side[y]===side[x]||graph[x].includes(y)||reject[y])continue
      assert(slots.has(y))
      join(x,y);audit(slots.get(y),d+1)
      assert.equal(graph[x].pop(),y);assert.equal(graph[y].pop(),x)
      slots.delete(y)
   }
   assert.equal(slots.size,0)
 }
 audit(root,0)
}
for(const mode of report.status){
 assert.equal(new Set(mode.examples.map(x=>x.seq.join(','))).size,384)
 for(const sample of mode.examples)verify(sample,trees[k++])
}
assert.equal(k,768);assert.equal(k,trees.length)
console.log(JSON.stringify({k,count,cuts}))
