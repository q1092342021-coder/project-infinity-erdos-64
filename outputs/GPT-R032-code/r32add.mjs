import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const rows=readFileSync('r32all128.jsonl','utf8').trim().split(/\r?\n/).map(JSON.parse)
function expand(row){
  const {type,shared,R,P,path,links}=row
  const G=Array.from({length:144},()=>[])
  const color=Array.from({length:17},(_,i)=>+(i>=8))
  function add(a,b){
    assert(color[a]!==color[b]&&!G[a].includes(b))
    G[a].push(b);G[b].push(a)
  }
  for(const [v,w,d=1] of [...shared,...P,...R,...path,...links]){
      let x=v
      for(let i=1;i<d;i++){
         const p=color.length
         color.push(1-color[x]);add(x,p);x=p
      }
      add(x,w)
  }
  assert(color.length===144)
  return {G,color}
}
function test(row){
  let {G,color}=expand(row)
  let seen=new Uint8Array(144)
  let calls=0
  function opts(x){
    let avail=new Uint8Array(144)
    for(let i=16;i<144;i++)if(color[i]!==color[x])avail[i]=1
    function dfs(v,d){
      calls++
      if(!(d&(d+1)))avail[v]=0
      if(d>=127)return
      seen[v]=1
      for(let w of G[v])if(!seen[w])dfs(w,d+1)
      seen[v]=0
    }
    dfs(x,0)
    return [...avail.keys()].filter(z=>avail[z])
  }
  let sizes=[]
  for(let x=16;x<144;x++){
    let a=opts(x)
    sizes.push(a.length)
    if(!a.length)return x
  }
  console.log({sizes,calls})
  return -1
}
let h={}
for(let row of rows){
 let x=test(row);h[x]=(h[x]??0)+1
 if(x===-1)break
}
console.log(h)
