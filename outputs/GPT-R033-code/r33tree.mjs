// Shortest-span normalization, unrestricted odd-span chords.
import assert from 'node:assert/strict'
const n=32, g=Array.from({length:n},(_,i)=>[(i+31)%32,(i+1)%32])
const seen=new Uint8Array(n)
const goal=Number(process.argv[2]),cutoff=Number(process.argv[3]??5000)
assert(Number.isInteger(goal)&&goal>=0&&goal<=7&&cutoff>0)
let hits=0,queue=[],classes=new Set(),graphs=[],rows=[]

function saturated(){
 // Identify orbits under rotations and both directions. No exchange of
 // edges outside the fixed original ring is made.
 let key
 for(let k=0;k<n;k++)for(let d of [-1,1]){
   const row=queue.map(([i,j])=>{
     const a=(k+d*i+32)%32,b=(k+d*j+32)%32
     return Math.min(a,b)*32+Math.max(a,b)
   }).sort((a,b)=>a-b).join(',')
   if(key===undefined||row<key)key=row
 }
 if(!classes.has(key))graphs.push(queue.slice())
 classes.add(key)

}
function forbidden(i){
 let ban=0
 function dfs(x,d){
  if(d===1||d===3||d===7||d===15)ban|=1<<x
  if(d===15)return
  seen[x]=1
  for(const y of g[x])if(!seen[y])dfs(y,d+1)
  seen[x]=0
 }
 dfs(i,0)
 return ban
}
function extend(a,b,shortest){
 if(queue.length===goal){
   hits++
   saturated()
   return
 }
 const last=queue.length===0?0:30
 for(let x=a;x<=last;x+=2){
   const bad=forbidden(x)
   for(let y=x===a?b:1;y<(queue.length===0?16:32);y+=2){
     if(bad>>y&1)continue
     let dist=Math.min(Math.abs(x-y),32-Math.abs(x-y))
     if(dist<shortest)continue
     queue.push([x,y])
     g[x].push(y);g[y].push(x)
     extend(x,y+2,shortest||dist)
     g[x].pop();g[y].pop()
     queue.pop()
   }
 }
}
extend(0,1,0)
console.log(JSON.stringify({goal,hits,classes:graphs.length}))
for(let row of graphs){
 let A=Array.from({length:32},(_,i)=>[(i+1)%32,(i+31)%32])
 for(let [a,b] of row){A[a].push(b);A[b].push(a)}
 let count=0
 function hamilton(x,b,d){
   if(d===32){if(A[x].includes(0))count++;return}
   for(let z of A[x])if(!(b>>z&1))hamilton(z,b|1<<z,d+1)
 }
 hamilton(0,1,1)
 if(count!==2||A.some(x=>x.length>4)||A.filter(x=>x.length===4).length>1)continue
 let pairs=[]
 let mark=new Uint8Array(32)
 for(let i=0;i<32;i++){
   const bad=new Int32Array(16)
   function walk(x,d){
     for(let z=4;z<=32;z*=2)if(d<z)bad[z-d]|=1<<x
     if(d===31)return
     mark[x]=1
     for(let z of A[x])if(!mark[z])walk(z,d+1)
     mark[x]=0
   }
   walk(i,0)
   for(let j=i+1;j<32;j++)for(let d=2;d<=8;d++)if(!((d+i+j)&1)&&!(bad[d]>>j&1)){
     if(d<=8)pairs.push([i,j,d])
   }
 }
 rows.push({edges:row,pairs})
}
console.log("bases",rows.length)
let total=0,survive=[],max=0,instant=0,peak=0
const volume=[0,1,3,7,13]
function solve(index){
 const row=rows[index],G=Array.from({length:32},(_,i)=>[(i+31)%32,(i+1)%32]),color=G.map((_,i)=>i%2)
 for(let [x,y] of row.edges){G[x].push(y);G[y].push(x)}
 const absent=new Set()
 const ears=[],hist=[]
 let counter=0
 function dfs(){
   if(++counter>cutoff){survive.push([index,ears.slice()]);return false}
   const n=G.length
   peak=Math.max(peak,n)
   assert(n<1000)
   assert(G.every(a=>a.length>=2&&a.length<=4))
   hist[n]=(hist[n]??0)+1
   const free=G.flatMap((a,i)=>a.length===2?[i]:[])
   const high=G.some(a=>a.length===4)
   const open=G.map((a,i)=>a.length===2||i<32&&!high)
   const list=[]
   if(n===32){
     for(const [x,y,d] of row.pairs)if(open[x]&&open[y]&&d<=8&&(G[x].length===2||G[y].length===2))list.push([x,y,d])
   }else {
     const seen=new Uint8Array(n)
     for(let i of free){
       const masks=new Int32Array(n)
       function walk(x,d){
         masks[x]|=1<<d
         if(d===31)return
         seen[x]=1
         for(let z of G[x])if(!seen[z])walk(z,d+1)
         seen[x]=0
       }
       walk(i,0)
       for(let j=0;j<n;j++)if(open[j]&&i!==j&&(j>i||G[j].length!==2)){
         const a=Math.min(i,j),b=Math.max(i,j)
         for(let d=2-(color[i]^color[j]);d<=(G[j].length===2?8:4);d+=2){
           if(d===1&&(b<32||G[i].includes(j)))continue
           if(absent.has(a*10000+b*10+d))continue
           let ok=true
           for(let p=4;p<=32;p*=2)if(p>d&&((masks[j]>>>(p-d))&1)){ok=false;break}
           if(ok)list.push([a,b,d])
         }
       }
     }
   }
   list.sort((a,b)=>a[2]-b[2])
   function proves(k){
     const lim=Array(n).fill(4),clash=[]
     for(let u=k;u<list.length;u++){
       let [i,j,d]=list[u]
       lim[i]=Math.min(lim[i],d-1)
       lim[j]=Math.min(lim[j],d-1)
       if(G[i].length===2&&G[j].length===2)clash.push(list[u])
     }
     function best(){
       let upper=n-13
       for(const i of free)upper+=volume[lim[i]]
       if(upper<=144)return false
       let p=clash.findIndex(([i,j,d])=>lim[i]+lim[j]>=d)
       if(p<0)return true
       const [i,j,d]=clash[p],a=lim[i],b=lim[j]
       let ok=false
       for(let t=d-1-b;t<=a&&!ok;t++){
         lim[i]=t;lim[j]=d-1-t
         ok=best()
       }
       lim[i]=a;lim[j]=b
       return ok
     }
     return best()
   }
   const struck=[]
   for(let k=0;k<=list.length;k++){
     if(proves(k)){
       for(let a of struck)absent.delete(a)
       return true
     }
     if(k===list.length){survive.push([index,ears.slice(),'empty']);return false}
     const [x,y,d]=list[k]
     function add(a,b){G[a].push(b);G[b].push(a)}
     let v=x
     for(let i=1;i<d;i++){
       color.push(color[v]^1);G.push([])
       add(v,G.length-1);v=G.length-1
     }
     add(v,y)
     ears.push([x,y,d])
     if(!dfs())return false
     ears.pop()
     G[x].pop();G[y].pop();G.length=n;color.length=n
     const id=x*10000+y*10+d
     assert(!absent.has(id))
     absent.add(id);struck.push(id)
   }
 }
 let done=dfs();total+=counter
 if(counter===1&&done)instant++
 max=Math.max(max,counter)
 if(!done||process.argv.includes('--verbose'))console.log(index,counter,done,JSON.stringify(hist.slice(32)))
}
for(let i=0;i<rows.length;i++){
 if(i%500===0)console.log('base',i,'nodes',total,'unresolved',survive.length)
 solve(i)
}
const summary={goal,hits,classes:graphs.length,bases:rows.length,instant,max,peak,total,remain:survive.length}
console.log(JSON.stringify(summary))
assert.equal(survive.length,0)
if(goal===6)assert.deepEqual([hits,graphs.length,rows.length,instant,total],[7733,1755,1156,1111,1646])
if(goal===5)assert.deepEqual([hits,graphs.length,rows.length,total],[28808,7200,5130,15794])
