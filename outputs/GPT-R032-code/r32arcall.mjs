import assert from 'node:assert/strict'
const rows=[
['012 034 135 236','07 17 27 47 57 67'],
['012 034 135 067','14 23 26 27 46 47'],
['012 034 135 267','05 06 07 14 16 17 23']]
const V=Array.from({length:8},(_,i)=>i)
let counts=[0,0,0,0,0,0],tot=[[0,0,0,0],[0,0,0,0]], goodtypes=[new Set(),new Set()]
const stats=rows.map(()=>Array(7).fill(0))
const survive=new Set()
const split=s=>s.split(' ').map(x=>[...x].map(Number))
function good(A){
 const adj=Array.from({length:8+A.length},()=>[])
 A.forEach((L,j)=>L.forEach(x=>{adj[x].push(j+8);adj[j+8].push(x)}))
 function visit(x,lo,m,d){
   for(const y of adj[x]){
     if(y===lo&&(d===4||d===8||d===16))return false
     if(y>lo&&!(m>>y&1)&&d<16&&!visit(y,lo,m|1<<y,d+1))return false
   }
   return true
 }
 return V.every(x=>visit(x,x,1<<x,1))
}
for(const [id,[T,pairs]] of rows.entries())for(const pair of split(pairs))for(let c of V)if(!pair.includes(c)){
 const s=stats[id]
 for(let b of V)for(let h of V)if(h>b){
    const A=[...split(T),pair,[b],[h],[c]]
    const B=V.map(i=>V.filter(j=>A[j].includes(i)))
    if(B.some(n=>n.length>3)||![c,...pair].every(x=>B[x].length===3))continue
    s[0]++
    if(!good(A))continue
    const matrix=A.map(t=>t.join('')).join(' ')
    function check(x,u){
      const odd=V.filter(i=>(3-B[i].length-(u===i))%2)
      if(odd.length<2)return false
      if(odd.length<=3){
        const all=odd.flatMap(i=>B[i])
        if(new Set(all).size<all.length)return false
        if(odd.length===2&&!all.every(j=>A[j].length===3))return false
      }
      return true
    }
    let mates=[]
    function match(j,n){
       if(j<7){for(let x of A[j])if(!(n>>x&1)){mates[j]=x;match(j+1,n|1<<x)};return}
       s[1]++
       const x=V.find(i=>!(n>>i&1))
       if(!check(x,x))return
       s[2]++
       for(let u of [-1,...V])if(u!==x&&(u===-1||B[u].length<3)){
          s[3]++
          if(!check(x,u))continue
          s[4]++
          if(!good([...A,u===-1?[x]:[x,u]]))continue
          s[5]++
          test(A,mates,x,u,matrix)
          survive.add(matrix+' x='+x+' u='+u)
       }
    }
    match(0,0)
 }
}
function test(A,M,x,u,matrix){
 const edges=A.flatMap((t,j)=>t.map(b=>[b,8+j]))
 edges.push([x,16]); if(u>=0)edges.push([u,16])
 const single=edges.filter(([b,w])=>w===15||(w===16?b!==x:b!==M[w-8]))
 const shared=edges.filter(e=>!single.includes(e))
 assert.equal(shared.length,8)
 const G=Array.from({length:17},()=>[])
 for(let [v,w] of edges){G[v].push([w,1]);G[w].push([v,1])}
 function pieces(E,type){
    let adj=G.map(()=>[])
    for(let [x,z] of E){
       if(type&&z===15)return null
       if((adj[x].push(z)>2)|(adj[z].push(x)>2))return null
    }
    let parts=[],sum=0
    for(let v=0;v<17;v++)if(adj[v].length===1){
      let i=v,j=adj[v][0],len=1
      while(adj[j].length===2){
        const k=adj[j][0]^adj[j][1]^i;i=j;j=k;len++
      }
      if(j>v){parts.push([v,j]);sum+=len}
    }
    if(sum!==E.length)return null
    return parts
 }
 function countBad(v,t,d,flags,limit){
    if(d>32)return 0
    if(v===t)return +(d===4||d===8||d===16||d===32)
    let n=0
    for(let [z,length] of G[v])if(!(flags>>z&1)){
       n+=countBad(z,t,d+length,flags|1<<z,limit-n)
       if(n>=limit)return n
    }
    return n
 }
 for(let mask=0;mask<1<<single.length;mask++){
    if(single.some(([,z],i)=>z===15&&(mask>>i&1)||z===16&&!(mask>>i&1)))continue
    const fs=[0,1].map(type=>pieces(shared.concat(single.filter((e,i)=>(mask>>i&1)===type)),type))
    if(!fs[0]||!fs[1])continue
    counts[0]++
    for(let type of [0,1]){
       const T=tot[type];T[0]++
       const f=fs[type]
       let path=[]
       function add(a,b,rest,cost,done){
         const M=type===0&&(a===16||b===16)
         if(M?(a<8||b<8):((a<8)===(b<8)))return
         for(let j=done?cost:1;j<=cost-rest.length;j++){
           const d=2*j+(M?0:1)
           T[1]++
           if(countBad(a,b,d,1<<a,done?2:1)!==Number(done))continue
           T[2]++
           path.push([a,b,d])
           if(done){
             T[3]++;console.log(JSON.stringify({id:matrix,x,u,mask,type,f,path,M,shared,P:single.filter((e,i)=>!(mask>>i&1)),R:single.filter((e,i)=>mask>>i&1)}))
             goodtypes[type].add(matrix+' x='+x+' u='+u)
           }else{
             G[a].push([b,d]);G[b].push([a,d])
             extend(rest,cost-j)
             G[a].pop();G[b].pop()
           }
           path.pop()
         }
       }
       let last
       function extend(rem,cost){
          if(!rem.length){add(last,f[0][0],[],cost,true);return}
          for(let p of rem){
             let rest=rem.filter(t=>t!==p)
             for(let i=0;i<2;i++){
                let saved=last; last=p[1-i]
                add(saved,p[i],rest,cost,false)
                last=saved
             }
          }
       }
       last=f[0][1];extend(f.slice(1),8)
    }
 }
}
