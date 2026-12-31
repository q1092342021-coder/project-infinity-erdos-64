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

function pairing(z,A){
 const to=b=>b+(b<z?1:-1), bkwd=x=>x<z?x-1:x+1
 const partner=x=>x%8===2?32:33
 const P=[]
 for(const b of A){
   const w=to(b)
   if(w%4===0)P.push(b,w)
   else for(const y of g[partner(w)])if(y!==w&&A.has(bkwd(y))&&b<bkwd(y))P.push(b,bkwd(y))
 }
 assert.equal(P.length,12)
 return P
}
function alt(P){
 const isEnd=Array(34).fill(-1),used=Array(34).fill(false);used[0]=true
 P.forEach((x,i)=>{isEnd[x]=i})
 const dr=Array(12).fill(-1)
 let sols=[]
 function rec(pos,left){
   while(pos<12&&dr[pos]>=0)pos++
   if(pos===12){
      if(left===0)sols.push([...dr]);return
   }
   const a=P[pos];used[a]=true
   function walk(x,budget){
      for(const y of g[x])if(!used[y]){
         const t=isEnd[y];used[y]=true
         if(t!==-1){
             dr[pos]=t;dr[t]=pos;rec(pos+1,budget)
             dr[pos]=dr[t]=-1
         }else if(budget>0)walk(y,budget-1)
         used[y]=false
      }
   }
   walk(a,left)
   used[a]=false
 }
 rec(0,6)
 return sols
}
const base=Array.from({length:12},(_,i)=>i^1)
const match=[],tmp=Array(12).fill(-1)
function connected(F,H){
 let x=0,c=0
 do {x=F[H[x]];c++} while(x!==0)
 return c===6
}
function all(pos){
 while(pos<12&&tmp[pos]!==-1)pos++
 if(pos===12){if(connected(tmp,base))match.push([...tmp]);return}
 for(let k=pos+1;k<12;k++)if(tmp[k]===-1){
   tmp[pos]=k;tmp[k]=pos;all(pos+1);tmp[pos]=tmp[k]=-1
 }
}
all(0)
assert.equal(match.length,3840)
function score(P){
 const F=alt(P)
 const cand=F.filter(f=>f.some((v,i)=>v!==base[i]))
 if(cand.length+1!==F.length)return [F.length,0]
 let n=0
 for(const H of match)if(!cand.some(f=>connected(f,H)))n++
 return [F.length,n]
}

for(let z=4;z<=28;z+=4)for(const c of labelings(z)){
 hit("total")
 if(!pass(c))continue
 hit("parity")
 const {A}=c
 if(A.has(1)!==A.has(3)||A.has(31)!==A.has(29))continue
 hit('f')
 hit(A.has(1)===A.has(31)?'same':'mixed')
 hit('z'+z)
 for(let s of [0,1]){
   const F=s?A:new Set(R.filter(x=>x%2&&!A.has(x)))
   const [k,n]=score(pairing(z,F))
   hit('k'+k);assert.ok(n>0)
 }
}
console.log(stats)
assert.deepEqual(stats,{total:10080,parity:6686,f:1774,mixed:1162,same:612,z4:236,z8:262,z12:262,z16:254,z20:262,z24:262,z28:236,k1:192,k2:724,k3:1012,k4:876,k5:500,k6:176,k7:68})
