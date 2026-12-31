import assert from 'node:assert/strict'
const classes=[],count=[]
function colors(A){
 let C=A.map(x=>x.length)
 for(let r=0;r<A.length;r++){
   const labels=A.map((L,i)=>C[i]+'|'+L.map(x=>C[x]).sort((a,b)=>a-b).join(','))
   const old=new Set(C).size, all=[...new Set(labels)].sort()
   C=labels.map(x=>all.indexOf(x))
   if(all.length===old)break
 }
 return C
}
function isomorphic(A,B,C,D){
 const p=A.map(()=>-1),q=B.map(()=>-1)
 function go(k){
   if(k===A.length){
     for(let x=0;x<A.length;x++)assert.deepEqual(A[x].map(a=>p[a]).sort(),B[p[x]].slice().sort())
     return true
   }
   let x=-1,score=-1
   for(let i=0;i<A.length;i++)if(p[i]===-1){
     const v=10*A[i].filter(a=>p[a]>=0).length+A[i].length
     if(v>score){score=v;x=i}
   }
   for(let y=0;y<B.length;y++)if(q[y]===-1&&C[x]===D[y]&&A[x].length===B[y].length&&A[x].every(a=>p[a]===-1||B[y].includes(p[a]))&&B[y].every(b=>q[b]===-1||A[x].includes(q[b]))){
     p[x]=y;q[y]=x
     if(go(k+1))return true
     p[x]=q[y]=-1
   }
   return false
 }
 return go(0)
}
// Simple-cycle counts distinguish many classes and are independent of colours.
function spectrum(A){
 const used=A.map(()=>false),tally=Array(17).fill(0)
 for(let i=0;i<A.length;i++){
   function visit(u,d){
     used[u]=true
     for(const v of A[u]){
       if(v===i&&d>=2)tally[d+1]++
       if(d<15&&v>i&&!used[v])visit(v,d+1)
     }
     used[u]=false
   }
   visit(i,0)
 }
 return tally.map(x=>x/2)
}
function classify(A){
 const C=colors(A)
 const i=classes.findIndex(({B,D})=>isomorphic(A,B,C,D))
 if(i<0){
   const z=spectrum(A)
   assert(z[4]===0&&z[8]===0)
   classes.push({B:A,D:C});count.push(1)
   console.log(JSON.stringify({class:classes.length,blocks:A.slice(22),spectrum:z}))
 }else count[i]++
}
function report(){
 // Re-test representatives with all colour restrictions removed.
 const zero=Array(45).fill(0)
 for(let i=0;i<classes.length;i++)for(let j=0;j<i;j++)assert(!isomorphic(classes[i].B,classes[j].B,zero,zero))
 console.log(JSON.stringify({classes:classes.length,count}))
}
// Enumerate by smaller colour class, allowing both classes arbitrary high degrees.
const cap=+process.argv[2],side=+process.argv[3],limit=+process.argv[4]||8,gaps=+process.argv[5]||2
const strict=+process.argv[6]||0
const M=Math.floor((cap-side)/2)
if(M>30)throw Error('point cap')
const g=Array.from({length:cap+M+1},()=>[]),seen=new Uint8Array(cap+M+1)
const stop=new Int32Array(cap+M+1),start=new Int32Array(cap+M+1)
const bad=Array.from({length:cap*4},()=>new Float64Array(cap+M+1))
let calls=0,mask=0
const root=Number(process.argv[7])
assert(cap===45&&side===1&&limit===8&&gaps===2&&strict===0&&[0,1,2].includes(root))
const dist={}
function leaf(n,b,left){
 if(n+b!==45||left!==0)throw Error('relaxed completion')
 let free=0
 for(let i=0;i<n;i++){
   const B=new Float64Array(cap+M+1),t=-i-1
   B.fill(0)
   scan(i,0,B,t)
   for(let j=M;j<M+b;j++)if(B[j]!==t&&g[j].length!==2)free++
 }
 const k=[n,b,free,g.slice(0,n).map(a=>a.length).filter(x=>x>3),g.slice(M,M+b).map(a=>a.length).filter(x=>x>3)].join(';')
 if(k!=='22;23;0;4;')throw Error(k)
 classify(g.slice(0,45).map(A=>A.slice()))
 dist[k]=(dist[k]||0)+1
}
function add(u,v){g[u].push(v);g[v].push(u)}
function del(u,v){g[u].pop();g[v].pop()}
function scan(u,d,B,id){
 seen[u]=1
 for(let i=0;i<g[u].length;i++){
   const v=g[u][i]
   if(seen[v])continue
   if(d===0||d===2||d===6||d===14)B[v]=id
   if(d===1||d===5||d===13)mask|=1<<v
   if(d<limit-2)scan(v,d+1,B,id)
 }
 seen[u]=0
}
function run(u,n,b,lo,first,left){
 const t=++calls
 if(u===n){
   if(strict){
     const N=new Set
     for(let i=side===1?M:0;i<(side===1?M+b:n);i++)if(g[i].length===2){
       for(const j of g[i]){
         if(N.has(j)||(strict===2&&g[j].length>3))return
         N.add(j)
       }
     }
   }
   leaf(n,b,left);return
 }
 const degree=g[u].length
 if(degree>=(u===0?4:3)){run(u+1,n,b,M,0,left);return}
 if(side===0&&u&&degree===2&&left>0){
   stop[u]=1;run(u+1,n,b,M,0,left-1);stop[u]=0
 }
 const B=bad[u*4+degree]
 mask=1<<u;scan(u,0,B,t)
 const open=~mask
 for(let v=lo;v<M+b;v++){
   if(B[v]===t||stop[v]||u<start[v])continue
   add(u,v);run(u,n,b,v+1,first,left);del(u,v)
 }
 if(n+b>=cap)return
 const v=M+b
 let last=-1
 for(let a=first;a<=n&&a<M;a++){
   if(!(open>>a&1)||stop[a])continue
   if(a>u&&a<n&&g[a].length===1){if(g[a][0]===last)continue;last=g[a][0]}
   const na=n+(a===n?1:0)
   if(na+b+1>cap)continue
   if(side===1&&left>0&&a!==0&&(u!==0||degree<root)&&(strict!==2||(u!==0&&a!==0&&degree<3&&g[a].length<3))){
     add(u,v);add(a,v);stop[v]=1;run(u,na,b+1,v+1,a+1,left-1);stop[v]=0;del(a,v);del(u,v)
   }
   if(u===0&&degree<root)continue;mask=0;scan(a,0,B,t)
   const open2=open&~mask
   let prev=-1
   for(let c=a+1;c<=na&&c<M;c++){
     if(!(open2>>c&1)||stop[c])continue
     if(c>u&&c<na&&g[c].length===1){if(g[c][0]===prev)continue;prev=g[c][0]}
     const nc=na+(c===na?1:0)
     if(nc+b+1>cap)continue
     add(u,v);add(a,v);add(c,v);start[v]=c+1
     run(u,nc,b+1,v+1,a+1,left)
     del(c,v);del(a,v);del(u,v)
   }
 }
}
run(0,1,0,M,0,gaps)
console.log(JSON.stringify({cap,side,limit,gaps,calls,dist}))


report()
