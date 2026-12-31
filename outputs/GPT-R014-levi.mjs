// Second implementation. A path is a sequence of points with distinct
// connecting lines. A point may occur only once, as may a line. No total
// order cap and no upper bound on a vertex degree.
import assert from 'node:assert/strict'
const m=+process.argv[2],K=+process.argv[3]||16
assert(Number.isInteger(m)&&3<=m&&m<100&&(K===8||K===16))
const points=Array.from({length:m},()=>[])
const lines=Array.from({length:3*m},()=>[])
const ancestors=new Int32Array(3*m)
const pointOnStack=new Uint8Array(m),lineOnStack=new Uint8Array(3*m)
const bans=Array.from({length:3*m},()=>new Float64Array(4*m))
const pairs=Array.from({length:3*m},()=>new Float64Array(4*m))
let total=0,pivots=0
function toggle(x,l,on){
 if(on){lines[l].push(x);points[x].push(l)}
 else {lines[l].pop();points[x].pop()}
}
const steps=K/2-1
function walk(p,depth,table,stamp,needLines){
 pointOnStack[p]=1
 const hot=(depth===0||depth===1||depth===3||depth===7)
 if(hot)table[p]=stamp
 const A=points[p]
 if(depth<steps||needLines)for(let j=0;j<A.length;j++){
   const l=A[j]
   if(lineOnStack[l])continue
   if(needLines&&hot)table[m+l]=stamp
   if(depth===steps)continue
   const B=lines[l]
   lineOnStack[l]=1
   for(let i=0;i<B.length;i++)if(!pointOnStack[B[i]])walk(B[i],depth+1,table,stamp,needLines)
   lineOnStack[l]=0
 }
 pointOnStack[p]=0
}
function twin(x,p,n){
 return x>p&&x<n&&points[x].length===1?points[x][0]:-2
}
function search(p,np,nl,old,newPartner){
 const serial=++total
 if(p===np){
   console.log(JSON.stringify({m,K,total,pivots,np,nl,lines:lines.slice(0,nl)}));process.exit(0)
 }
 if(points[p].length>=3){search(p+1,np,nl,0,0);return}
 const h=3*p+points[p].length,B=bans[h],C=pairs[h]
 walk(p,0,B,serial,true)
 for(let l=old;l<nl;l++)if(B[m+l]!==serial&&p>ancestors[l]){
   toggle(p,l,true)
   search(p,np,nl,l+1,newPartner)
   toggle(p,l,false)
 }
 let q=-1
 for(let x=newPartner;x<=np&&x+1<m;x++){
   if(B[x]===serial)continue
   const f=twin(x,p,np)
   if(f>=0&&f===q)continue
   if(f>=0)q=f
   const id=++pivots, mid=Math.max(np,x+1)
   let active=false,r=-1
   for(let y=x+1;y<=mid&&y<m;y++){
     if(B[y]===serial)continue
     if(y<np){
       if(!active){walk(x,0,C,id,false);active=true}
       if(C[y]===id)continue
     }
     const a=twin(y,p,mid)
     if(a>=0&&a===r)continue
     if(a>=0)r=a
     toggle(p,nl,true);toggle(x,nl,true);toggle(y,nl,true);ancestors[nl]=y
     search(p,Math.max(mid,y+1),nl+1,nl+1,x+1)
     toggle(y,nl,false);toggle(x,nl,false);toggle(p,nl,false)
   }
 }
}
search(0,1,0,0,0)
console.log(JSON.stringify({m,K,total,pivots,none:true}))
