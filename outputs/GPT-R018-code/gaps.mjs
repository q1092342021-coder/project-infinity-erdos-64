// Two classes of 3-edge paths. Variables 0 and 1 name the two endpoint types s and y.
import assert from 'node:assert/strict'
const types=[]
for(let g=2;g<=6;g++)for(let a=0;a<2;a++)types.push({g,a,b:(a+g)%2})
const label=t=>(t.a?'y':'s')+(t.b?'y':'s')+t.g
// share -1 none, 0 common c, 1 common h. repeat is the mask of shared legs (1=A, 2=B).
function survives(share,x,y,repeat){
 const adj=Array.from({length:30},()=>[])
 function add(i,j){adj[i].push(j);adj[j].push(i)}
 function hub(k,j){return j===share?j:k*2+j}
 function pt(k,i,j){return 4+6*k+2*i+j}
 for(let k=0;k<2;k++)for(let i=0;i<3;i++){
   for(let j=0;j<2;j++)add(hub(k,j),pt(k,i,j))
   add(pt(k,i,0),pt(k,i,1))
 }
 let fresh=16
 function attach(t,a,b){
  let u=pt(0,a,t.a)
  for(let i=1;i<t.g;i++){add(u,fresh);u=fresh++}
  add(u,pt(1,b,t.b))
 }
 attach(x,0,0)
 if(y)attach(y,repeat&1?0:1,repeat&2?0:1)
 const used=Array(adj.length).fill(false)
 function dfs(s,i,d){
  used[i]=true
  for(const v of adj[i]){
   if(v===s&&(d===3||d===7||d===15))return true
   if(v>s&&!used[v]&&d<15&&dfs(s,v,d+1))return true
  }
  used[i]=false;return false
 }
 for(let i=0;i<fresh;i++)if(dfs(i,i,0))return false
 return true
}

for(const share of [-1,0,1]){
 const ok=types.filter(x=>survives(share,x))
 function choices(x,y,adj){
  return [0,1,2,3].filter(r=>{
    const sameA=(r&1)&&x.a===y.a,sameB=(r&2)&&x.b===y.b
    return (+!!sameA + +!!sameB===adj)&&survives(share,x,y,r)
  })
 }
 const pairs=[]
 for(const [i,x] of ok.entries())for(const y of ok.slice(i))for(let j=0;j<=1;j++){
  const c=choices(x,y,j)
  if(c.length)pairs.push([label(x),label(y),j,c])
 }
 const disjoint=pairs.filter(t=>t[2]===0)
 const single=ok.map(label)
 assert.deepEqual(single,share===-1?types.map(label):share===0?['ss4','yy6']:['yy4','ss6'])
 assert.deepEqual(disjoint,share===-1?[
   ['ss2','yy2',0,[3]],['ss2','yy6',0,[3]],['yy2','ss6',0,[3]],
   ['sy3','ys5',0,[3]],['ys3','sy5',0,[3]],['ss4','yy4',0,[3]],['ss6','yy6',0,[0,3]]
 ]:[])
 console.log(JSON.stringify({share,single,disjoint,touching:pairs.filter(t=>t[2]===1)}))
}
