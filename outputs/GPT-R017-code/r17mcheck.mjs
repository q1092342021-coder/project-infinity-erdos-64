// Four terminals with all three disjoint pairings but a failure of independent adjustment.
import assert from 'node:assert/strict'
import fs from 'node:fs'
const C38=[[1,5,6],[0,2,7],[1,3,8],[2,4,9],[3,5,10],[0,4,11],[0,12,13],[1,14,15],[2,16,17],[3,18,19],[4,20,21],[5,22,23],[6,14,24],[6,22,25],[7,12,26],[7,16,27],[8,15,28],[8,18,29],[9,17,30],[9,20,31],[10,19,32],[10,23,33],[11,13,34],[11,21,35],[12,30,31],[13,31,36],[14,33,37],[15,32,33],[16,34,36],[17,34,35],[18,24,37],[19,24,25],[20,27,36],[21,26,27],[22,28,29],[23,29,37],[25,28,32],[26,30,35]]
const B44=[[0,1,2],[0,3,4],[0,5,6],[1,3,5],[1,7,8],[2,7,9],[2,8,10],[3,11,12],[4,11,13],[4,12,14],[5,15,16],[6,15,17],[6,18,19],[7,13,20],[8,17,18],[9,13,19],[9,16,20],[10,12,21],[10,14,18],[11,17,19],[14,16,21],[15,20,21]]
const B45=[[0,1],[0,2],[0,3,4],[0,5,6],[1,3,7],[1,4,8],[2,5,9],[2,6,10],[3,11,12],[4,13,14],[5,15,16],[6,17,18],[7,11,15],[7,12,19],[8,13,17],[8,18,20],[9,14,16],[9,15,20],[10,12,21],[10,18,19],[11,17,20],[13,16,21],[14,19,21]]
let g=[]
function vertex(){g.push([]);return g.length-1}
function edge(a,b){g[a].push(b);g[b].push(a)}
function del(a,b){assert(g[a].includes(b));g[a]=g[a].filter(x=>x!==b);g[b]=g[b].filter(x=>x!==a)}
function add38(){
 const start=g.length
 for(const a of C38)g.push(a.map(x=>x+start))
 del(start,start+1);return start
}
function levi(L,skip=-1){
 const labels=Array.from({length:22+L.length},(_,i)=>i===skip?-1:vertex())
 for(const [i,X] of L.entries())for(const x of X)if(x!==skip)edge(labels[x],labels[i+22])
 return labels
}
function shortest(a,b,avoid=[]){
 const seen=new Set([...avoid,a]),Q=[[a]]
 for(const P of Q){
   const x=P.at(-1)
   if(x===b)return P
   for(const y of g[x])if(!seen.has(y)){seen.add(y);Q.push(P.concat(y))}
 }
 return null
}
function verify(T){
 const n=g.length
 for(let i=0;i<n;i++){
   assert.equal(g[i].length,new Set(g[i]).size)
   assert(g[i].every(x=>x!==i&&g[x].includes(i)))
   assert(T.includes(i)?g[i].length===2:g[i].length>=3)
 }
 const color=g.map(()=>-1),q=[0];color[0]=0
 for(const x of q)for(const y of g[x]){
   if(color[y]<0){color[y]=1-color[x];q.push(y)}
   assert.notEqual(color[x],color[y])
 }
 assert.equal(q.length,n)
 const counts=Array(17).fill(0),used=g.map(()=>false)
 for(let a=0;a<n;a++){
   const seen=new Set([(a+1)%n])
   for(const x of seen)for(const y of g[x])if(y!==a)seen.add(y)
   assert.equal(seen.size,n-1)
   function search(u,l){
     used[u]=true
     for(const v of g[u]){
       if(v===a&&l>=2)counts[l+1]++
       if(v>a&&!used[v]&&l<15)search(v,l+1)
     }
     used[u]=false
   }
   search(a,0)
 }
 assert.equal(counts[4]+counts[8],0)
 const linked=[]
 for(let j=1;j<4;j++){
   const a=T[0],b=T[j],[c,d]=T.filter(x=>x!==a&&x!==b)
   let found=false
   for(let k=1;!found&&k<n;k++){
     function go(u,P){
       if(u===b){
         const Q=shortest(c,d,P)
         if(Q){linked.push([P,Q]);return true}
         return false
       }
       if(P.length>k)return false
       for(const y of g[u])if(y!==c&&y!==d&&!P.includes(y)&&go(y,P.concat(y)))return true
       return false
     }
     found=go(a,[a])
   }
   assert(found)
 }
 return {n,T,colors:T.map(x=>color[x]),high:g.flatMap((L,i)=>L.length>3?[[i,L.length]]:[]),cycles:counts.map(x=>x/2),linked}
}
function checkStar(variant){
 g=[]
 const X=levi(B44,variant===93?1:-1)
 if(variant!==93)del(X[1],X[25])
 const Y=variant===93?levi(B45):variant===87?add38():null
 const z=vertex(),A=vertex(),B=vertex(),C=vertex(),D=vertex()
 edge(z,A);edge(z,B);edge(z,D);edge(A,X[25]);edge(D,X[26]);edge(C,X[variant===93?22:1])
 if(variant===49)edge(B,C)
 if(variant===87){edge(B,Y);edge(C,Y+1)}
 if(variant===93){edge(B,Y[22]);edge(C,Y[23])}
 const info=verify([A,B,C,D]);assert.equal(info.n,variant)
 assert.equal(shortest(A,B,[C,D,z]),null)
 assert.deepEqual(g[z].sort((a,b)=>a-b),[A,B,D])
 if(variant!==49)assert([A,B,C,D].every(i=>g[i].every(j=>g[j].length>2)))
 return {info,z,g}
}
function twoPoles(){
 g=[]
 const X=add38(),Y=add38()
 const z=vertex(),w=vertex(),A=vertex(),B=vertex(),C=vertex(),D=vertex()
 edge(A,z);edge(B,z);edge(z,w);edge(C,w);edge(D,w)
 edge(X,A);edge(X+1,C);edge(Y,B);edge(Y+1,D)
 edge(X+18,Y+20)
 const info=verify([A,B,C,D])
 assert([A,B,C,D].every(i=>g[i].every(j=>g[j].length>2)))
 const paths=[]
 for(const [x,y,s,t] of [[A,B,C,D],[C,D,A,B]]){
   const routes=[]
   function visit(u,P){
     if(u===y){routes.push(P);return true}
     if(P.length>14)return false
     for(const v of g[u])if(!P.includes(v)&&v!==z&&v!==w&&v!==s&&v!==t)visit(v,P.concat(v))
   }
   visit(x,[x])
   for(const l of [12,14]){
     const r=routes.find(P=>P.length===l+1)
     assert(r);paths.push(r)
   }
 }
 del(X+18,Y+20)
 assert.equal(shortest(A,B,[z,w]),null);assert.equal(shortest(C,D,[z,w]),null)
 edge(X+18,Y+20)
 return {info,z,w,bridge:[X+18,Y+20],paths,g}
}
const data=[checkStar(49),twoPoles(),checkStar(87),checkStar(93)]
for(const {info,paths} of data)console.log(JSON.stringify({info,paths}))
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(data,null,2)+'\n')
