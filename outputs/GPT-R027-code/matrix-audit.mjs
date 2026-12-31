// Independent check using disjunctions of binary inequalities.
// Each switch endpoint of each record is a separate variable.
// For every partition of a diagonal into two sets to be hit, at least one
// set must show two different arm choices. Use elimination over parity.
import assert from 'node:assert/strict'
function* orders(names){
 if(!names.length){yield [];return}
 for(const x of names)for(const t of orders(names.filter(y=>x!==y)))yield [x,...t]
}
const U=[0,1,2],P=[...orders(U)]
function test(M){
  let v=0
  const records=M.map((c,j)=>Array.from({length:c},()=>[
    U.map(i=>i===Math.floor(j/3)?-1:v++),
    U.map(i=>i===j%3?-1:v++)
  ]))
  assert.equal(v,48)
  const clauses=[]
  // For each permutation choose distinct joints, then the two sides
  // whose arm would be deleted. Test every partition of the records.
  for(const p of P){
    const items=p.flatMap((j,i)=>records[3*i+j])
    for(const a of U)for(const b of U)if(a<b)for(const left of [0,1])for(const right of [0,1]){
       for(let bits=0;bits<2**items.length;bits++){
          const groups=[[],[]]
          items.forEach((r,i)=>{
             if((bits>>i)&1)groups[0].push(r[left][left?p[a]:a])
             else groups[1].push(r[right][right?p[b]:b])
          })
          if(groups.some(G=>G.includes(-1)))continue
          const clause=groups.flatMap(G=>G.slice(1).map(y=>[G[0],y]))
          clauses.push(clause)
       }
    }
  }
  function solve(ids){
    let best=Infinity,X,Y
    for(const row of clauses){
       let count=0,x,y,ok=false
       for(const [a,b] of row){
          if(ids[a]===-ids[b]){ok=true;break}
          if(ids[a]!==ids[b]){count++;x=ids[a];y=ids[b]}
       }
       if(ok)continue
       if(!count)return false
       if(count<best){best=count;X=x;Y=y}
    }
    if(best===Infinity)return true
    const setTo=t=>ids.map(z=>z===X?t:z===-X?-t:z)
    return solve(setTo(-Y))||(best>1&&solve(setTo(Y)))
  }
  return solve(Array.from({length:v},(_,i)=>i+1))
}
const forms=new Set()
function gen(prefix,n){
  if(prefix.length<8){for(let d=0;d<=n;d++)gen(prefix.concat(d),n-d);return}
  const M=prefix.concat(n)
  if(!M.includes(0)||!P.every(p=>{
    const weights=p.map((j,i)=>M[3*i+j])
    return weights.reduce((a,b)=>a+b)>=(weights.includes(0)?4:3)
  }))return
  let best=null
  for(const r of P)for(const c of P){
     const f=r.map(i=>c.map(j=>M[3*i+j]))
     for(const s of [f.flat(),U.flatMap(j=>U.map(i=>f[i][j]))]){
        const x=s.join(',')
        if(!best||x<best)best=x
     }
  }
  forms.add(best)
}
gen([],12)
assert.equal(forms.size,12)
const kept=[...forms].filter(s=>test(s.split(',').map(Number))).map(x=>x.replaceAll(',','')).sort()

assert.deepEqual(kept,['000222222','011111133','011112123','011122122'])
const after=kept.filter(s=>P.every(p=>{
 const w=p.map((j,i)=>Number(s[3*i+j]))
 return !w.includes(0)||!w.includes(1)||!w.includes(3)
}))
assert.deepEqual(after,['000222222','011122122'])
console.log(JSON.stringify({tested:forms.size,kept,after}))
