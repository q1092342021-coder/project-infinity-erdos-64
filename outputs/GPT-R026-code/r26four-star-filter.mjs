// R026 four degree-two vertices. True forward(A) rejects, true reverse(A) keeps.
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
