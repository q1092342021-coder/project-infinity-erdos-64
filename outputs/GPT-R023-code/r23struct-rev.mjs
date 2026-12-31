import assert from 'node:assert/strict'
const R=Array.from({length:32},(_,i)=>i),g=R.map(i=>[(i+1)%32,(i+31)%32])
g.push([],[])
for(let i=2;i<32;i+=4){
 const a=i%8===2?32:33
 g[a].push(i);g[i].push(a)
}
function* comb(a,n){
 if(!n){yield [];return}
 for(let i=0;i<=a.length-n;i++)for(const v of comb(a.slice(i+1),n-1))yield [a[i],...v]
}
function* labelings(z){
 const arcs=[R.slice(1,z).filter(x=>x%2),R.slice(z+1).filter(x=>x%2).reverse()]
 const free=R.filter(x=>x&&x!==z&&x%4===0)
 const back=x=>x<z?x-1:x+1
 for(const t1 of comb(g[32],2))for(const t2 of comb(g[33],2))
 for(const F of comb(free,3))for(const l of [z-1,z+1]){
  const A=new Set([...t1,...t2,...F].map(back)); A.add(l)
  yield {z,arcs,A}
 }
}
function side(c,s){
 const {arcs,z,A}=c
 const col=x=>+A.has(x)
 // omitted color s (1=A), retaining black, then retaining white
 let n=0,m=0,l=0
 const p=[[],[]]
 for(const L of arcs)for(let i=0;i<L.length;i++){
  const b=L[i],w=b+(b<z?1:-1)
  if(col(b)!==s)continue
  if(w!==z){
    const inside=col(L[i+1])===s
    if(w%4===0)n+=inside
    else p[w%8===2?0:1].push(inside)
  }
  // Omitted black. Its PQ-white neighbor is cubic so always contributes.
  // R-exclusive predecessor contributes if retained. Double at z if last.
  if(i===0)l++
  else m+=((col(L[i-1])===s)^(w===z))
 }
 for(const P of p) {assert.equal(P.length,2);n+=P[0]===P[1]}
 // h gives one R edge. If l=1 it may choose omitted so cancel, l=2 => 1 remains.
 m+=l===2
 return [n,m]
}
const stats={}
function hit(k){stats[k]=(stats[k]||0)+1}
function pass(c){
 const E=side(c,1), F=side(c,0)
 return Math.min(...E,...F)>=2
}


function test(c,s){
 const {arcs,z,A}=c
 const col=x=>+A.has(x)
 // Each defect lists the omitted whites that can realize it.
 // A spoke pair with retained successors can leave either successor deficient.
 // A spoke pair with omitted successors leaves one deficient high black.
 const defects=[], p=[[],[]], D=new Set()
 for(const L of arcs)for(let i=0;i<L.length;i++){
  const b=L[i],w=b+(b<z?1:-1)
  if(col(b)!==s)continue
  D.add(b)
  if(w!==z){
    const inside=col(L[i+1])===s
    if(w%4===0){if(inside)defects.push([w])}
    else p[w%8===2?0:1].push({inside,w})
  }
 }
 for(const P of p)if(P[0].inside===P[1].inside)defects.push(P.map(a=>a.w))
 assert.equal(defects.length,side(c,s)[0])
 const dd=q=>g[q].filter(j=>D.has(j))
 if(defects.length===2){
   for(const q of defects[0])for(const d of defects[1]){
      if(dd(q).some(j=>dd(d).includes(j)))return 'two'
   }
 }
 if(defects.length===3){
   for(const [i,j,k] of [[0,1,2],[1,2,0],[2,0,1]]){
    for(const q of defects[i])for(const d of defects[j])for(const t of defects[k]){
      if(dd(q).some(v=>dd(d).includes(v))&&dd(q).some(v=>dd(t).includes(v)))return 'three'
    }
   }
 }
 return ''
}

function rev(c,s){
 const {arcs,z,A}=c
 const col=x=>+A.has(x)
 let ans=''
 for(let h=0;h<=1;h++){
   const q=[], D=new Set()
   let n=0
   for(const [idx,L] of arcs.entries())for(let i=0;i<L.length;i++){
    const b=L[i],w=b+(b<z?1:-1)
    if(col(b)!==s)continue
    if(w!==z)D.add(w)
    let r=1+(w===z)+(i?col(L[i-1])!==s:idx===h)
    if(r!==2)n++
    if(r===1)q.push(b)
   }
   if(q.length!==n||n>3)continue
   assert(n>=2)
   for(const b of q)for(const j of g[b])if(D.has(j)&&g[j].some(d=>q.includes(d)&&d!==b)){
     if(n===2)return 'two'
     if(g[b].some(p=>D.has(p)&&p!==j&&p%4===0&&g[p].some(f=>q.includes(f)&&b!==f)))ans='three'
   }
 }
 return ans
}
for(let z=4;z<=28;z+=4)for(const c of labelings(z)){
 if(!pass(c))continue
 const {A}=c
 if(A.has(1)!==A.has(3)||A.has(31)!==A.has(29))continue
 const v=[test(c,1),test(c,0)].sort().join('+')
 if(v!=='+')continue
 hit('f')
 const r=[rev(c,1),rev(c,0)].sort().join('+'); hit(r)
 if(r==='+')hit(A.has(1)===A.has(31)?'same':'mixed')
}
console.log(stats)
assert.deepEqual(stats,{f:962,'+':938,mixed:718,'+three':24,same:220})
