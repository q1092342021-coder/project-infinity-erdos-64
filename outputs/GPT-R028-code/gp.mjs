import assert from 'node:assert/strict'
function GP(n){
const adj=Array.from({length:2*n},()=>[])
for(let i=0;i<n;i++)for(const [u,v] of [[i,(i+1)%n],[i,n+i],[n+i,n+(i+2)%n]]){adj[u].push(v);adj[v].push(u)}
for(const cut of [0,n]){
  const path=[1],seen=new Set([1,cut])
  let count=0,ex
  function rec(x){
     if(path.length===2*n-1){if(adj[x].includes(1)){count++;ex=[...path]}return}
     for(const a of adj[x])if(!seen.has(a)){
        path.push(a);seen.add(a);rec(a);seen.delete(a);path.pop()
     }
  }
  rec(1)
  assert.equal(count/2, n===9?(cut===0?3:5):13)
  assert.equal(new Set([cut,...ex]).size,2*n)
  for(let i=0;i<ex.length;i++)assert(adj[ex[i]].includes(ex[(i+1)%ex.length]))
  console.log({n,cut,count:count/2,ex})
}
}
GP(9);GP(15)
