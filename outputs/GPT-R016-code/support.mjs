// Look for two choices per pair with disjoint supports, all four combinations usable.
import fs from 'node:fs'
import assert from 'node:assert/strict'
const list=fs.readFileSync(new URL('./r16mD.jsonl',import.meta.url),'utf8').trim().split(/\r?\n/).flatMap(s=>JSON.parse(s).data)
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
for(let i=0;i<list.length;i++){
 const {D,blocks}=list[i],p=Math.max(...blocks.flat())+1
 const g=Array.from({length:p+blocks.length},()=>[])
 for(const [j,B] of blocks.entries())for(const x of B){g[x].push(j+p);g[j+p].push(x)}
 for(let k=1;k<4;k++){
   let a=D[0],b=D[k],[c,d]=D.filter(t=>t!==a&&t!==b),res
   for(let K=4;K<=16&&!res;K++)res=search(g,a,b,c,d,K)
   console.log(JSON.stringify({i,k,a,b,c,d,...res}))
 }
}
