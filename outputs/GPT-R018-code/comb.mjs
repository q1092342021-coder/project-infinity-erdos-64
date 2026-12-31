// Generate the two-hub examples. Enumerate simple cycles once by their least
// vertex and direction, and simple endpoint paths once starting from u.
import assert from 'node:assert/strict'
const dyadic=x=>x>=4 && (x&(x-1))===0
function test(l,sign){
 const [a,p,c,h,b,r,t]=Array.from({length:7},(_,i)=>l+i+1)
 const P=Array.from({length:l+1},(_,i)=>i)
 const Q=P.slice();Q[3]=r;Q[4]=t
 const adj=Array.from({length:l+8},()=>new Set())
 const id=(u,v)=>Math.min(u,v)*adj.length+Math.max(u,v)
 const cover=new Set()
 function add(path){
   assert.equal(new Set(path).size,path.length)
   for(let i=1;i<path.length;i++){
     const u=path[i-1],v=path[i];adj[u].add(v);adj[v].add(u)
   }
 }
 add(P);add(Q)
 for(let i=8;i<l;i+=8)add([0,a,p,c,i,i+sign,h,b,l])
 const both=new Set(P.filter(x=>Q.includes(x)))
 assert.deepEqual(P.filter(v=>both.has(v)),Q.filter(v=>both.has(v)))
 const color=[...P.map(i=>i%2),1,0,1,0,1,1,0]
 for(const [i,ns] of adj.entries())for(const v of ns)assert.notEqual(color[i],color[v])
 const min=Math.min(...adj.map(a=>a.size))
 assert.equal(min,2)
 const used=Array(adj.length).fill(false),stack=[]
 const cycles={},paths={}
 function dfs(s,u,cycle){
   used[u]=true;stack.push(u)
   const d=stack.length
   if(!cycle&&u===l){
     if(dyadic(d-1)){
       paths[d-1]=(paths[d-1]??0)+1
       if(d-1<=8||[P,Q].some(R=>R.length===d&&R.every((v,i)=>v===stack[i]))){
         for(let j=1;j<d;j++)cover.add(id(stack[j-1],stack[j]))
       }
     }
   }else for(const v of adj[u]){
      if(cycle&&v===s&&d>=3&&stack[1]<u)cycles[d]=(cycles[d]??0)+1
      if(!used[v]&&(!cycle||v>s))dfs(s,v,cycle)
   }
   used[u]=false;stack.pop()
 }
 for(const s of adj.keys())dfs(s,s,true)
 dfs(0,0,false)
 const edges=adj.reduce((s,a)=>s+a.size,0)/2
 assert.equal(cover.size,edges)
 const powers=Object.keys(cycles).map(Number).filter(dyadic)
 if(sign===-1)assert.deepEqual(powers,[])
 else assert.ok(cycles[l]>0)
 assert.ok(paths[l]>=2)
 console.log(JSON.stringify({l,sign,vertices:adj.length,edges,min,covered:cover.size,cycles:Object.values(cycles).reduce((s,c)=>s+c,0),powers,paths}))
}
for(const l of [16,32,64,128]){
 test(l,-1)
 if(l>=32)test(l,1)
}
