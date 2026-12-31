// r17Windows.mjs
import assert from 'node:assert/strict'
const count = []
for(const overlap of [0,1,2]){
 const graph=Array.from({length:110},()=>new Set()),stack=[]
 const on=new Uint8Array(graph.length)
 function dfs(x,t,r) {
   if(r===1)return graph[x].has(t)
   on[x]=1
   for(const y of graph[x])if(!on[y]&&y!==t&&dfs(y,t,r-1)){on[x]=0;return true}
   on[x]=0;return false
 }
 function edge(x,y) {
   if(graph[x].has(y))return true
   if(dfs(x,y,3)||dfs(x,y,7)||dfs(x,y,15))return false
   graph[x].add(y);graph[y].add(x);stack.push([x,y]);return true
 }
 function undo(l){while(stack.length>l){const [x,y]=stack.pop();graph[x].delete(y);graph[y].delete(x)}}
 // a 0, b0,b1 1,2, v 3, p 4..5, q 6..9, z 10..19, w 20..29, s 30..39, directions 40+.
 const P=[4,5],Q=[overlap?4:6,7,overlap===2?5:8,9]
 assert(edge(1,3)&&edge(2,3))
 P.forEach(p=>assert(edge(0,p)));Q.forEach((q,j)=>assert(edge(1+(j>>1),q)))
 const seq=[], c=[], sample=[]
 function go(i,h){
   c[i]=(c[i]||0)+1
   if(!sample[i])sample[i]=seq.slice()
   if(i>=8)return
   const d=stack.length
   if((i===0||edge(9+i,20+i)&&edge(20+i,10+i))&&edge(10+i,30+i)){
    for(const p of P) for(let l=40;l<=h;l++){
     const e=stack.length
     if(edge(p,l)&&edge(l,30+i)){
      const f=stack.length, hl=h+(l===h)
      for(const q of Q)if(q!==p)for(let r=40;r<=hl;r++)if(r!==l){
       if(edge(q,r)&&edge(r,30+i)){
        seq.push([p,l,q,r])
        go(i+1,hl+(r===hl))
        seq.pop()
       }
       undo(f)
      }
     }
     undo(e)
    }
   }
   undo(d)
 }
 go(0,40)
 console.log(JSON.stringify({overlap,c,last:sample.at(-1)}));count.push(c)
}
