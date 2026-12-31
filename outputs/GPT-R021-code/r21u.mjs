// Construct simultaneous long circuits with shared edges for all four-spoke records.
// Run from project root, Node.js standard library.
import fs from 'node:fs'
import assert from 'node:assert/strict'
const basePath=fs.existsSync(new URL('../GPT-R020-code/',import.meta.url))?'../GPT-R020-code/':'../outputs/GPT-R020-code/'
const read=name=>JSON.parse(fs.readFileSync(new URL(basePath+name+'.json',import.meta.url),'utf8'))
const R=read('r20p-rfix').R,T=read('rewrite').filter(x=>x.name==='R1'&&R[x.i].beta1[0].ys.length===4)
const range=n=>Array.from({length:n},(_,i)=>i)
const base=[...range(16).map(i=>[i,(i+1)%16]),...[2,6,10,14].map(x=>[16,x])]
const split=code=>code.split('.').map(Number).map(i=>[i>>5,i&31])
const bad=n=>n>=2&&(n&(n-1))===0
const count=mask=>{let x=0;while(mask){x++;mask&=mask-1}return x}
function cycles(edges){
 const adj=range(17).map(()=>[]),out=new Set()
 for(const [i,[x,y]] of edges.entries()){adj[x].push([y,i]);adj[y].push([x,i])}
 function rec(a,u,mask,seen){
   for(const [v,i] of adj[u]){
      if((mask>>i)&1)continue
      const next=mask|(1<<i)
      if(v===a)out.add(next)
      else if(v>a&&!(seen&(1<<v)))rec(a,v,next,seen|(1<<v))
   }
 }
 for(let a=0;a<17;a++)rec(a,a,0,1<<a)
 return [...out]
}
const C0=(1<<16)-1,H=1<<20
function sets(row,side,code,splitAt){
 const s=side?row.b:row.a
 const neg=s.find(x=>x%4===0)
 const pair=split(code),[a,b]=pair[splitAt]
 pair.splice(splitAt,1,[a,0],[0,b])
 const common=x=>x===0||x===row.z
 const cost=v=>v===neg?0:common(v)?2:1
 const mins=pair.map(([x,y])=>cost(x)+cost(y))
 const lower=pair.map(([x,y])=>Number(x!==neg)+Number(y!==neg))
 const fullC=base.reduce((m,[x,y],i)=>m|((i<16?(side?row.qr:row.pr).includes(i):s.includes(y))<<i),15<<20)
 const all=cycles([...base,...pair])
 assert(all.includes(fullC))
 const bans=range(16).map(()=>new Set())
 for(const c of all)if(c!==C0&&c!==fullC){
   const group=c>>20,weight=count(c&(H-1))+mins.reduce((acc,d,i)=>acc+d*((group>>i)&1),0)
   for(let k=0;k<=56;k++)if(bad(weight+2*k))bans[group].add(k)
 }
 assert(!bans[0].has(0)&&!bans[15].has(56))
 const skip=(m,k)=>bans[m].has(k)||bans[m^15].has(56-k)
 const out=[]
 const [lo,lp,lq,lr]=lower
 for(let x=lo;x<=56-lp-lq-lr;x++)if(!skip(1,x))
 for(let y=lp;y<=56-x-lq-lr;y++)if(!skip(2,y)&&!skip(3,x+y))
 for(let z=lq;z<=56-x-y-lr;z++)if(!skip(4,z)&&!skip(5,x+z)&&!skip(6,y+z)){
   const w=56-x-y-z
   if(!skip(8,w))out.push([x,y,z,w])
 }
 return {code,splitAt,neg,pair,out}
}
const inputs=T.map(({i,a,b})=>{
 const lists=[a,b].map((v,side)=>v.survive.map(key=>[0,1,2].map(j=>sets(R[i],side,key,j))))
 return {i,lists}
})
for(const {i,lists} of inputs)console.log(i,lists.map(side=>side.map(row=>row.map(x=>x.out.length))))
let seed=0x5a02981
function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed*n/4294967296)}
function pick(A){return A[rand(A.length)]}
function shuffle(A){for(let i=A.length-1;i>0;i--){let j=rand(i+1);[A[i],A[j]]=[A[j],A[i]]}return A}
const W=i=>23+2*i,K=i=>24+2*i
function shape(s,row){
 const v=pick(s.out)
 const high=shuffle([20,21,22]),hh=shuffle([17,18])
 const out=[]
 const start=x=>x===0?hh.pop():x===row.z?19:x
 for(let i=0;i<4;i++){
   const [a,b]=s.pair[i]
   if(a===s.neg||b===s.neg)out.push([start(a===s.neg?b:a),s.neg,v[i]])
   else{
     const x=1+rand(v[i]-1),t=high.pop()
     out.push([start(a),t,x],[start(b),t,v[i]-x])
   }
 }
 return shuffle(out)
}
function construct(r,shP,shQ,limit=3000){
 const row=R[r]
 const pq=[[0,17],[0,18],[row.z,19],...range(56).map(i=>[W(i),K(i)])]
 const adj=range(135).map(()=>[])
 const add=(x,y)=>{adj[x].push(y);adj[y].push(x)}
 const pop=(x,y)=>{adj[x].pop();adj[y].pop()}
 const P=[],Q=[]
 const used=new Uint8Array(135)
 function conflict(x,y,len){
   used[x]=1
   for(let i=0;i<adj[x].length;i++){
      const z=adj[x][i]
      if(z===y){
        if(len===1||len===3||len===7){used[x]=0;return true}
      }else if(len<7&&!used[z]&&conflict(z,y,len+1)){
        used[x]=0;return true
      }
   }
   used[x]=0;return false
 }
 function ok(x,y){
   if(y>=20&&y<=22)for(const t of adj[x])if(t>=20&&t<=22)return false
   return !conflict(x,y,1)
 }
 for(const [x,y] of [...base,...pq])add(x,y)
 let idx=0
 for(let [a,b,n] of shP){
   while(n-->0){add(a,W(idx));P.push([a,W(idx)]);a=K(idx++)}
   add(a,b);P.push([a,b])
 }
 assert(idx===56)
 const rem=shuffle(range(56))
 function next(i,s,n,pos){
   if(--limit<0)return false
   if(!n){
     let t=shQ[i][1]
     if(!ok(s,t))return false
     add(s,t);Q.push([s,t])
     if(i===6||next(i+1,shQ[i+1][0],shQ[i+1][2],pos))return true
     pop(s,t);Q.pop()
     return false
   }
   for(let j=pos;j<56&&limit>0;j++){
      const val=rem[j]
      if(!ok(s,W(val)))continue
      rem[j]=rem[pos];rem[pos]=val
      add(s,W(val));Q.push([s,W(val)])
      if(next(i,K(val),n-1,pos+1))return true
      pop(s,W(val));Q.pop()
      rem[pos]=rem[j];rem[j]=val
   }
   return false
 }
 if(!next(0,shQ[0][0],shQ[0][2],0))return
 return {i:r,pq,P,Q}
}
const results=[]
for(const {i,lists:[A,B]} of inputs){
 let max=0,total=0
 for(const x of A)for(const y of B){
   let trial=0,t
   for(;trial<40&&!t;trial++)t=construct(i,shape(pick(x),R[i]),shape(pick(y),R[i]))
   assert(t)
   total+=trial;max=Math.max(max,trial)
   results.push({...t,a:x[0].code,b:y[0].code})
 }
 console.log({i,max,total,n:results.length})
}
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(results)+'\n')

