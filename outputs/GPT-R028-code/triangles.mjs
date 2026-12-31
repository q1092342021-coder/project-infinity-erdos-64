import assert from 'node:assert/strict'
const sum=(a,b,c=[0])=>[...new Set(a.flatMap(x=>b.flatMap(y=>c.map(z=>x+y+z))))].sort((a,b)=>a-b)
const union=(a,b)=>[...new Set([...a,...b])].sort((a,b)=>a-b)
const sets=[{n:1,a:[[1],[1],[1]]}]
let closed=false
for(let i=0;i<6;i++){
 const size=sets.length
 function* choices(){
    for(let j=0;j<size;j++){
       const {n,a}=sets[j]
       for(let r=0;r<3;r++)for(let s=0;s<3;s++)if(r!==s)
        yield {n,b:a[r],c:a[s],d:a[3-r-s]}
    }
 }
 const seen=new Set(sets.map(x=>JSON.stringify(x.a)))
 for(const x of choices())for(const y of choices())for(const z of choices()){
    if(sum(x.b,y.b,z.b).some(s=>(s&(s-1))===0))continue
    const make=(p,q,r)=>union(sum(p.c,q.d),sum(p.d,q.c,r.b))
    const a=[make(x,y,z),make(y,z,x),make(z,x,y)].sort((u,v)=>u[0]-v[0])
    const v=JSON.stringify(a)
    if(seen.has(v))continue
    seen.add(v);sets.push({n:x.n+y.n+z.n,a})
 }
 console.log(i,sets.length,JSON.stringify(sets.slice(size,Math.min(size+3,sets.length))))
 if(size===sets.length){closed=true;break}
 if(sets.length>20)break
}
assert(closed)
const range=(lo,hi)=>Array.from({length:hi-lo+1},(_,i)=>lo+i)
const expect=[[1,1,1],[3,2,2],[7,3,4],[15,4,6]].map(([n,p,q])=>({n,a:[p,p,q].map(lo=>range(lo,n))}))
assert.deepEqual(sets,expect)
for(const x of sets)for(const y of sets)if(x.n+y.n>2)
 for(const a of x.a)for(const b of y.a)
  assert(sum(a,b).some(i=>[4,8,16].includes(i)))
console.log('Passed triangle closure and all double links.')
