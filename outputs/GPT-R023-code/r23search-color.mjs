// Check an alternating coloring of non-matching edges into P-only and R-only.
// Also impose the smallest number of forced pairs of white high neighbors.
// D consists of ordinary PR-type vertices omitted by Q.
import fs from 'node:fs'
const seq=n=>Array.from({length:n},(_,i)=>i)
const rows=JSON.parse(fs.readFileSync(new URL('./r23search.json',import.meta.url)))
const bits=seq(256).map(m=>seq(8).filter(i=>m>>i&1))
function* matchings(A,left=255,j=0){
 if(j===A.length){yield [bits[left][0]];return}
 for(const v of A[j])if(left>>v&1)for(const M of matchings(A,left^(1<<v),j+1))yield [v,...M]
}
function* colors(A,M){
 const ordinary=A.flatMap((block,i)=>block.filter(x=>x!==M[i]).map(x=>[x,i+8]))
 const vals=Array(15).fill(0),stack=[]
 function* rec(j){
   if(j===ordinary.length){yield stack.slice();return}
   const [a,b]=ordinary[j]
   for(const c of [1,2])if(!((vals[a]|vals[b])&c)){
      vals[a]|=c;vals[b]|=c;stack.push([a,b,c])
      yield* rec(j+1)
      vals[a]^=c;vals[b]^=c;stack.pop()
   }
 }
 yield* rec(0)
}
function forest(E,c){
 const d=Array(19).fill(0)
 const p=seq(19)
 function find(x){return p[x]===x?x:find(p[x])}
 for(const [u,v,w] of E)if(w&c){
   if(++d[u]>2||++d[v]>2||find(u)===find(v))return false
   p[find(u)]=find(v)
 }
 return true
}
function pathForbidden(E,a,b){
 const adj=seq(19).map(()=>[])
 for(const [x,y] of E){adj[x].push(y);adj[y].push(x)}
 function visit(x,used,len){
   if(x===b)return len===2||len===6||len===14
   if(len===14)return false
   return adj[x].some(y=>!(used>>y&1)&&visit(y,used|1<<y,len+1))
 }
 return visit(a,1<<a,0)
}
function* pairs(E,M,B,need,H=[],nP=0,nR=0){
 if(!need){yield H;return}
 for(const a of B)for(const b of B)if(a<b){
   const all=[...E,...H]
   if(pathForbidden(all,a,b))continue
   for(const color of [1,2]){
      if(color===1?nP===2:nR===1)continue
      const v=16+nP+nR, L=[[a,v,color],[b,v,color]]
      if(!forest([...all,...L],color))continue
      yield* pairs(E,M,B.filter(t=>t>a&&t!==b),need-1,[...H,...L],nP+(color===1),nR+(color===2))
   }
 }
}
function solve(row,detail=false){
 const A=row.split(' ').map(b=>[...b].map(Number))
 const deg=seq(8).map(i=>A.filter(b=>b.includes(i)).length)
 const need=Math.max(0,2-deg.filter(d=>d%2===0).length)
 const B=seq(8).filter(i=>deg[i]===1)
 let stage=0,cert=[]
 for(const M of matchings(A)){
   const shared=M.map((v,i)=>[v,8+i,3])
   for(const single of colors(A,M)){
     const E=[...shared,...single]
     if(!forest(E,1)||!forest(E,2))continue
     stage=Math.max(stage,1)
     for(const H of pairs(E,M,B,need)){
        stage=2
        cert.push({M,single,H})
        if(!detail)return {stage,need,cert}
     }
   }
 }
 return {stage,need,cert}
}
const table=[],extreme=[]
for(const {m,k,p,s,rows:list} of rows){
 const t=[0,0,0],pass=[]
 for(const row of list){
    const {stage,need,cert}=solve(row,m>=18)
    t[stage]++
    if(stage===2)pass.push(row)
    if(m>=18||m===9)extreme.push({m,row,cert})
 }
 console.log(m,k,p,s,'input',list.length,'fail colors',t[0],'fail parity',t[1],'pass',t[2])
 table.push({m,k,p,s,num:t,pass})
}
fs.writeFileSync(new URL('./r23search-color.json',import.meta.url),JSON.stringify({table,extreme})+'\n')
