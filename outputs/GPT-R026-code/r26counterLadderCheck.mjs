// Verification of a four-edge exterior connection. No dependencies.
import assert from 'node:assert/strict'
function check(m) {
 const k=2*m+8, r=2*k, M=m+2, U=M+1, V=M+4
 // Start with b_i adjacent to w_i and w_(i+1), indices mod k.
 const N=Array.from({length:k},(_,i)=>[i,(i+1)%k])
 const pair=(i,j,w)=>{N[i].push(w);N[j].push(w)}
 for(let t=0;t<m;t++)pair(2+t,k-1-t,k+t)
 N[M].push(V)
 pair(M+1,M+5,k+m)
 pair(M+2,M+4,k+m+1)
 const W=Array.from({length:k+m+2},()=>[])
 N.forEach((l,i)=>l.forEach(j=>W[j].push(i)))
 for(let i=0;i<k;i++){
   assert.equal(new Set(N[i]).size,N[i].length)
   assert.equal(N[i].length,[0,1,M+3].includes(i)?2:3)
   for(let j=0;j<i;j++)assert(N[i].filter(w=>N[j].includes(w)).length<2)
 }
 for(let i=0;i<W.length;i++)assert.equal(W[i].length,i===V?3:2)
 const G=N.map(l=>l.map(i=>k+i)).concat(W),used=G.map(()=>false)
 for(const l of [2,4,6]){
   const black=[]
   for(let i=0;i<l;i++)black.push(i+2)
   for(let i=l-1;i>=0;i--)black.push(k-1-i)
   const white=black.map((z,i)=>N[z].find(j=>N[black[(i+1)%black.length]].includes(j)))
   assert(!white.includes(undefined)&&new Set(white).size===2*l)
 }
 function paths(x,y){
   const c=new Map()
   function go(z,t){
      if(z===y){c.set(t,(c.get(t)??0)+1);return}
      used[z]=true
      for(const j of G[z])if(!used[j])go(j,t+1)
      used[z]=false
   }
   go(x,0);return [...c.keys()].sort((a,b)=>a-b)
 }
 // Black 0 is two-valent. Depart from 0 along the fixed edge to white 0.
 function rings(){
   let count=0
   function go(z,t){
      if(z===0){if(t===2*k)count++;return}
      used[z]=true
      for(const j of G[z])if(!used[j])go(j,t+1)
      used[z]=false
   }
   go(k,1);return count
 }
 assert.equal(rings(),1)
 const p=paths(0,k+U),q=paths(0,k+V),s=paths(k+U,k+V)
 for(const l of [p,q]){
   assert(!l.some(z=>[5,13,r-3].includes(z)))
   assert.deepEqual(l,[...Array.from({length:k/2},(_,i)=>k-3+2*i),r-1])
 }
 assert(s.every(z=>z%4===2))
 assert.deepEqual(s,Array.from({length:k/2},(_,i)=>2+4*i))
 console.log(JSON.stringify({k,r,p,q,s}))
}
for(let m=6;m<=12;m+=2)check(m)

