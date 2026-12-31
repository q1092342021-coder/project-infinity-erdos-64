// Recheck independently with only high pairs, bit sets, and a coloured graph.
const V=Array.from({length:8},(_,i)=>i)
const mask=A=>A.reduce((s,i)=>s|1<<i,0)
const size=Array.from({length:256},(_,m)=>V.filter(x=>m>>x&1).length)
export function forwardAgain(A){
  const M=A.filter(S=>S.length===2)
  return M.length<2||(M.length<=3&&size[mask(M.flat())]<2*M.length)
}
function forbidden(A,T){
  // Collapse each white vertex into its own colour of clique on its neighbours.
  // A simple cycle in the incidence graph must use each colour at most once.
  const adj=V.map(()=>[])
  A.concat(T).forEach((S,i)=>{
     for(const u of S)for(const v of S)if(u!==v)adj[u].push([v,1<<i])
  })
  return T.some(([a,b],i)=>{
     function walk(x,black,colours){
        for(const [y,c] of adj[x]){
           if(c&colours)continue
           if(y===a&&[2,4,8].includes(size[black]))return true
           if(!(black>>y&1)&&walk(y,black|1<<y,colours|c))return true
        }
        return false
     }
     return walk(b,(1<<a)|(1<<b),1<<(A.length+i))
  })
}
function* match(U,T=[]){
   if(U.length<2||T.length===3){yield T;return}
   const [x,...rest]=U
   yield* match(rest,T)
   for(const y of rest)yield* match(rest.filter(a=>a!==y),T.concat([[x,y]]))
}
export function reverseAgain(A, stronger=false){
  const deg=V.map(x=>A.filter(S=>S.includes(x)).length)
  const blocks=A.map(mask), base=mask(V.filter(x=>!(deg[x]&1)))
  function valid(m){
    if(stronger&&size[m]===2&&blocks.some(S=>size[S]<3&&(m&S)))return false
    return size[m]>=2&&(size[m]>3||blocks.every(S=>size[S&m]<=1))
  }
  // Dropping a singleton high record preserves the choices that leave
  // the initial odd mask unchanged there, so it suffices to try pairs.
  for(const T of match(V.filter(x=>deg[x]<3))){
    const possible=T.reduce((states,[x,y])=>states.flatMap(s=>[s^(1<<x),s^(1<<y)]),[base])
    if(possible.every(valid)&&!forbidden(A,T))return true
  }
  return false
}
