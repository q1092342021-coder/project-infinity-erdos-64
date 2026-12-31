// R026 final test. All previous filters plus the six neighbours of three marked vertices.
// A consists of seven arrays of indices, one array per omitted white vertex.
const patterns=['111000','322000','221100','312100','213100','312200','221210','231220']
const keys=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]]
function perm(A){
  return A.length?A.flatMap(x=>perm(A.filter(y=>y!==x)).map(t=>[x,...t])):[[]]
}
const forbidden=Array(4096).fill(null)
for(const p of patterns)for(const order of perm([0,1,2,3])){
  let mask=0
  for(let i=0;i<6;i++){
     const [a,b]=keys[i].map(j=>order[j])
     const j=keys.findIndex(S=>S.includes(a)&&S.includes(b))
     mask|=Number(p[i])<<(2*j)
  }
  for(let m=mask;m<4096;m++)if((m&mask)===mask)forbidden[m]??=p
}
export function which(T,blocks){
  if(T.length===5&&T.some(A=>T.every(B=>A.some(x=>B.includes(x)))))return 'star5'
  if(T.length!==4)return null
  let mask=0
  for(const [i,[u,v]] of keys.entries()){
     const A=T[u],B=T[v]
     if(A.some(x=>B.includes(x)))mask|=1<<(2*i)
     if(blocks.some(S=>S!==A&&S!==B&&S.some(x=>A.includes(x)&&S.some(y=>y!==x&&B.includes(y)))))mask|=2<<(2*i)
  }
  return forbidden[mask]
}
export function forward(A){
  return Boolean(which(A.filter(S=>S.length===2),A))
}
const V=[0,1,2,3,4,5,6,7]
function conflict(S){
  return S.length<2 || (S.length<=3 && S.some((U,i)=>S.slice(i+1).some(T=>U.some(x=>T.includes(x)))))
}
function bad(A,a,b){
  const g=Array.from({length:8+A.length},()=>[])
  A.forEach((S,i)=>{for(const x of S){g[x].push(8+i);g[8+i].push(x)}})
  function dfs(x,d,mask){
    if(x===b)return d===2||d===6||d===14
    if(d===14)return false
    return g[x].some(y=>!(mask>>y&1)&&dfs(y,d+1,mask|1<<y))
  }
  return dfs(a,0,1<<a)
}
export function reverse(A){
  const W=V.map(x=>A.flatMap((S,i)=>S.includes(x)?[i]:[]))
  const ext=W.map(L=>3-L.length)
  function ok(){
     const pts=V.filter(v=>ext[v]%2).map(v=>W[v])
     if(pts.length===2&&pts.some(S=>S.some(i=>A[i].length<3)))return false
     if(pts.length===3&&triangle(pts,W)){
        const losses=24-A.flat().length-ext.reduce((s,x)=>s+x,0)
        const free=A.filter((_,i)=>pts.every(B=>!B.includes(i)))
        if(3-losses+free.reduce((s,S)=>s+3-S.length,0)<6)return false
     }
     return !conflict(pts)&&!which(pts,W)
  }
  function choices(T,i=0){
     if(i===T.length)return ok()
     const S=T[i]
     if(S.length===1&&!choices(T,i+1))return false
     for(const a of S){
        ext[a]--
        const good=choices(T,i+1)
        ext[a]++
        if(!good)return false
     }
     return true
  }
  function place(U,T){
     if(choices(T))return true
     if(T.length===3)return false
     for(const a of U){
        const R=U.filter(x=>x>a)
        if(place(R,[...T,[a]]))return true
        for(const b of R){
           if(bad(A.concat(T),a,b))continue
           if(place(R.filter(x=>x!==b),[...T,[a,b]]))return true
        }
     }
     return false
  }
  return place(V.filter(x=>ext[x]),[])
}
export function triangle(T,A){
 return T.length===3&&T.every(U=>T.every(B=>B===U||A.some(S=>S!==U&&S!==B&&S.some(x=>U.includes(x)&&S.some(y=>x!==y&&B.includes(y))))))
}

// First 8 nodes black, next 7 omitted white. Black ports numbered 15..17.
// Neighbours in slots 18..23. Terminal incidences of singly attached whites 24..31.
export function possible(A,options={}){
 const T=A.flatMap((S,i)=>S.length===2?[i]:[])
 if(T.length!==3||!triangle(T.map(i=>A[i]),A))return true
 const free=V.filter(x=>!T.some(i=>A[i].includes(x)))
 const Y=A.flatMap((S,i)=>S.length===1?[i]:[])
 const adj=Array.from({length:32},()=>[])
 function add(u,v){
   function cycle(x,d,used){
     if(x===v)return d===3||d===7||d===15
     if(d>=15)return false
     for(const a of adj[x])if(!(used>>a&1)&&cycle(a,d+1,used|1<<a))return true
     return false
   }
   if(cycle(u,0,1<<u))return false
   adj[u].push(v);adj[v].push(u)
   return true
 }
 function undo(u,v){adj[u].pop();adj[v].pop()}
 for(let i=0;i<7;i++)for(const b of A[i])if(!add(b,8+i))throw Error()
 for(let i=0;i<3;i++)add(15+i,T[i]+8)
 for(let j=0;j<6;j++)add(15+(j>>1),18+j)
 for(let i=0;i<Y.length*2;i++)add(24+i,8+Y[i>>1])
 const W=V.slice(0,Y.length*2).map(i=>24+i)
 const center=A.find(S=>S.length===3&&T.every(i=>A[i].some(x=>S.includes(x))))
 const forced=center?center.filter(a=>adj[a].length===2).length:0
 const p=[],x=[]
 function link(i,high){
   if(i===6)return true
   const v=18+i
   if(i%2===1&&high<3-forced){
     p[i]=x[i]=-1
     if(link(i+1,high+1))return true
   }
   for(const a of free){
     if(adj[a].length>=3||!add(a,v))continue
     p[i]=a
     for(const b of W){
       if(adj[b].length>=3||b%2===1&&adj[b-1].length===1||!add(b,v))continue
       x[i]=b
       if(link(i+1,high))return true
       undo(b,v)
     }
     undo(a,v)
   }
   return false
 }
 const ok=link(0,0)
 if(options.show&&ok)console.log(A.map(z=>z.join('')).join(' '),p,x)
 return ok
}
