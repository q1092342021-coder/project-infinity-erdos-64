// node work/r17mcert.mjs [list of log files] 
import fs from 'node:fs'
import assert from 'node:assert/strict'
function paths(g,a,b,c,d,K) {
 const out=Array.from({length:K+1},()=>[]),used=g.map(()=>false),P=[]
 function walk(u,bits){
   if(u===c||u===d||used[u])return
   used[u]=true; P.push(u);bits|=1n<<BigInt(u)
   if(u===b)out[P.length-1].push({bits,p:[...P]})
   else if(P.length<=K)for(const v of g[u])walk(v,bits)
   used[u]=false;P.pop()
 }
 walk(a,0n);return out
}
function search(g,a,b,c,d,K){
 let A=paths(g,a,b,c,d,K),B=paths(g,c,d,a,b,K)
 for(let i=1;i<=K-2;i++)for(const x of A[i])for(const y of A[i+2]){
   const s=x.bits|y.bits;
   for(let j=1;j<=K-2;j++){
     const z=B[j].find(r=>!(s&r.bits));
     if(z){const w=B[j+2].find(r=>!(s&r.bits));if(w)return {K,P:[x.p,y.p],Q:[z.p,w.p]}}
   }
 }
}

function verifySupport(g,A,B,P){
 assert.equal(P.length,2);assert.equal(P[1].length-P[0].length,2)
 for(const path of P){
   assert.equal(path[0],A);assert.equal(path.at(-1),B)
   assert.equal(new Set(path).size,path.length)
   for(let i=1;i<path.length;i++)assert(g[path[i-1]].includes(path[i]))
 }
 return new Set(P.flat())
}
function certify(rows,n,A){
 let seen=0
 const histogram={}
 for(const row of rows){
   if(row.startsWith('total')||row.startsWith('P='))continue
   const make=row.match(/^\d+ (\[.*\])$/); assert(make)
   const blocks=JSON.parse(make[1]),p=n-blocks.length
   const g=Array.from({length:n},()=>[])
   for(const [j,B] of blocks.entries())for(const x of B){assert(x<p);g[x].push(j+p);g[j+p].push(x)}
   const D=g.map((L,i)=>L.length===2?i:-1).filter(x=>x>=0)
   assert.equal(D.length,4)
   const a=D.filter(x=>x<p).length
   assert.equal(Math.max(a,4-a),A)
   for(const [u,L] of g.entries()){
     assert.equal(new Set(L).size,L.length)
     assert(L.length>=2)
     if(L.length!==3)for(const v of L)assert.equal(g[v].length,3)
   }
   const used=g.map(()=>false)
   function walk(s,u,h){
     used[u]=true
     for(const v of g[u]){
       if(v===s)assert(h!==3&&h!==7)
       if(v>s&&!used[v]&&h<7)walk(s,v,h+1)
     }
     used[u]=false
   }
   for(let s=0;s<n;s++)walk(s,s,0)
   for(let k=1;k<4;k++){
     const a=D[0],b=D[k],[c,d]=D.filter(t=>t!==a&&t!==b)
     let res
     for(let K=8;K<=18&&!res;K+=2)res=search(g,a,b,c,d,K)
     assert(res,JSON.stringify({n,seen,k,D,blocks}))
     const A=verifySupport(g,a,b,res.P),B=verifySupport(g,c,d,res.Q)
     for(const v of A)assert(!B.has(v))
     histogram[res.K]=(histogram[res.K]||0)+1
   }
   seen++
 }
 return {seen,histogram}
}
for(const path of process.argv.slice(2)){
 const lines=fs.readFileSync(path,'utf8').trim().split(/\r?\n/)
 let rows=[],last,seen=0,calls=0,branches=0
 const histogram={}
 for(const row of lines){
   if(!row.startsWith('total ')){rows.push(row);continue}
   const match=row.match(/^total A=(\d+) n=(\d+) mode=31 rows=(\d+) calls=(\d+) time=/)
   assert(match)
   const [A,n,m,c]=match.slice(1).map(Number)
   if(last)assert.equal(n,last+1)
   last=n
   const counts=rows.filter(r=>r.startsWith('P=')).map(r=>Number(r.match(/calls=(\d+)$/)[1]))
   assert.equal(counts.length,m)
   assert.equal(counts.reduce((x,y)=>x+y,0),c)
   const summary=certify(rows,n,A)
   seen+=summary.seen;calls+=c;branches+=m
   for(const [k,num] of Object.entries(summary.histogram))histogram[k]=(histogram[k]||0)+num
   rows=[]
 }
 assert(last&&rows.length===0)
 console.log(JSON.stringify({path,branches,calls,seen,histogram}))
}

