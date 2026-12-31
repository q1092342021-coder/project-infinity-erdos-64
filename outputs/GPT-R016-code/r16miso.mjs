import fs from 'node:fs'
import assert from 'node:assert/strict'
function same(A,B){
 if(A.length!==B.length)return false
 const p=A.map(()=>-1),q=B.map(()=>-1)
 function extend(k){
   if(k===A.length){
     for(let x=0;x<A.length;x++)assert.deepEqual(A[x].map(v=>p[v]).sort(),B[p[x]].slice().sort())
     return true
   }
   let x=-1,best=-1
   for(let v=0;v<A.length;v++)if(p[v]<0){
     const score=10*A[v].filter(y=>p[y]>=0).length+Math.abs(A[v].length-3)
     if(score>best){best=score;x=v}
   }
   for(let y=0;y<B.length;y++)if(q[y]<0&&A[x].length===B[y].length){
     if(A[x].some(a=>p[a]>=0&&!B[y].includes(p[a]))||B[y].some(b=>q[b]>=0&&!A[x].includes(q[b])))continue
     p[x]=y;q[y]=x
     if(extend(k+1))return true
     p[x]=q[y]=-1
   }
   return false
 }
 return extend(0)
}
function check(g,n,P,D){
 const counts=Array(17).fill(0),used=g.map(()=>false),tens=g.map(()=>0)
 for(let a=0;a<n;a++){
   const through=Array(n).fill(false)
   function walk(u,t){
     used[u]=true
     if(t===1||t===3||t===7)through[u]=true
     for(const v of g[u]){
       if(v===a&&t>=2){counts[t+1]++;if(t===9)tens[a]++}
       if(!used[v]&&t<15)walk(v,t+1)
     }
     used[u]=false
   }
   walk(a,0)
   if(a<P&&g[a].length!==2)for(let b=P;b<n;b++)if(g[b].length!==2)assert(through[b])
   const T=new Set([a===0?1:0])
   for(const v of T)for(const w of g[v])if(w!==a)T.add(w)
   assert.equal(T.size,n-1)
 }
 for(let l=3;l<=16;l++)counts[l]/=2*l
 assert.equal(counts[4]+counts[8],0)
 const dist=[]
 for(let i=0;i<D.length;i++){
   const queue=[D[i]],levels=g.map(()=>-1);levels[D[i]]=0
   for(const u of queue)for(const v of g[u])if(levels[v]===-1){levels[v]=levels[u]+1;queue.push(v)}
   for(let j=i+1;j<D.length;j++)dist.push(levels[D[j]])
 }
 return {cycles:counts.filter((_,i)=>i>=6&&i%2===0&&i!==8),on43tens:tens.filter(x=>x===86).length,distances:dist.sort((a,b)=>a-b)}
}
for(let A=2;A<=4;A++){
 const src=fs.readFileSync(new URL('./r16m'+(process.argv[2]||'C')+A+'.log',import.meta.url),'utf8').trim().split(/\r?\n/)
 const tail=src.pop()
 assert(tail.startsWith('total A='+A+' '))
 const cls=[],data=[]
 for(const s of src){
   assert(s.startsWith('0 '))
   const blocks=JSON.parse(s.slice(2))
   const P=Math.max(...blocks.flat())+1,n=P+blocks.length
   assert.equal(n,[0,0,36,39,40][A])
   const g=Array.from({length:n},()=>[])
   for(const [j,V] of blocks.entries()){
     assert.equal(new Set(V).size,V.length)
     for(const x of V){g[x].push(j+P);g[j+P].push(x)}
   }
   assert(g.every(V=>V.length>=2))
   const D=g.flatMap((v,x)=>v.length===2?[x]:[])
   assert.equal(D.length,4)
   assert.equal(Math.max(D.filter(v=>v<P).length,D.filter(v=>v>=P).length),A)
   const i=cls.findIndex(B=>same(g,B))
   if(i>=0)data[i].branches++
   else{
     const high=g.flatMap((v,x)=>v.length>3?[[x,v.length]]:[])
     cls.push(g)
     data.push({branches:1,D,high,...check(g,n,P,D),blocks})
   }
 }
 assert.equal(new Set(data.map(r=>JSON.stringify([r.cycles,r.on43tens]))).size,cls.length)
 console.log(JSON.stringify({A,tail,total:src.length,classes:cls.length,data}))
}
