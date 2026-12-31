// Independent validation of the 112 labelled examples. No generator imports.
import fs from 'node:fs'
import assert from 'node:assert/strict'
const basePath=fs.existsSync(new URL('../GPT-R020-code/',import.meta.url))?'../GPT-R020-code/':'../outputs/GPT-R020-code/'
const read=n=>JSON.parse(fs.readFileSync(new URL(basePath+n+'.json',import.meta.url),'utf8'))
const R=read('r20p-rfix').R
const T=read('rewrite').filter(x=>x.name==='R1'&&R[x.i].beta1[0].ys.length===4)
const cases=JSON.parse(fs.readFileSync(process.argv[2]||new URL('r21u.json',import.meta.url),'utf8'))
const range=n=>Array.from({length:n},(_,i)=>i),N=135
const keys=new Set(T.flatMap(({i,a,b})=>a.survive.flatMap(x=>b.survive.map(y=>[i,x,y].join('|')))))
assert.equal(keys.size,112)
const ring=range(16).map(i=>[i,(i+1)%16]), star=[2,6,10,14].map(x=>[16,x]), H=[...ring,...star]
const black=x=>x<16?x%2===1:x<=19||x>=23&&x%2===0
assert.equal(range(N).filter(black).length,68)
function graph(edges){
 const g=range(N).map(()=>[])
 for(const [x,y] of edges){
   assert(black(x)!==black(y)&&!g[x].includes(y))
   g[x].push(y);g[y].push(x)
 }
 return g
}
function lengths(g){
 // Count all simple cycles by their minimum-numbered vertex, both directions.
 const used=new Uint8Array(N),n=new Uint32Array(N+1)
 function rec(x,start,len){
   used[x]=1
   for(const y of g[x]){
     if(y===start&&len>=4)n[len]++
     if(y>start&&!used[y])rec(y,start,len+1)
   }
   used[x]=0
 }
 for(let i=0;i<N;i++)rec(i,i,1)
 return [4,8,16,32,64,128].map(x=>n[x]/2)
}
function count16(g){
 // Forbid 4,8. Count 16 not meeting h, and keep one explicit example.
 const used=new Uint8Array(N),path=[]
 let n=0,witness
 function rec(x,start,len){
   used[x]=1;path.push(x)
   for(const y of g[x]){
     if(y===start){
        if(len===4||len===8)assert.fail('short cycle '+path)
        if(len===16&&start>0&&path[1]<path[15]){n++;witness??=path.slice()}
     }
     if(y>start&&!used[y]&&len<(start?16:8))rec(y,start,len+1)
   }
   used[x]=0;path.pop()
 }
 for(let i=0;i<N;i++)rec(i,i,1)
 assert(n>0&&new Set(witness).size===16)
 return {n,witness}
}
function check(c){
 assert(keys.delete([c.i,c.a,c.b].join('|')))
 const row=R[c.i],g=graph([...H,...c.pq,...c.P,...c.Q])
 assert(c.pq.length===59&&c.P.length===63&&c.Q.length===63)
 const highs=[16,20,21,22]
 for(let v=0;v<N;v++){
   assert.equal(g[v].length,(v===0||highs.includes(v))?4:3)
   const near=g[v].filter(w=>highs.includes(w)).length
   assert(near<=(highs.includes(v)?0:1))
 }
 for(const h of [20,21,22])assert(g[h].every(x=>x>=17))
 for(const [A,s,markers,code] of [[c.P,row.a,row.pr,c.a],[c.Q,row.b,row.qr,c.b]]){
   // Exterior matching after suppressing h. Read it from the actual paths.
   const ext=graph([...A,...c.pq])
   let pairs=[]
   for(let x=0;x<N;x++)if(ext[x].length===1){
      let p=x,v=ext[x][0],n=1
      while(ext[v].length===2){
         const w=ext[v].find(t=>t!==p);p=v;v=w;n++;assert(n<=128)
      }
      assert(ext[v].length===1)
      if(x<v)pairs.push(32*x+v)
   }
   assert.equal(pairs.sort((a,b)=>a-b).join('.'),code)
   const G=graph([...A,...c.pq,...markers.map(i=>ring[i]),...star.filter(([x,y])=>s.includes(y))])
   for(let x=0;x<N;x++)assert.equal(G[x].length,(x===0||x===row.z||x>=16||s.includes(x))?2:0)
   const visited=new Set([0]);for(const x of visited)for(const y of G[x])visited.add(y)
   assert.equal(visited.size,128)
   assert.deepEqual(lengths(graph([...H,...c.pq,...A])),[0,0,1,0,0,1])
 }
 const {n,witness}=count16(g)
 return {i:c.i,a:c.a,b:c.b,n,witness}
}
const all=cases.map(check)
assert.equal(keys.size,0)
const counts=all.map(x=>x.n)
console.log({checked:all.length,min:Math.min(...counts),max:Math.max(...counts),sum:counts.reduce((a,b)=>a+b)})
if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(all)+'\n')
