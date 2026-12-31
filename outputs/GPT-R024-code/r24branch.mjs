// Direct count over odd-degree bipartite incidence matrices.
// Edge parity vectors use at most 4*6=24 bits. Node.js 24.
import assert from 'node:assert/strict'
function check(n,extra){
 const w=n+extra
 const seq=n=>Array.from({length:n},(_,i)=>i)
 const white=seq(w),black=seq(n)
 const pairs=white.flatMap(i=>white.filter(j=>j>i).map(j=>[i,j]))
 const id=(a,b)=>pairs.findIndex(([i,j])=>i===a&&j===b||i===b&&j===a)
 const triples=extra===1?[]:pairs.flatMap(([i,j],ab)=>white.filter(k=>k>j).map(k=>[ab,id(i,k),id(j,k)]))
 const odd=seq(1<<w).filter(m=>white.reduce((s,j)=>s^(m>>j&1),0))
 const size=odd.length**n, out=new Int32Array(size*pairs.length)
 const rows=Array.from({length:n},(_,i)=>pairs.map(([x,y])=>odd.flatMap((mask,j)=>((mask>>x&1)&&(mask>>y&1))?[j*odd.length**i]:[])))
 const signs=new Int32Array(size)
 for(let j=0;j<size;j++)for(let k=0,s=j;k<n;k++,s=Math.floor(s/odd.length))signs[j]^=odd[s%odd.length]
 function* lists(xs,k){
   if(!k){yield [];return}
   for(const x of xs)for(const tail of lists(xs.filter(y=>y!==x),k-1))yield [x,...tail]
 }
 // Each cycle or path is represented once. Enumerate all odd-row matrices containing it.
 for(const open of [false,true])for(const B of lists(black,n)){
   if(!open&&B[0]!==0)continue
   for(const W of lists(white,n+(open?1:0))){
     if(W[0]>=(open?W.at(-1):W[1]))continue
     const omitted=white.filter(x=>!W.includes(x))
     const mask=a=>a.reduce((s,x)=>s|(1<<x),0)
     const affected=open?[[id(W[0],W.at(-1)),mask(omitted)]]:
         extra===1?pairs.flatMap((p,j)=>p.includes(omitted[0])?[[j,0]]:[]):
         pairs.flatMap((p,j)=>p.every(x=>omitted.includes(x))?[[j,mask(omitted.filter(x=>!p.includes(x)))]]:[])
     const need=black.map(j=>[W[j],W[(j+1)%W.length]])
     const factors=B.map((b,i)=>rows[b][id(...need[i])])
     let edges=0
     for(const [j,b] of B.entries()) for(const x of need[j]) edges|=1<<(b*w+x)
     function add(r,g){
        if(r<n){for(const delta of factors[r])add(r+1,g+delta);return}
        const offset=g*pairs.length
        for(const [i,forbidden] of affected)if(!(signs[g]&forbidden))out[offset+i]^=edges
     }
     add(0,0)
   }
 }
 let vectors=0,nonzero=0
 for(let i=0;i<out.length;i+=pairs.length){
    if(extra===1){
       for(let j=0;j<pairs.length;j++)assert.equal(out[i+j],0)
       vectors+=pairs.length
    }else{
       for(const [a,b,c] of triples)assert.equal(out[i+a]^out[i+b]^out[i+c],0)
       vectors+=triples.length
       if(out[i])nonzero++
    }
 }
 return {n,w,size,vectors,nonzero}
}
for(let n=2;n<=4;n++)for(const extra of n<4?[1,2,3,4]:[1,2])console.log(check(n,extra))
