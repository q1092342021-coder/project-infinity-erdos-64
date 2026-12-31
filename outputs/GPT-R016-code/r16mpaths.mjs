import fs from 'node:fs'
import assert from 'node:assert/strict'
const classes=fs.readFileSync(new URL('./r16mD.jsonl',import.meta.url),'utf8').trim().split(/\r?\n/).flatMap(s=>JSON.parse(s).data)
for(let i=0;i<classes.length;i++){
 const {D,blocks}=classes[i],p=Math.max(...blocks.flat())+1,n=p+blocks.length
 const G=Array.from({length:n},()=>[])
 for(const [j,B] of blocks.entries())for(const x of B){G[x].push(j+p);G[j+p].push(x)}
 const used=G.map(()=>false)
 function paths(x,y,noA,noB,K,visit){
   const path=[]
   function recur(u){
     if(used[u]||u===noA||u===noB)return false
     used[u]=true;path.push(u)
     let ret=false
     if(u===y)ret=visit(path)
     else if(path.length<=K)for(const v of G[u])if(recur(v)){ret=true;break}
     path.pop();used[u]=false
     return ret
   }
   recur(x)
 }
 const sizes=[],cert=[]
 for(let j=1;j<4;j++){
   const a=D[0],b=D[j],[c,d]=D.filter(x=>x!==a&&x!==b),seen=new Map()
   for(let k=1;k<=16&&seen.size<4;k++){
     paths(a,b,c,d,k,P=>{
       paths(c,d,a,b,k,Q=>{
         const key=[(P.length-1)%4,(Q.length-1)%4].join(',')
         if(!seen.has(key))seen.set(key,{k,a:[...P],b:[...Q]})
         return seen.size===4
       })
       return seen.size===4
     })
   }
   assert.equal(seen.size,4)
   sizes.push(Math.max(...[...seen.values()].map(x=>x.k)))
   cert.push(Object.fromEntries(seen))
 }
 console.log(JSON.stringify({i,sizes,cert}))
}
