import assert from 'node:assert/strict'
const both=+process.argv[2],long=+(process.argv[3]??128)
const stats={both,long}
function inc(k){stats[k]=(stats[k]??0)+1}
const eight=[0,1,2,3,4,5,6,7],bit=x=>1<<x,verts=n=>eight.filter(i=>n&bit(i))
const trip=[]
for(let t=0;t<256;t++)if(verts(t).length===3)trip.push(t)
function consistent(rows,t){
  for(let a of rows)if((a&t)&((a&t)-1))return false
  for(let a of rows)if(a&t)for(let b of rows)if(a!==b&&a&b)
    for(let c of rows)if(c!==a&&c!==b&&b&c&&c&t)
      if(new Set([a&t,a&b,b&c,c&t]).size===4)return false
  return true
}
let perms
const sentinel=both?-1:8
const canon=new Set()
function permutations(v){
  if(!v.length)return [[]]
  return v.flatMap(x=>permutations(v.filter(y=>x!==y)).map(p=>[x,...p]))
}
const sel=+process.argv[4],four=sel<=8
// For four triples, sel is the number of odd exterior degrees.
// Otherwise sel specifies the number of edges in the omitted graph.

function matrices(T){
 const pool=Array.from({length:256},(_,i)=>i).filter(i=>pop(i)<=2&&consistent(T,i))
 // c is allowed to have an empty neighbour list. Ordinary singleton
 // lists must all be distinct, since they have a common-edge matching.
 const dims=T.map(row=>verts(row)),flat=dims.flat()
 if(four)assert(!trip.some(x=>consistent(T,x)&&verts(x).every(i=>flat.filter(y=>y===i).length<3)))
 perms=permutations(eight).filter(p=>dims.every(L=>T.includes(L.reduce((m,x)=>m|bit(p[x]),0))))
 function complete(rows,j){
    if(!four&&rows.reduce((n,i)=>n+pop(i),0)+2*(8-rows.length)<sel)return
    if(rows.length<8){
       for(let k=j;k<pool.length;k++)if(pool[k]&&consistent(rows,pool[k]))complete(rows.concat([pool[k]]),k+1)
       return
    }
    const B=eight.map(x=>eight.filter(j=>rows[j]&bit(x)))
    if(B.some(b=>b.length>3))return
    const odd=eight.filter(i=>pop(rows[i])===(8+i===sentinel?1:2))
    if(odd.length<2||(four?odd.length:rows.reduce((n,i)=>n+pop(i),0))!==sel)return
    const neigh=odd.flatMap(i=>verts(rows[i]))
    if(odd.length<=3&&new Set(neigh).size!==neigh.length)return
    if(odd.length===2&&neigh.some(x=>B[x].length!==3))return
    inc('labelled')
    const code=rows.map(verts)

    let key
    for(let perm of perms){
      const seq=code.map(L=>L.reduce((z,x)=>z|bit(perm[x]),0))
      let k=both?'':String.fromCharCode(seq.shift())
      k+=String.fromCharCode(...seq.sort((a,b)=>a-b))
      if(key===undefined||k<key)key=k
    }
    if(canon.has(key))return
    canon.add(key);inc('matrix')
    const E=rows.flatMap((row,i)=>verts(row).map(x=>[x,8+i]))
    function pairs(j,used,D){
      if(j<8){
        if(8+j===sentinel){pairs(j+1,used,D);return}
        for(let x of verts(rows[j]&~used))pairs(j+1,used|bit(x),D.concat([[x,8+j]]))
        return
      }
      const w=both?-1:verts(~used)[0]
      if(!both&&B[w].length===3)return
      inc('matching')
      let singles=E.filter(([v,b])=>!D.some(([x,y])=>v===x&&y===b))
      if(!both)D=D.concat([[w,16]])
      const z=both?[[]]:[[],...eight.filter(i=>i!==w&&B[i].length<3).map(i=>[[i,16]])]
      for(let mm of z){
        if(!both){
          const check=u=>{
            const o=eight.filter(x=>(3-B[x].length-Number(u===x))%2)
            if(o.length<2)return false
            if(o.length>3)return true
            let t=o.flatMap(x=>B[x])
            return t.length===new Set(t).size&&(o.length===3||t.every(i=>verts(rows[i]).length===(i+8===sentinel?2:3)))
          }
          if(!check(w)||!check(mm[0]?.[0]))continue
        }
        inc('retained')
        split(D,singles,mm)
      }
    }
    pairs(0,0,[])
  }
  if(both)complete(T,0)
  else for(let c of pool)complete([c,...T],0)
}
function split(D,S,mm){
 const A=[],B=[...mm],deg=[new Uint8Array(17),new Uint8Array(17)]
 for(let [v,w] of D)for(let t of deg){t[v]++;t[w]++}
 for(let [v,w] of mm){deg[1][v]++;deg[1][w]++}
 function add(i){
    if(i<S.length){
       const [v,w]=S[i]
       for(let j=0;j<2;j++){
          if((j&&w===sentinel)||deg[j][v]===2||deg[j][w]===2)continue
          deg[j][v]++;deg[j][w]++
          const pile=j?B:A
          pile.push([v,w]);add(i+1);pile.pop()
          deg[j][v]--;deg[j][w]--
       }
       return
    }
    for(let x of both?[-1,...eight]:[-1])for(let y of both?[-1,...eight]:[-1]){
      if((x>=0&&(x===y||deg[0][x]===2))||(y>=0&&deg[1][y]===2))continue
      const L=x<0?A:[...A,[x,16]],T=y<0?B:[...B,[y,16]]
      const a=closures(D.concat(L),0),b=closures(D.concat(T),1)
      if(!a.length||!b.length)continue
      const base=D.concat(L,T)
      if(!allowed(base))continue
      inc('colour')
      if(!process.argv.includes("--count"))for(let type of both?[1]:[0,1])shorter(base,type,type?b:a,type?a:b,D,L,T)
    }
 }
 add(0)
}
function closures(E,type){
 const live=Array.from({length:17},(_,i)=>i).filter(i=>!(type&&i===sentinel))
 const degree=Array(17).fill(0)
 E.forEach(([a,b])=>{degree[a]++;degree[b]++})
 const blacks=live.filter(v=>v<8&&degree[v]===1)
 const whites=live.filter(v=>v>=8&&v!==16).flatMap(v=>Array(2-degree[v]).fill(v))
 const even=both||type===0
 if(even)blacks.push(16)
 if(degree[16]+Number(even)===1)whites.push(16)
 assert.equal(blacks.length,whites.length)
 const ways=[]
 for(let row of permutations(whites)){
    const edges=blacks.map((x,i)=>[x,row[i]])
    if(edges.some(([v,w])=>v===w))continue
    let sets=Array.from({length:17},(_,i)=>i)
    for(const [v,w] of E.concat(edges)){
       const a=sets[v],b=sets[w]
       if(a!==b)for(let z of live)if(sets[z]===a)sets[z]=b
    }
    if(live.every(i=>sets[i]===sets[0]))ways.push(edges)
 }
 return ways
}
// Cycle-space method, also valid for parallel arcs.
function cycles(E){
 assert(E.length<31)
 const adj=Array.from({length:17},()=>[])
 function route(x,y,prev){
   if(x===y)return 0
   for(let [z,j] of adj[x])if(z!==prev){
     let m=route(z,y,x)
     if(m!==-1)return m|bit(j)
   }
   return -1
 }
 const span=[0]
 E.forEach(([v,w],i)=>{
   const m=route(v,w,-1)
   if(m===-1){adj[v].push([w,i]);adj[w].push([v,i])}
   else for(let a=span.length-1;a>=0;a--)span.push(span[a]^m^bit(i))
 })
 return span.slice(1).filter(m=>{
   let touched=0,rest=m,md=0
   while(rest){
     const before=rest
     for(let z=rest;z;z&=z-1){
        const j=31-Math.clz32(z&-z),[v,w]=E[j],V=bit(v)|bit(w)
        if(!touched||(touched&V)){
          rest^=bit(j);touched|=V
          if((v===16||w===16)&&++md>2)return false
        }
     }
     if(rest===before)return false
   }
   return true
 })
}
const pop=x=>{let n=0;for(;x;x&=x-1)n++;return n}
function allowed(E){
 return cycles(E).every(z=>{const n=pop(z);return n&(n-1)})
}
function shorter(base,type,short,large,D,A,B){
 const p=type?'R':'P'
 for(let gap of short){
   const H=base.concat(gap)
   const C=cycles(H).map(m=>[m>>>base.length,pop(m&((1<<base.length)-1))])
   const w=[]
   function put(i,left){
     if(i===gap.length){
        if(left)return
        let hits=0
        for(let [m,z] of C){
          for(;m;m&=m-1)z+=w[31-Math.clz32(m&-m)]
          if(!(z&(z-1))){
            if(z!==32||hits)return
            hits++
          }
        }
        assert.equal(hits,1)
        inc('short'+p)
        for(let next of large)finish(H,type,w,next,D,A,B,gap)
        return
     }
     for(let j=1;j<=left-(gap.length-1-i);j++){
       w.push(2*j+Number(gap[i][0]!==16))
       put(i+1,left-j)
       w.pop()
     }
   }
   put(0,8)
 }
}
function finish(H,type,w,next,D,A,B,gap){
 const p=type?'R':'P',N=next.length,total=long-8-(type?A:B).length
 const extra=Array.from({length:1<<N},()=>new Set())
 const lengths=H.map((_,i)=>i<H.length-gap.length?1:w[i-H.length+gap.length])
 let count=0
 for(let m of cycles(H.concat(next))){
   const mask=m>>>H.length
   if(!mask)continue
   let fixed=0
   for(let t=m&(bit(H.length)-1);t;t&=t-1)fixed+=lengths[31-Math.clz32(t&-t)]
   if(mask===(1<<N)-1){
      let d=total+fixed
      if(!(d&(d-1))&&++count>1)return
   }else for(let f=4;f<=long;f*=2)if(f>fixed)extra[mask].add(f-fixed)
 }
 assert.equal(count,1)
 inc('order'+p)
 const sums=[0],dist=[]
 function go(i,left){
    if(i===N){
      inc('length'+p)
      let path=gap.map((e,j)=>[...e,w[j]]),links=next.map((e,j)=>[...e,dist[j]])
      let row={type,shared:D,P:A,R:B,path,links}
      if(process.argv.includes('--dump'))console.log(JSON.stringify(row))
      if(test(row)===-1){inc('survive'+p);if(stats['survive'+p]===1)console.log('unexcluded',JSON.stringify(row))}
      return
    }
    const min=next[i][0]===16?2:3
    for(let d=i===N-1?left:min;d<=left-2*(N-i-1);d+=2){
       if(d<min||((d-min)&1))continue
       let ok=true
       for(let m=0;m<(1<<i);m++){
         let s=d+sums[m],n=bit(i)|m
         sums[n]=s
         if(extra[n].has(s)){ok=false;break}
       }
       if(!ok)continue
       dist[i]=d;go(i+1,left-d)
    }
 }
 go(0,total)
}
const order=long+16-both
function expand(row){
  const {type,shared,R,P,path,links}=row
  const G=Array.from({length:order},()=>[])
  const color=Array.from({length:17},(_,i)=>+(i>=8))
  function add(a,b){
    assert(color[a]!==color[b]&&!G[a].includes(b))
    G[a].push(b);G[b].push(a)
  }
  for(const [v,w,d=1] of [...shared,...P,...R,...path,...links]){
      let x=v
      for(let i=1;i<d;i++){
         const p=color.length
         color.push(1-color[x]);add(x,p);x=p
      }
      add(x,w)
  }
  assert(color.length===order)
  return {G,color}
}
function test(row){
  assert(long===128)
  let {G,color}=expand(row)
  let seen=new Uint8Array(order)
  assert(G.every((n,i)=>n.length===(i===16&&both?4:i>16?2:!both&&i===8?2:3)))

  function opts(x){
    let avail=new Uint8Array(order)
    for(let i=16+both;i<order;i++)if(color[i]!==color[x])avail[i]=1
    function dfs(v,d){

      if(!(d&(d+1)))avail[v]=0
      if(d>=long-1)return
      seen[v]=1
      for(let w of G[v])if(!seen[w])dfs(w,d+1)
      seen[v]=0
    }
    dfs(x,0)
    return [...avail.keys()].filter(z=>avail[z])
  }
  let best=999,p,options
  for(let x=16+both;x<order;x++){
    if(both&&color[x]===0)continue
    let a=opts(x)
    if(a.length<best){best=a.length;p=x;options=a}
    if(!a.length){inc('empty'+(x===16?'M':'Other'));return x}
  }
  
  inc("round2")
  for(let q of options){
    inc("tried")
    G[p].push(q);G[q].push(p)
    let covered=false
    for(let x=16+both;x<order;x++)if(x!==p&&x!==q&&(!both||color[x]===1)&&!opts(x).some(y=>y!==p&&y!==q)){
       covered=true;break
    }
    G[p].pop();G[q].pop()
    if(!covered)return -1
  }
  return p
}


assert([0,1].includes(both)&&long===128&&[2,3,4,5,6,7,8,18,19].includes(sel))
for(const T of four?[[7,25,42,76],[7,25,42,193],[7,25,42,196]]:[[7,56],[7,25],[7,25,224],[7,25,104],[7,25,42],[7,25,97]])matrices(T)
console.log(JSON.stringify({...stats,sel}))
if(stats.surviveP||stats.surviveR)process.exitCode=1
