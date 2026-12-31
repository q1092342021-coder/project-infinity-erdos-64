// Independent 24+24 check. No relabelling of the eight boundary vertices.
// White root 0, its four adjacent pairs 1..8, outer vertices 9..23.
// A block is a new black point. Two-point blocks are temporarily missing
// their private outer vertex, added when all boundary blocks are fixed.
const adj=Array.from({length:48},()=>[])
let size=24
function push(T){
  for(const a of T){adj[a].push(size);adj[size].push(a)}
  size++
}
function pop(){
  const T=adj[--size]
  for(const a of T)adj[a].pop()
  T.length=0
}
function short(u,v){
  function walk(x,n,white,black){
    if(x===v)return n===2||n===6
    if(n===6)return false
    for(const y of adj[x]){
      if(y<24){if(!(white>>y&1)&&walk(y,n+1,white|1<<y,black))return true}
      else if(!(black>>(y-24)&1)&&walk(y,n+1,white,black|1<<(y-24)))return true
    }
    return false
  }
  return walk(u,0,1<<u,0)
}
const out=Array.from({length:15},(_,i)=>i+9)
const totals=[0,0]
let bases=0,passed=0
// First compute distances on the actual bipartite graph, forbidding
// repeated vertices. Only distinct paths of lengths 2,6 or 14 matter.
function verify(c){
  totals[+(c===0)]++
  if(size>48)throw Error('too many black vertices')
  const bad=Array(24).fill(0)
  const seen=Array(48).fill(false)
  for(const u of out){
    function visit(x,n){
      if(n===2||n===6||n===14)bad[u]|=1<<x
      if(n===14)return
      seen[x]=true
      for(const y of adj[x])if(!seen[y])visit(y,n+1)
      seen[x]=false
    }
    visit(u,0)
  }
  const pairs=Array(24).fill(0)
  for(const u of out)for(const v of out)if(v>u&&!(bad[u]>>v&1))
    for(const w of out)if(w>v&&!((bad[u]|bad[v])>>w&1)){
      pairs[u]++;pairs[v]++;pairs[w]++
    }
  if(out.reduce((s,u)=>s+Math.max(0,3-adj[u].length-pairs[u]),0)<=+(c===0))passed++
}
// Generate every incidence overlap between a group's two point families.
// Introduce new outer labels in order of first use.
function singles(c,res,i,n,gate=n){
  if(n>24)return
  if(i>8){verify(c);return}
  if(!res[i]){singles(c,res,i+1,n,i%2?gate:n);return}
  res[i]--
  if(i%2){
    if(n<=22){
      push([i,n,n+1]);singles(c,res,i,n+2,gate);pop()
    }
  }else{
    for(let u=gate;u<=n&&u<24;u++){
      if(short(i,u))continue
      for(let v=u+1;v<=Math.max(n,u+1)&&v<24;v++){
        if(short(i,v)||short(u,v))continue
        push([i,u,v]);singles(c,res,i,Math.max(v+1,n),gate);pop()
      }
    }
  }
  res[i]++
}
for(let a=1;a<9;a+=2)push([0,a,a+1])
const blocks=[]
for(let a=1;a<=8;a++)for(let b=a+1;b<=8;b++){
  blocks.push([a,b])
  for(let d=b+1;d<=8;d++)blocks.push([a,b,d])
}
function consider(){
  const stapled=[]
  let n=9
  for(let i=28;i<size;i++)if(adj[i].length===2){
    if(n>=24)throw Error('impossible boundary')
    adj[i].push(n);adj[n++].push(i);stapled.push(i)
  }
  for(let c=0;c<=8;c++){
    const res=adj.slice(0,9).map((A,i)=>i?3-A.length-Number(i===c):0)
    if(res.some(x=>x<0))continue
    // The incidence pairs used within one group form a forest:
    // at most four edges, no triangles by the two matchings, no C4 by C8.
    let min=n
    for(let i=1;i<9;i+=2)if(res[i]+res[i+1])min+=res[i]+res[i+1]+1
    if(min>24)continue
    bases++
    singles(c,res,1,n)
  }
  for(const i of stapled)adj[adj[i].pop()].pop()
}
function multi(start){
  consider()
  for(let i=start;i<blocks.length;i++){
    const S=blocks[i]
    if(S.some(x=>adj[x].length===3))continue
    if(S.some(x=>S.some(y=>x<y&&short(x,y))))continue
    push(S);multi(i+1);pop()
  }
}
multi(0)
console.log({bases,totals,passed})
if(bases!==6648||totals[0]!==105408||totals[1]!==4608)throw Error('unexpected counts')
if(passed)throw Error('found a surviving partial shape')
