// No bit masks. Start with an ordinary cycle and the indicated extra
// edges, subdivide once and label the vertices of the original graph black.
import assert from 'node:assert/strict'
function check(k,S,extra){
 const adj=Array.from({length:k},()=>[])
 const links=new Set()
 function link(x,z){
    const key=[x,z].sort((a,b)=>a-b).join('-')
    assert(x!==z&&!links.has(key))
    links.add(key)
    adj[x].push(z);adj[z].push(x)
 }
 for(let i=0;i<k;i++)link(i,(i+1)%k)
 for(const [x,z] of extra)link(x,z)
 for(let i=0;i<k;i++)assert.equal(adj[i].length%2,Number(i!==0&&!S.includes(i)))
 const seen=new Set()
 let cycles=0,star=0
 function walk(v,first){
    seen.add(v)
    if(seen.size===k){
       if(first===0&&adj[v].includes(0))cycles++
       if(S.includes(first)&&S.includes(v))star++
    }else for(const w of adj[v])if(!seen.has(w))walk(w,first)
    seen.delete(v)
 }
 for(const v of [0,...S])walk(v,v)
 assert.equal(cycles,2)
 assert.equal(star,0)
 // After subdivision, all whites are even. A path omitting black 0
 // and terminating in a cycle white i is a path on the other k-1
 // black vertices, followed by half an unused edge i. All but at most
 // one of the white neighbours of black 0 are necessarily omitted.
 const ways=Array(k).fill(0)
 seen.add(0)
 function path(v,prev){
   seen.add(v)
   if(seen.size===k){
     if(prev!==(v+k-1)%k)ways[(v+k-1)%k]++
     if(prev!==(v+1)%k)ways[v]++
   }else for(const w of adj[v])if(!seen.has(w))path(w,v)
   seen.delete(v)
 }
 for(const v of S)path(v,-1)
 assert(ways.every(t=>t%2))
 console.log(JSON.stringify({k,S,degree:adj[0].length,cycles:cycles/2,star:star/2,ways}))
}
check(10,[2,5,8],[[1,6],[3,7],[4,9]])
check(14,[6],[[0,10],[0,4],[1,13],[2,8],[3,11],[5,12],[7,9]])
