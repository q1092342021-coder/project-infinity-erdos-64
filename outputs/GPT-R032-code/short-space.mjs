// The chords of an n-cycle have odd span. Compute the maximum avoiding all
// powers of two strictly below n. Independent enumeration via even edge sets.
import assert from 'node:assert/strict'
const pop=x=>{let j=0;for(;x;x&=x-1)j++;return j}
const bit=x=>1<<x
function solve(n){
 const all=n===32?-1:(1<<n)-1
 const rol=x=>((x<<1)&all)|((x>>>(n-1))&1)
 const ror=x=>(x>>>1)|((x&1)<<(n-1))
 const arcs=[],hist=[1],classes=new Map(),special=[0,0]
 let includeN=false
 for(let d=3;d<n/2;d+=2)for(let x=0;x<n;x++){
   let y=(x+d)%n,seg=0
   for(let i=x;i!==y;i=(i+1)%n)seg|=bit(i)
   arcs.push({d,x,y,seg,end:bit(x)|bit(y)})
 }
 // Choose a nonempty set of chords and either of the two possible
 // boundaries on the circle. The chord of largest index is mandatory.
 const stack=[],rings=[0],twice=[0],once=[0],many=[0]
 function cycle(m,e,k){
   let length=pop(e)+k
   if(length>(includeN?n:n-1) || (length&(length-1)) || length<4)return false
   let ends=rol(e)
   if((once[m]&e&ends)||(twice[m]&(e|ends)))return false
   const last=31-Math.clz32(m)
   let reached=bit(stack[last].y)
   let vertices=e|ends|once[m]|twice[m]
   while(reached!==vertices){
      let more=rol(reached&e)|ror(reached&ends)
      for(let f=m;f;f&=f-1){
        let j=31-Math.clz32(f&-f)
        if(stack[j].end&reached)more|=stack[j].end
      }
      if((more&~reached)===0)return false
      reached|=more
   }
   return true
 }
 function valid(z){
   const p=1<<(stack.length-1)
   for(let i=0;i<p;i++){
     const m=p+i,k=pop(m)
     many[m]=many[i]|(twice[i]&z.end)
     if(many[m])continue
     once[m]=once[i]|z.end
     twice[m]=twice[i]|(once[i]&z.end)
     let e=rings[m]=rings[i]^z.seg
     const len=k+(z.weight?z.weight-1:0)
     if(cycle(m,e,len)||cycle(m,e^all,len))return false
   }
   return true
 }
 function record(){
   let key
   for(let i=0;i<n;i++)for(const sign of [1,-1]){
     const s=stack.map(({d,x,y})=>d*n+((i+(sign>0?x:-y)+n)%n)).sort((a,b)=>a-b).join(',')
     if(key===undefined||s<key)key=s
   }
   classes.set(key,stack.map(({x,y})=>[x,y]))
 }
 function gen(i){
   for(let j=i;j<arcs.length;j++){
     let z=arcs[j]
     if(!i&&z.x!==0)continue
     stack.push(z)
     if(valid(z)){
       let k=stack.length
       hist[k]=(hist[k]??0)+1
       if(k===hist.length-1){
         if(hist[k]===1)classes.clear()
         record()
       }
       assert(k<11)
       if(n===32&&k===7)for(let x=0;x<30;x++)for(let y=x+2;y<32;y+=2){
         let seg=0
         for(let i=x;i<y;i++)seg|=bit(i)
         const path={x,y,seg,end:bit(x)|bit(y),weight:2}
         stack.push(path)
         assert.equal(valid(path),false)
         stack.pop()
       }
       if(n===32&&k===7){
         includeN=true
         const degree=Array(n).fill(2)
         for(let {x,y} of stack){degree[x]++;degree[y]++}
         let single=true
         for(let i=1;i<128;i++){
           if(many[i])continue
           if(cycle(i,rings[i],pop(i))||cycle(i,~rings[i],pop(i))){single=false;break}
         }
         if(single&&degree.every(d=>d<=4)&&degree.filter(d=>d===4).length<=1){
           let fives=0
           for(let x=0;x<31;x++)if(degree[x]===2)for(let y=x+1;y<32;y++)if(degree[y]===2){
             let seg=0
             for(let i=x;i<y;i++)seg|=bit(i)
             for(let w=2+((y-x)&1);w<=6;w+=2){
               const path={x,y,seg,end:bit(x)|bit(y),weight:w}
               stack.push(path)
               if(valid(path)){
                 assert.equal(w,5)
                 fives++
               }
               stack.pop()
             }
           }
           assert(fives<=1)
           special[fives]++
         }
         includeN=false
       }
       gen(j+1)
     }
     stack.pop()
   }
 }
 gen(0)
 if(n===32){
   assert.equal(hist.length,8)
   assert.equal(classes.size,134)
 }
 const items=[...classes.values()]
 console.log(JSON.stringify({n,special,hist,classes:items.length,example:items[0]}))
}
for(let n of [8,16,32])solve(n)
