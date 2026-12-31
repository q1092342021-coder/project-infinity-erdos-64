import assert from 'node:assert/strict'
function strip(n,cut){
 const adj=Array.from({length:2*n},()=>[])
 for(let i=0;i<n;i++)for(const [u,v] of [[i,(i+1)%n],[i,n+i],[n+i,n+(i+2)%n]].filter(([u,v])=>u<v)){adj[u].push(v);adj[v].push(u)}
 const Q=new Map()
 for(let i=0;i<2*n;i++)if(i!==cut){
   function grow(x,used,path){
      for(const a of adj[x]){
         if(a===i&&path.length>2)Q.set(used,path)
         if(a>i&&a!==cut&&!(used>>a&1))grow(a,used|1<<a,path.concat(a))
      }
   }
   grow(i,1<<i,[i])
 }
 const lines=[...Q.values()].sort((a,b)=>a.length-b.length)
 const k=2*n,nbr=adj.map((_,i)=>lines.filter(L=>L.includes(i)))
 const lo=[1,2,4,6],hi=[1,3,7,15]
 let nodes=0,fail=0
 const X=Array(k).fill(-1)
 function solve(todo){
    nodes++
    if(!todo.length){console.log(X);return true}
    let score=-1,t=-1
    for(const x of todo){
       const w=nbr[x].slice(0,30).reduce((p,L)=>p+3**-L.filter(i=>X[i]<0).length,0)
       if(w>score){score=w;t=x}
    }
    const rest=todo.filter(x=>x!==t)
    for(let j=0;j<4;j++){
       X[t]=j
       let good=true
       for(const C of nbr[t]){
          let l=0,h=0
          for(const v of C){
            const u=X[v]
            if(u===-1){l=-1;break}
            l+=lo[u];h+=hi[u]
          }
          if(l>0&&2**Math.ceil(Math.log2(l))<=h){good=false;break}
       }
       if(good&&solve(rest))return true
       if(nodes>1e6)throw Error('nodes')
    }
    X[t]=-1;return false
 }
 assert.equal(lines.length,26)
 assert.equal(solve(adj.map((_,i)=>i)),false)
 console.log('Passed strip search',lines.length,nodes)
}
strip(7,-1)
