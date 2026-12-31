// Enumerate by smaller colour class, allowing both classes arbitrary high degrees.
const cap=+process.argv[2],side=+process.argv[3],limit=+process.argv[4]||8,gaps=+process.argv[5]||2
const strict=+process.argv[6]||0
const loose=process.argv.includes('--loose')
if(!Number.isInteger(cap)||cap<4||![0,1].includes(side)||![8,16].includes(limit)||![1,2].includes(gaps)||![0,1,2].includes(strict))throw Error('Usage: node GPT-R014-blocks.mjs cap 0|1 8|16 1|2 0|1|2 [--loose]')
const M=Math.floor((cap-side)/2)
if(M>30)throw Error('point cap')
const g=Array.from({length:cap+M+1},()=>[]),seen=new Uint8Array(cap+M+1)
const stop=new Int32Array(cap+M+1),start=new Int32Array(cap+M+1)
const bad=Array.from({length:cap*4},()=>new Float64Array(cap+M+1))
let calls=0,mask=0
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
   console.log(JSON.stringify({cap,side,limit,gaps,calls,n,b,left,blocks:g.slice(M,M+b)}));process.exit(0)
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
   if(B[v]===t||stop[v]||(!loose&&u<start[v]))continue
   add(u,v);run(u,n,b,v+1,first,left);del(u,v)
 }
 if(n+b>=cap)return
 const v=M+b
 let last=-1
 for(let a=first;a<=n&&a<M;a++){
   if(!(open>>a&1)||stop[a])continue
   if(!loose&&a>u&&a<n&&g[a].length===1){if(g[a][0]===last)continue;last=g[a][0]}
   const na=n+(a===n?1:0)
   if(na+b+1>cap)continue
   if(side===1&&left>0&&(loose||strict!==2||(u!==0&&a!==0&&degree<3&&g[a].length<3))){
     add(u,v);add(a,v);stop[v]=1;run(u,na,b+1,v+1,a+1,left-1);stop[v]=0;del(a,v);del(u,v)
   }
   mask=0;scan(a,0,B,t)
   const open2=open&~mask
   let prev=-1
   for(let c=a+1;c<=na&&c<M;c++){
     if(!(open2>>c&1)||stop[c])continue
     if(!loose&&c>u&&c<na&&g[c].length===1){if(g[c][0]===prev)continue;prev=g[c][0]}
     const nc=na+(c===na?1:0)
     if(nc+b+1>cap)continue
     add(u,v);add(a,v);add(c,v);start[v]=c+1
     run(u,nc,b+1,v+1,a+1,left)
     del(c,v);del(a,v);del(u,v)
   }
 }
}
run(0,1,0,M,0,gaps)
console.log(JSON.stringify({cap,side,limit,gaps,calls,none:true}))
