const profiles=['2221220100','2111100221','2211120202','2111210322','2111200221','2211100001','2211230202','2211221102']
// Recheck independently with only high pairs, bit sets, and a coloured graph.
const V=Array.from({length:8},(_,i)=>i)
const mask=A=>A.reduce((s,i)=>s|1<<i,0)
const size=Array.from({length:256},(_,m)=>V.filter(x=>m>>x&1).length)
const newProfiles=['1000000111','1002002100','2000122111','2203106010','2600001121','0025102020','0212000212','0112000213','0661020110']
function graph(A){
  const N=Array.from({length:15},()=>[])
  A.forEach((S,i)=>S.forEach(v=>{N[v].push(8+i);N[8+i].push(v)}))
  const result=N.map(()=>N.map(()=>0))
  for(let s=0;s<15;s++){
    function walk(v,path){
       if(path.length===3)result[s][v]|=1
       if(path.length===5)result[s][v]|=2
       if(path.length===7){result[s][v]|=4;return}
       for(const w of N[v])if(!path.includes(w))walk(w,path.concat(w))
    }
    walk(s,[s])
  }
  return result
}
function excluded(L,T){
   if(T.length===5){
      if(matchedFive(L,T,newProfiles))return true
      if(T.some(a=>T.every(b=>a===b||(L[a][b]&1))))return true
      if(!T.some(a=>T.every(b=>a===b||L[a][b])))return false
      return matchedFive(L,T)
   }
   if(T.length!==4)return false
   for(const e of T)for(const y of T)for(const a of T)for(const b of T){
      if(new Set([e,y,a,b]).size!==4)continue
      // Ignore the 8-step option for old four-terminal profiles.
      const EY=L[e][y]&3, EA=L[e][a]&3, EB=L[e][b]&3, YA=L[y][a]&3, YB=L[y][b]&3
      // 111000, 322000, 221100, 312100, 213100, 312200, 221210, 231220.
      if((EY&EA&EB&1)||
         (EY===3&&(EA&EB&2))||
         ((EY&EA&2)&&(EB&YA&1))||
         (EY===3&&(EA&YA&1)&&(EB&2))||
         ((EY&2)&&(EA&YA&1)&&EB===3)||
         (EY===3&&(EA&1)&&(EB&YA&2))||
         ((EY&EA&YA&2)&&(EB&YB&1))||
         ((EY&YA&YB&2)&&EA===3&&(EB&1)))return true
   }
   return false
}
function matchedFive(L,T,targets=profiles){
  for(const e of T)for(const y of T)for(const a of T)for(const b of T)for(const o of T){
    if(new Set([e,y,a,b,o]).size!==5)continue
    const s=[L[e][y],L[e][a],L[e][b],L[e][o],L[y][a],L[y][b],L[y][o],L[a][b],L[a][o],L[b][o]]
    if(targets.some(p=>[...p].every((v,i)=>!(+v&~s[i]))))return true
  }
  return false
}
export function forwardAgain(A){
  const T=A.flatMap((S,i)=>S.length===2?[8+i]:[])
  return T.length===5&&matchedFive(graph(A),T,newProfiles)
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
export function reverseAgain(A){
  const L=graph(A),known=new Map()
  const deg=V.map(x=>A.filter(S=>S.includes(x)).length)
  const blocks=A.map(mask), base=mask(V.filter(x=>!(deg[x]&1)))
  function valid(m,spent){
    if(size[m]===3){
      const [i,j,k]=V.filter(x=>m>>x&1)
      if((L[i][j]&L[j][k]&L[i][k]&2)){
        let capacity=3-spent
        for(const S of blocks)if(!(S&m))capacity+=3-size[S]
        if(capacity<6)return false
      }
    }
    if(size[m]===4||size[m]===5){
      if(!known.has(m))known.set(m,!excluded(L,V.filter(x=>m>>x&1)))
      return known.get(m)
    }
    if(size[m]===2&&blocks.some(S=>size[S]<3&&(m&S)))return false
    return size[m]>=2&&(size[m]>3||blocks.every(S=>size[S&m]<=1))
  }
  // Dropping a singleton high record preserves the choices that leave
  // the initial odd mask unchanged there, so it suffices to try pairs.
  for(const T of match(V.filter(x=>deg[x]<3))){
    const possible=T.reduce((states,[x,y])=>states.flatMap(s=>[s^(1<<x),s^(1<<y)]),[base])
    if(possible.every(s=>valid(s,T.length))&&!forbidden(A,T))return true
  }
  return false
}
