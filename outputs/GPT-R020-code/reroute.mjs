// Check reroutings of either long circuit without assuming exterior lengths.
// The only optional exterior high vertex retained here is the black one.
import fs from 'node:fs'
import assert from 'node:assert/strict'
const read=name=>JSON.parse(fs.readFileSync(new URL(name+'.json',import.meta.url),'utf8'))
const P=read('r20p-pfix').P,R=read('r20p-rfix').R
const range=n=>Array.from({length:n},(_,i)=>i)
const ring=range(16).map(i=>[i,(i+1)%16])
function key(pairs){return pairs.map(([x,y])=>Math.min(x,y)*32+Math.max(x,y)).sort((a,b)=>a-b).join('.')}
function* matchings(A){
 if(!A.length){yield [];return}
 const [x,...rest]=A
 for(const y of rest)for(const L of matchings(rest.filter(z=>z!==y)))yield [[x,y],...L]
}
function one(M,U){
 let x=M[0][0],start=x,n=0
 do{
  for(const L of [M,U]){
   for(const [a,b] of L){if(x===a){x=b;break}if(x===b){x=a;break}}
  }
  n++
 }while(x!==start)
 return n===M.length
}
// Generate all even subgraphs. Remove a spanning tree, then for each non-tree
// edge take its fundamental cycle as the corresponding binary generator.
function basis(edges,n){
 const tree=range(n).map(()=>[]),out=[]
 function path(x,y,p){
   if(x===y)return 0
   for(const [v,i] of tree[x])if(v!==p){
     const a=path(v,y,x)
     if(a>=0)return a|(1<<i)
   }
   return -1
 }
 for(const [i,[x,y]] of edges.entries()){
   const t=path(x,y,-1)
   if(t>=0)out.push(t|(1<<i))
   else{tree[x].push([y,i]);tree[y].push([x,i])}
 }
 assert(edges.length<31)
 assert.equal(out.length,edges.length-n+1)
 return out
}
function degree(E,n){
 const d=new Uint8Array(n)
 for(const [x,y] of E){d[x]++;d[y]++}
 return d
}
function pairing(E,ports,n){
 let adj=range(n).map(()=>[])
 for(const [x,y] of E){adj[x].push(y);adj[y].push(x)}
 let used=new Set(),m=[],left=E.length
 for(const x of ports){
    if(used.has(x))continue
    let p=x,v=adj[x][0];left--
    while(adj[v].length===2){let w=adj[v][0]===p?adj[v][1]:adj[v][0];p=v;v=w;left--}
    used.add(x);used.add(v);m.push([x,v])
 }
 return left?null:m
}
function run(row,isR,ys,side){
 const s=side?row.b:row.a, double=side?(isR?row.qr:row.pq):row.pr
 const n=ys.length?17:16
 const E=[...ring,...row.chords,...ys.map(y=>[16,y])]
 const local=E.map(([x,y],i)=>i<16?double.includes(i):(s.includes(x)||s.includes(y)))
 const orig=E.filter((_,i)=>local[i])
 const d=degree(orig,n)
 const ports=range(n).filter(i=>d[i]===1)
 const locked=[0,row.z,...s,...(n===17?[16]:[])].filter(i=>!d[i])
 const base=pairing(orig,ports,n)
 assert(base&&base.length)
 const W=[...matchings(ports)].filter(m=>one(base,m))
 let ok=W.slice()
 const alt=[],gen=basis(E,n)
 for(let a=1;a<(1<<gen.length)&&ok.length;a++){
    let m=0
    for(let i=0;i<gen.length;i++)if(a>>i&1)m^=gen[i]
    let edges=E.filter((e,i)=>local[i]!==!!(m>>i&1))
    if(edges.length!==orig.length)continue
    const f=degree(edges,n)
    if(f.some(x=>x>2)||locked.some(i=>f[i]))continue
    assert(ports.every(x=>f[x]===1))
    const other=pairing(edges,ports,n)
    if(!other)continue
    const prev=ok.length
    ok=ok.filter(m=>!one(other,m))
    if(prev>ok.length)alt.push({other,edges})
 }
 return {survive:ok.map(key),total:W.length,alt}
}
const cert=[]
for(const [name,rows] of [['P',P],['R0',R],['R1',R]]){
 let all=0,pass=0,outer=0,remain=0
 for(const [i,row] of rows.entries()){
   if(name==='R0'&&!row.beta0)continue
   if(name==='R1'&&!row.beta1.length)continue
   if(name==='R1')assert.equal(row.beta1.length,1)
   const ys=name==='R1'?row.beta1[0].ys:[]
   const a=run(row,name!=='P',ys,0), b=run(row,name!=='P',ys,1)
   all++
   outer+=a.total*b.total
   remain+=a.survive.length*b.survive.length
   if(a.survive.length&&b.survive.length)pass++
   cert.push({name,i,a,b})
 }
 console.log({name,all,pass,outer,remain})
}
// The four forced white bridges. Reflect and exchange P,Q together.
function forced(row){
 for(const reflect of [0,1]){
   const flip=x=>reflect?(16-x)%16:x
   const z=flip(row.z),S=(reflect?row.a:row.b).map(flip)
   if(z!==2&&z!==4)continue
   if(![1,2,3,6,7,8,9].every(i=>S.includes(z+i)))continue
   if(key(row.chords.map(e=>e.map(flip)))===key([[z-1,z+10]]))return true
 }
 return false
}
let bridges=0
for(const rec of cert){
 const row=(rec.name==='P'?P:R)[rec.i]
 rec.bridge=rec.name!=='P'&&forced(row)
 if(rec.bridge){
   assert(rec.name==='R0'&&rec.a.survive.length&&rec.b.survive.length)
   bridges++
 }
}
console.log({bridges});assert.equal(bridges,4)
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(cert)+'\n')
