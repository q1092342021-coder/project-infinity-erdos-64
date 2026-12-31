import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const all=readFileSync('r32arcall.jsonl','utf8').trim().split(/\r?\n/).map(JSON.parse)
function ways(edges,path,links,l){
 const g=Array.from({length:17},()=>[])
 for(const [a,b,d=1] of [...edges,...path,...links.slice(1).map(([v,w])=>[v,w,0])]){
   g[a].push([b,d]);g[b].push([a,d])
 }
 const [[x,y]]=links
 function visit(v,mask,len,must){
   if(len>l)return 0
   if(v===y)return +(len===l&&must===0)
   let n=0
   for(const [w,d] of g[v])if(!(mask>>w&1)){
     n+=visit(w,mask|1<<w,len+d,must-Number(d===0))
     if(n>=2)return 2
   }
   return n
 }
 return visit(x,1<<x,0,links.length-1)
}
const nums=[[0,0,0],[0,0,0]]
const ret=[]
for(let row of all){
 const {type,shared,R,P,path}=row
 const E=shared.concat(type?P:R),G=shared.concat(P,R)
 const aux=Array.from({length:17},()=>[])
 E.forEach(([a,b])=>{aux[a].push(b);aux[b].push(a)})
 const end=aux.map((t,i)=>t.length===1?i:-1).filter(i=>i>=0)
 const possible=[]
 function gen(V,links){
   if(!V.length){
     if(ways(E,[],links,E.length)!==1)return
     nums[type][0]++
     const n=ways(G,path,links,E.length)
     assert(n>0)
     if(n===1){nums[type][1]++;possible.push(links)}
     return
   }
   const [v,...rest]=V
   for(const w of rest)if((type&&w===16)?(v>=8):((v<8)!==(w<8))){
      gen(rest.filter(z=>z!==w),links.concat([[v,w]]))
   }
 }
 gen(end,[])
 if(possible.length){nums[type][2]++;ret.push({...row,options:possible})}
}

function solve(row,links,r){
 let {type,shared,P,R,path}=row
 let rem=r-8-(type?P:R).length
 const G=Array.from({length:17},()=>[])
 function ins(a,b,d=1){
   G[a].push([b,d]);G[b].push([a,d])
 }
 for(let e of [...shared,...P,...R,...path])ins(...e)
 function forbid(a,b,lim,last){
   let bad=new Int32Array(lim+1)
   function dfs(v,n,seen){
     if(v===b){
        for(let t=4;t<=r;t*=2)if(t>n&&t-n<=lim)bad[t-n]++
        return
     }
     for(let [w,d] of G[v])if(!(seen>>w&1)&&d+n<r)dfs(w,d+n,seen|1<<w)
   }
   dfs(a,0,1<<a)
   return bad
 }
 const L=links.map(([a,b])=>{
    const ban=forbid(a,b,rem)
    const start=a>=8&&b>=8?2:3
    const opt=[]
    for(let j=start;j<=rem;j+=2)if(!ban[j])opt.push(j)
    return {a,b,opt}
 }).sort((a,b)=>a.opt.length-b.opt.length)
 const ans=[]
 function go(i,left){
    const {a,b,opt}=L[i]
    const last=i===L.length-1
    if(!opt.length||left<=0||last&&!opt.includes(left))return false
    const ban=i?forbid(a,b,left):null
    for(const d of last?[left]:opt){
      if(d>left)break
      if(i&&ban[d]!==Number(last))continue
      ans.push([a,b,d])
      ins(a,b,d)
      if(last)console.log(JSON.stringify({...row,links:ans}));else go(i+1,left-d)
      G[a].pop();G[b].pop();ans.pop()
    }
    return false
 }
 if(go(0,rem))return ans
}

for(let row of ret)for(let links of row.options)solve(row,links,128)
