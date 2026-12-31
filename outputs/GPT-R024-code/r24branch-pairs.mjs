import assert from 'node:assert/strict'
const k=8,n=2*k,white=i=>i*2+1,black=i=>i*2
const g=Array.from({length:n+k},(_,i)=>i<n?[(i+1)%n,(i+n-1)%n]:[])
const R=Array.from({length:k},(_,i)=>i)
const vis=Array(3*k).fill(false)
function safe(x,y){
 function walk(a,s){
   if(a===y)return s!==3&&s!==7
   if(s>=7)return true
   vis[a]=true
   for(const b of g[a])if(!vis[b]&&!walk(b,s+1)){vis[a]=false;return false}
   vis[a]=false;return true
 }
 return walk(x,0)
}
const Q=[0],used=new Set(Q),counts={},examples={}
let total=0
function enter(x,y,b,depth){
 if(used.has(y))return

 const take=(u,v,fn)=>{
   if(g[u].includes(v)){fn();return}
   if(!safe(u,v))return
   g[u].push(v);g[v].push(u);fn();g[u].pop();g[v].pop()
 }
 take(x,y,()=>take(b,y,()=>{
   used.add(y);used.add(b);Q.push(y,b)
   if(depth===k){
      if(Q[1]<Q.at(-2))finish()
   }else grow(b,depth+1)
   Q.pop();Q.pop();used.delete(y);if(b!==0)used.delete(b)
 }))
}
function grow(x,depth){
 for(const b of depth===k?[0]:R.map(black).filter(v=>!used.has(v))){
   const pivot=g[x].find(y=>g[b].includes(y))
   if(pivot!==undefined){enter(x,pivot,b,depth);continue}
   if(Math.abs(x-b)%4===0)enter(x,n+depth-1,b,depth)
   for(const y of R.map(white))enter(x,y,b,depth)
 }
}
function finish(){
 total++
 let cycles=0
 function walk(x,d){
   if(d===n-1){if(g[x].includes(0))cycles++;return}
   for(const y of g[x])if(!vis[y]){vis[y]=true;walk(y,d+1);vis[y]=false}
 }
 vis[0]=true;walk(0,0);vis[0]=false
 if(cycles!==4)return
 const key=R.map(black).map(i=>g[i].length).sort().join('')
 counts[key]=(counts[key]||0)+1
 examples[key]??=Q.slice()
}
grow(0,1)
console.log(total,counts,examples)
assert.equal(total,33)
assert.deepEqual(counts,{'22222333':16,'22233333':16})
