// Recheck independently with only high pairs, bit sets, and a coloured graph.
const V=Array.from({length:8},(_,i)=>i)
const mask=A=>A.reduce((s,i)=>s|1<<i,0)
const size=Array.from({length:256},(_,m)=>V.filter(x=>m>>x&1).length)
function graph(A){
  const N=Array.from({length:15},()=>[])
  A.forEach((S,i)=>S.forEach(v=>{N[v].push(8+i);N[8+i].push(v)}))
  const result=N.map(()=>N.map(()=>0))
  for(let s=0;s<15;s++){
    function walk(v,path){
       if(path.length===3)result[s][v]|=1
       if(path.length===5){result[s][v]|=2;return}
       for(const w of N[v])if(!path.includes(w))walk(w,path.concat(w))
    }
    walk(s,[s])
  }
  return result
}
function excluded(L,T){
   if(T.length===5)return T.some(a=>T.every(b=>a===b||(L[a][b]&1)))
   if(T.length!==4)return false
   for(const e of T)for(const y of T)for(const a of T)for(const b of T){
      if(new Set([e,y,a,b]).size!==4)continue
      const EY=L[e][y], EA=L[e][a], EB=L[e][b], YA=L[y][a], YB=L[y][b]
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
export function forwardAgain(A){
  const T=A.flatMap((S,i)=>S.length===2?[8+i]:[])
  return T.length>=4&&excluded(graph(A),T)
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
// Black vertices 0..7 are omitted, 8..10 are the marked vertices on Q.
// A white vertex is represented by one row of black neighbours.
// Search all six-slot patterns independently of the mixed-colour edge DFS.
function prohibited(rows){
  // A cycle of length 4, 8 or 16 is a circuit of 2, 4 or 8 black
  // vertices in the projection, with all white edge labels distinct.
  const nbr=Array.from({length:1+Math.max(...rows.flat())},()=>[])
  for(const [w,row] of rows.entries()){
    for(const i of row)for(const j of row)if(j!==i)nbr[i].push([j,w])
  }
  for(let root=0;root<nbr.length;root++){
    function walk(b,k,black,white){
      for(const [v,w] of nbr[b]){
        if(white>>w&1)continue
        if(v===root&&(k===1||k===3||k===7))return true
        if(v>root&&k<7&&!(black>>v&1)&&walk(v,k+1,black|1<<v,white|1<<w))return true
      }
      return false
    }
    if(walk(root,0,1<<root,0))return true
  }
  return false
}

export function possibleAgain(A){
  const I=A.map((_,i)=>i), pairs=I.filter(i=>A[i].length===2)
  if(pairs.length!==3||new Set(pairs.flatMap(i=>A[i])).size!==6)return true
  const triples=I.filter(i=>A[i].length===3), Y=I.filter(i=>A[i].length===1)
  const touches=(t,i)=>A[i].some(b=>A[t].includes(b))
  for(let i=0;i<3;i++)for(let j=0;j<i;j++)
    if(!triples.some(t=>touches(t,pairs[i])&&touches(t,pairs[j])))return true
  const degree=Array(8).fill(0)
  for(const b of A.flat())degree[b]++
  const hub=triples.find(t=>pairs.every(i=>touches(t,i)))
  const extra=hub===undefined?0:A[hub].filter(b=>degree[b]===2).length
  // Ignore any further low slots: restricting to a subset cannot add cycles.
  // Every port keeps one slot. Exactly extra of the three keep two.
  const base=A.map(row=>row.slice())
  pairs.forEach((i,j)=>base[i].push(8+j))
  const candidates=degree.map((_,i)=>i).filter(b=>degree[b]<3)
  for(let m=0;m<8;m++){
    const doubled=[0,1,2].filter(i=>m>>i&1)
    if(doubled.length!==extra)continue
    const ports=[0,1,2,...doubled]
    // Allow ANY omitted black vertex, even a member of a marked pair.
    function extend(slots){
      if(slots.length<ports.length){
        const port=8+ports[slots.length]
        for(const b of candidates){
          if(degree[b]+slots.filter(row=>row[1]===b).length>=3)continue
          const next=slots.concat([[port,b]])
          if(!prohibited(base.concat(next))&&extend(next))return true
        }
        return false
      }
      // Check x one slot at a time. No compatibility of the x's is assumed.
      return slots.every((_,s)=>Y.some(y=>{
        const rows=base.concat(slots).map(row=>row.slice())
        rows[y].push(11)
        rows[A.length+s].push(11)
        return !prohibited(rows)
      }))
    }
    if(extend([]))return true
  }
  return false
}
