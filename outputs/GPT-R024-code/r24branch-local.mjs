// Extra-neighbour lower bounds. Node.js 24.
import assert from 'node:assert/strict'
function check(k,t){
const T={};const cap=k
const n=2*k,g=Array.from({length:n+t},(_,i)=>i<n?[(i+1)%n,(i+n-1)%n]:[])
let nodes=0,total=0,calls=0,any=0,spanning=0
const path=[],vis=Array(n+t).fill(false)
function allowed(a,b){
 calls++
 if(!g[b].length)return true
 function walk(x,s){
   if(x===b)return s!==3&&s!==7&&s!==15
   if(s>=k-1)return true
   vis[x]=true
   for(const y of g[x])if(!vis[y]&&!walk(y,s+1)){vis[x]=false;return false}
   vis[x]=false
   return true
 }
 return walk(a,0)
}
const depths=Array(k+1).fill(0)
function dfs(x,used,starOnly){
 nodes++;depths[x/2]++
 if(x===n){total++;assert.equal(used,t)
  let count=0
  for(let a=0;a<n;a+=2)for(let b=1;b<n+t;b+=b<n-1?2:1)if(!g[a].includes(b)&&allowed(a,b))count++
  if(count){any++}
  vis[0]=true
  function walk(x,d){
    if(d===n-1)return +g[x].includes(0)
    let m=0
    for(const y of g[x])if(!vis[y]){vis[y]=true;m+=walk(y,d+1);vis[y]=false}
    return m
  }
  const cyc=walk(0,0);vis[0]=false
  assert.ok(cyc>=2&&cyc%2===0)
  if(cyc>=2){
 const low=g.filter(z=>z.length===1).length
 const hi=g.filter(z=>z.length>=4).map(a=>a.length).sort().join('')
 const id=cyc/2+' / '+low+' / '+hi
 T[id]=(T[id]||0)+1
 }
  return}
 for(let y=1;y<Math.min(n+t,n+used+1);y+=y<n-1?2:1){
   if(y<n&&(starOnly||x===0&&y>k||g[x].includes(y)))continue
   if(y>=n&&g[y].length===cap)continue
   if(!allowed(x,y))continue
   path.push(y);g[x].push(y);g[y].push(x)
   dfs(x+2,used+(y===n+used),starOnly||x===0&&y===n)
   g[x].pop();g[y].pop();path.pop()
 }
}
dfs(0,0,false)
assert.equal(any,0)
console.log({k,t,nodes,total,any,T})
return [nodes,total,T]
}
assert.deepEqual(check(4,2),[5,1,{'3 / 0 / ':1}])
assert.deepEqual(check(8,5),[112,26,{'1 / 4 / ':11,'2 / 4 / ':3,'2 / 3 / ':3,'1 / 3 / ':3,'1 / 4 / 4':2,'1 / 2 / ':4}])
assert.deepEqual(check(16,8),[443321,50,{'1 / 6 / 4':12,'2 / 6 / 6':12,'2 / 6 / 45':3,'2 / 6 / 55':3,'4 / 5 / 6':20}])
