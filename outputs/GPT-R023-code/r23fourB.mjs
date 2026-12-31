// Adversarial examples for the equality case of the two-cycle lemma:
// force an omitted white neighbour of degree three rather than one.
import assert from 'node:assert/strict'
function test(k){
  const V=Array.from({length:k},(_,i)=>i),Z=k
  const base=V.map(i=>[i,(i+1)%k])
  const nonedge=i=>V.filter(w=>!base[i].includes(w))
  const nbr=V.map(i=>[...base[i],null])
  const white=V.map(i=>[i,(i-1+k)%k]);white.push([])
  let n=0
  function count(){
    let c=0, found=[]
    function rec(t,b,ss,s0,start,steps){
      for(const w of nbr[b])if(!(s0>>w&1)){
         if(t===k){
            if(w>start&&white[w].includes(0)){
               c++;found.push([...steps,w])
               if(c>2)return
            }
            continue
         }
         for(const u of white[w])if(!(ss>>u&1)){
            rec(t+1,u,ss|1<<u,s0|1<<w,t===1?w:start,[...steps,w,u])
            if(c>2)return
         }
      }
    }
    rec(1,0,1,0,null,[0])
    return {c,found}
  }
  function choose(i,T){
    if(i===k){
       n++
       const {c,found}=count()
       assert.notEqual(c,2,JSON.stringify({k,n,nbr,found}))
       return
    }
    for(const w of T.includes(i)?[Z]:nonedge(i)){
       white[w].push(i);nbr[i][2]=w
       choose(i+1,T)
       white[w].pop()
    }
  }
  for(let a=2;a<=k-4;a++)for(let b=a+2;b<=k-2;b++){
     choose(0,[0,a,b])
  }
  assert.equal(n,(k-4)*(k-5)/2*(k-2)**(k-3))
  console.log({k,checked:n,withExactlyTwo:0})
}
for(let k=6;k<=9;k++)test(k)
