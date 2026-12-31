// GPT-R023. Check the general two-cycle lemma for k black and k+1 white
// vertices. Graphs are labelled and each black vertex has degree >= 3.
import assert from 'node:assert/strict'
const range=n=>Array.from({length:n},(_,i)=>i)
const count=n=>n===0?0:1+count(n&(n-1))
function* words(letters,len,used=[]){
  if(used.length===len){yield used;return}
  for(const x of letters)if(!used.includes(x))yield* words(letters,len,[...used,x])
}
function verify(k){
  const X=range(k),W=range(k+1)
  const options=range(2**W.length).filter(m=>count(m)>=3)
  const size=options.length**k
  const cycles=[]
  const first=new Uint16Array(size),second=new Uint16Array(size)
  const include=range(2**W.length).map(mask=>range(options.length).filter(i=>(mask&options[i])===mask))
  function mark(i,key,row,num){
    if(i===k){
      if(!first[key])first[key]=num
      else if(!second[key])second[key]=num
      else second[key]=65535
      return
    }
    for(const t of include[row[i]])mark(i+1,key*options.length+t,row,num)
  }
  for(const R of words(X,k,[0]))for(const C of words(W,k)){
    if(C[0]>=C[k-1])continue
    const row=X.map(()=>0)
    for(let i=0;i<k;i++)row[R[i]]=(1<<C[i])|(1<<C[(i+k-1)%k])
    const num=cycles.push({row,z:W.find(j=>!C.includes(j))})
    assert(num<65535)
    mark(0,0,row,num)
  }
  assert.equal(cycles.length,[0,0,3,24,360][k])
  let withTwo=0,minWhiteTwo=0
  const omitted={}
  for(let key=0;key<size;key++){
    if(!second[key]||second[key]===65535)continue
    const P=cycles[first[key]-1],Q=cycles[second[key]-1]
    assert.equal(P.z,Q.z)
    const adj=X.map(i=>options[Math.floor(key/options.length**(k-i-1))%options.length])
    const degrees=W.map(j=>adj.filter(r=>r&(1<<j)).length)
    assert.equal(degrees[P.z]%2,1)
    for(const i of X){
      if(adj[i]&(1<<P.z))assert.equal(P.row[i],Q.row[i])
      if((adj[i]&(1<<P.z))||P.row[i]!==Q.row[i])assert.equal(count(adj[i]),3)
    }
    withTwo++
    if(Math.min(...degrees)>=2)minWhiteTwo++
    omitted[degrees[P.z]]=(omitted[degrees[P.z]]||0)+1
  }
  console.log({k,size,cycles:cycles.length,withTwo,minWhiteTwo,omitted})
}
for(const k of [2,3,4])verify(k)
