import assert from 'node:assert/strict'
const A = Array.from({length:32},(_,i)=>i)
const ev = A.filter(x=>x%2===0)


const adj= A.map(x=>[(x+31)%32,(x+1)%32])
const dist = (a,b)=>Math.min(Math.abs(a-b), 32-Math.abs(a-b))

function* comb(a,n){
  if(!n){yield [];return}
  for(let i=0;i<=a.length-n;i++)
     for(let x of comb(a.slice(i+1),n-1))yield [a[i],...x]
}
const counts={},samples={}
function hit(i,rec){counts[i]=(counts[i]||0)+1;if(rec&&((samples[i]??=[]).length<2))samples[i].push(rec)}

const g=[...adj,[],[],[]]
const can=[...comb(ev.filter(t=>t!==0),2)].filter(([u,v])=>![2,6,14].includes(dist(u,v)))
function check(u,v){
 function walk(x,k,used){
  if(x===v)return ![2,6,14,30].includes(k)
  if(k>=30)return true
  for(const y of g[x])if(!used[y]){
     used[y]=true; const ok=walk(y,k+1,used);used[y]=false
     if(!ok)return false
  }
  return true
 }
 const vis=[];vis[u]=true
 return walk(u,0,vis)
}

const quartets=[...comb(ev.filter(t=>t),4)].filter(s=>[...comb(s,2)].every(([u,v])=>![2,6,14].includes(dist(u,v))))

const sets={
 2:can,3:[...comb(ev.filter(t=>t),3)].filter(s=>[...comb(s,2)].every(([u,v])=>![2,6,14].includes(dist(u,v)))),4:quartets
}
function run(selected,used,hi,start){
 hit(selected.map(s=>s.length).join(''),selected)
 if(selected.length===3)return
 for(let r=hi;r>=2;r--)for(let i=r===hi?start:0;i<sets[r].length;i++){
  const Q=sets[r][i]
  if(Q.some(x=>used.includes(x))||![...comb(Q,2)].every(([u,v])=>check(u,v)))continue
  const k=32+selected.length
  for(const x of Q){g[x].push(k);g[k].push(x)}
  run([...selected,Q],[...used,...Q],r,i+1)
  for(const x of Q)g[x].pop()
  g[k]=[]
 }
}
run([],[],4,0)
const expected = {'':1,2:63,3:104,4:105,22:1095,32:1617,33:55,42:845,43:9,44:1,222:5705,322:4347,332:192,333:7,422:830}
assert.deepEqual(counts,expected)
console.log(counts)
assert.deepEqual(samples[44],[[[2,10,18,26],[6,14,22,30]]])
for(const [i,S] of samples[44][0].entries())for(const x of S){
   g[x].push(32+i);g[32+i].push(x)
}
console.log("unique 44",samples[44][0])
// Enumerate all simple paths in K between available contacts.
const free=A.filter(v=>v%4===0||v%2===1)
const paths=Array.from({length:34},()=>Array.from({length:34},()=>new Set()))
for(const a of free){
 const used=[];used[a]=true
 function all(x,k){
   if(x!==a)paths[a][x].add(k)
   if(k===31)return
   for(const y of g[x])if(!used[y]){used[y]=true;all(y,k+1);used[y]=false}
 }
 all(a,0)
}
const validated=[0,0,0], limit=[14,9,4], possible14=[]
for(const [a,b] of comb(free,2)){
 const t=a%2+b%2
 for(let k=(t%2?1:2);k<=limit[t];k+=2){
   if(k===1 && g[a].includes(b))continue
   const forbidden=[4,8,16,32].some(c=>paths[a][b].has(c-k))
   if(k<limit[t]){assert.ok(forbidden);validated[t]++}
   else if(t===0&&!forbidden)possible14.push([a,b])
 }
}
console.log("tests passed for WW,WD,DD",validated)
console.log("WW pairs not excluded at length 14",possible14)
assert.deepEqual(possible14,[[0,16],[4,20],[8,24],[12,28]])

