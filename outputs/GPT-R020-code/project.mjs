// R020 finite types, building on R019 project.mjs. B is the longer path.
// In code vertices 0,9 are u,v. The auxiliary edge between them has weight 0.
import assert from 'node:assert/strict'
const slow=process.argv.includes('--dual')
const {independent}=slow?await import('./r20-count.mjs'):{}
const r=128, target=r-4
const pairs=[1,3,5,7], linear=Array.from({length:10},(_,i)=>i)
const bit=i=>1<<i
const chosen=(mask,i)=>(mask&bit(i))!==0
const forbidden=x=>x===2||(x>=4&&(x&(x-1))===0)
function* orders(left=pairs,seq=[0]){
 if(!left.length){yield [...seq,9];return}
 for(const p of left)for(const d of [0,1])
   yield*orders(left.filter(q=>p!==q),[...seq,p+d,p+1-d])
}
function* short(left=12,seq=[]){
 if(seq.length===4){yield [...seq,left];return}
 for(let a=1;a<=left-4+seq.length;a++)yield* short(left-a,[...seq,a])
}
function ends(seq){return [0,2,4,6,8].map(i=>seq.slice(i,i+2))}
const A=ends(linear)
const M=[[1,2],[3,4],[5,6],[7,8]]
function circuits(edges){
 const adj=linear.map(()=>[]),out=new Set()
 for(const [i,[u,v]] of edges.entries()){adj[u].push([v,i]);adj[v].push([u,i])}
 function dfs(start,u,seen,E){
   for(const [v,j] of adj[u]){
     if(chosen(E,j))continue
     const e=E|bit(j)
     if(v===start)out.add(e)
     else if(v>start&&!chosen(seen,v))dfs(start,v,seen|bit(v),e)
   }
 }
 for(let i=0;i<10;i++)dfs(i,i,bit(i),0)
 assert(out.has(15|(31<<4)|bit(14)))
 assert(out.has(15|(31<<9)|bit(14)))
 return [...out].filter(x=>x!==(15|(31<<4)|bit(14))&&x!==(15|(31<<9)|bit(14)))
}
// A segment exclusive to P has doubled PQ edges at h and z only at its ends.
// At an internal vertex, 11 impossible, 00 denotes degree 4. Those vertices
// have to be at least three steps apart.
const memo=new Map()
function legalP(length,first,last){
 const key=4*length+2*first+last
 if(memo.has(key))return memo.get(key)
 let states=new Set([first*4+3])
 for(let i=1;i<length;i++){
   const next=new Set()
   for(const x of states)for(const y of [0,1]){
     const prev=x>>2,gap=x&3
     if(prev&&y)continue
     const high=!prev&&!y
     if(high&&gap<3)continue
     next.add(y*4+(high?1:Math.min(3,gap+1)))
   }
   states=next
 }
 const ok=[...states].some(x=>(x>>2)===last)
 memo.set(key,ok);return ok
}
function legal(R,e,z,L){
 const [x,y]=e
 if(R)return L%2===Number(x!==z&&y!==z)
 return legalP(L,Number(x===0||x===z),Number(y===9||y===z))
}

// Independent circuit verification using the 6 non-tree edges.
// A and M form the spanning path 0,1,...,9. Every even subgraph
// is uniquely determined by the chosen B edges and the temporary link.
function checkList(edges){
 const out=[]
 for(let y=1;y<64;y++){
   let end=0,mask=y<<9
   for(let i=9;i<15;i++)if(chosen(mask,i))end^=bit(edges[i][0])|bit(edges[i][1])
   let side=0
   for(let x=0;x<9;x++){
     side^=(end>>x)&1
     if(side)mask|=bit(x%2?(x-1)/2:4+x/2)
   }
   const support=edges.flatMap(([a,b],i)=>chosen(mask,i)?[a,b]:[])
   const points=new Set(support)
   assert.equal(points.size*2,support.length)
   const reach=new Set([support[0]])
   for(const v of reach)for(let i=0;i<support.length;i+=2){
      if(support[i]===v)reach.add(support[i+1])
      if(support[i+1]===v)reach.add(support[i])
   }
   if(points.size===reach.size)out.push(mask)
 }
 return out
}
const patterns=[]
for(const s of short()){
 let pos=0;const colors=[0]
 for(const [i,x] of s.entries()){
   pos+=x;colors.push(pos%2)
   if(i<4)colors.push(++pos%2)
 }
 assert.equal(pos,16)
 for(const z of linear.slice(1,-1)){
   if(colors[z])continue
   for(const isR of [true,false]){
     if(A.every((e,i)=>legal(isR,e,z,s[i])))patterns.push({s,z,isR,colors})
   }
 }
}
const pop=Array.from({length:32},(_,i)=>i.toString(2).replaceAll('0','').length)

// Test the 7 vertices omitted by Q. A common edge used at z is not internal.
// Record parity of third edges arriving from a retained opposite color.
function score(S,B,z,isR,colors,T){
 let odd=0,w=0,d=0,unit=0,fromR=0
 for(let v=1;v<=8;v++)if(v!==z){
   d|=bit(v);if(!colors[v])w|=bit(v)
 }
 const choices=[]
 for(const [x,y] of M){
   if(x===z||y===z)odd|=bit(x===z?y:x)
 }
 let h=[0,0]
 for(let k=0;k<2;k++){
   const R=k===0?isR:!isR
   const edges=k===0?A:B,L=k===0?S:T
   for(let i=0;i<5;i++){
     const [x,y]=edges[i],mask=bit(x)|bit(y)
     if(L[i]===1){
       if((d&mask)===mask){odd^=mask;unit++;if(R)fromR++}
       if(R&&(x===0||y===9))h[x===0?0:1]=mask&d
     }
     if(!R&&L[i]===2&&(d&mask)===mask)choices.push([bit(x),bit(y)])
   }
 }
 if(h[0]||h[1])choices.push(h)
 let minW=9,minB=9
 for(let sel=0;sel<bit(choices.length);sel++){
    let test=odd
    for(let i=0;i<choices.length;i++)test^=choices[i][(sel>>i)&1]
    const wc=bits[test&w],bc=bits[test&(d^w)]
    if(wc<minW)minW=wc
    if(bc<minB)minB=bc
 }
 return {minW,minB,unit,fromR}
}
const bits=Array.from({length:1024},(_,i)=>i.toString(2).replaceAll('0','').length)
function binomial(n,k){let b=1;for(let i=1;i<=k;i++)b=b*(n-i+1)/i;return Math.round(b)}
function rec(R){return {shortR:R,templates:0,all:[0,0],fixed:[0,0],white:[0,0],both:[0,0],neither:0,afterW:0,afterB:0,seqW:0,seqB:0,exact:[0,0],seqExact:0,afterExact:0,local:[0,0],b0:[0,0],b1:[0,0],sub:[0,0],nLocal:0,seqLocal:0,ordersOut:[],units:{},hist:{}}}
// Exact counting for r=128. Subsets of size 3 or more are replaced by complements.
// A single packed table per template. Entry b[ij][d] means that value d is forbidden.
function bans(cf){
 const b=Array.from({length:25},()=>new Uint8Array(129))
 for(const [c,m] of cf){
   const inv=pop[m]>=3,M=inv?31-m:m
   if(!M){assert(!forbidden(c+(inv?124:0)));continue}
   const i=31-Math.clz32(M&-M),j=31-Math.clz32(M)
   for(const k of [2,4,8,16,32,64,128]){
     const d=inv?124+c-k:k-c
     if(d>0&&d<=124)b[5*i+j][d]=1
   }
 }
 return b
}
function countValid(t,ban){
 const [a,b,c,d,e]=t
 const A=a>2?124-b-c-d-e:a,B=b>2?124-a-c-d-e:b,C=c>2?124-a-b-d-e:c,D=d>2?124-a-b-c-e:d
 const [v0,v01,v02,v03,v04,,v1,v12,v13,v14,,,v2,v23,v24,,,,v3,v34,,,,,v4]=ban
 let count=0
 for(let x=a;x<=A;x+=2)if(!v0[x])
 for(let y=b;y<=B&&x+y<=124-c-d-e;y+=2)if(!v1[y]&&!v01[x+y])
 for(let z=c;z<=C&&x+y+z<=124-d-e;z+=2)if(!v2[z]&&!v02[x+z]&&!v12[y+z]){
   let rest=124-x-y-z
   if(v34[rest])continue
   let top=Math.min(rest-e,D)
   for(let u=e>2?d:rest-e;u<=top;u+=2){
      let v=rest-u
      if(v3[u]||v4[v]||v03[x+u]||v04[x+v]||v13[y+u]||v14[y+v]||v23[z+u]||v24[z+v])continue
      count++
   }
 }
 return count
}
// Slower, direct computation of third edges at each of the seven vertices.
// Count edges as they are selected. At an unobserved high vertex with just
// one incidence into D, always keep that incidence for this weaker test.
function audit(S,B,z,isR,colors,T){
 const D=v=>v!==0&&v!==9&&v!==z
 const contacts=new Uint8Array(10),omitOrKeep=[],atH=[]
 function one(x,y){if(D(x)&&!D(y))contacts[x]++}
 for(const [a,b] of M){one(a,b);one(b,a)}
 for(const [R,ends,L] of [[isR,A,S],[!isR,B,T]]){
    for(let i=0;i<5;i++){
       const [x,y]=ends[i]
       if(R&&(x===0||y===9))atH.push(L[i]===1?(x===0?y:x):0)
       if(!R&&L[i]===2&&D(x)&&D(y)){omitOrKeep.push([x,y]);continue}
       if(L[i]>=2){if(D(x))contacts[x]++;if(D(y))contacts[y]++}
       if(L[i]===1&&x!==0&&y!==9){one(x,y);one(y,x)}
    }
 }
 assert.equal(atH.length,2);omitOrKeep.push(atH)
 const ans=[9,9]
 function dfs(i){
   if(i<omitOrKeep.length){
     for(const v of omitOrKeep[i]){contacts[v]++;dfs(i+1);contacts[v]--}
     return
   }
   const cnt=[0,0]
   for(let x=1;x<=8;x++)if(D(x))cnt[colors[x]]+=contacts[x]%2
   for(let j=0;j<2;j++)ans[j]=Math.min(ans[j],cnt[j])
 }
 dfs(0)
 return ans
}

import fs from 'node:fs'
const data=name=>JSON.parse(fs.readFileSync(new URL(name+'.json',import.meta.url),'utf8'))
const routes=data('rewrite')
const Pdata=data('r20p-pfix').P,Rdata=data('r20p-rfix').R
const sorted=u=>u.slice().sort((x,y)=>x-y)
const keyOf=(R,z,a,chords)=>JSON.stringify([R,z,sorted(a),chords.map(sorted).sort()])
for(const {name,i,a,b,bridge} of routes){
 const record=(name==='P'?Pdata:Rdata)[i]
 record[name]=!bridge&&b.survive.length?new Set(a.survive):new Set()
}
function exterior(B,T,map,z,colors,R){
 // Each internal two-step segment via the high black is also local.
 const arc=[]
 for(let i=0;i<5;i++){
    const [x,y]=B[i]
    const inside=T[i]===1||(R&&x!==0&&x!==z&&y!==9&&y!==z&&T[i]===2&&!colors[x])
    if(!inside)arc.push([map(x),map(y)])
 }
 // The only adjacent nonlocal segments may meet at h. Suppress it in that case.
 if(arc[0][0]===0&&arc.at(-1)[1]===0){
    const b=arc.shift()[1],a=arc.pop()[0]
    arc.push([a,b])
 }
 return arc.map(([x,y])=>Math.min(x,y)*32+Math.max(x,y)).sort((a,b)=>a-b).join('.')
}
const index=new Map()
for(const R of [false,true])for(const row of (R?Rdata:Pdata)){
 const {z,a,chords}=row
 const key=keyOf(R,z,a,chords.filter(([x,y])=>a.includes(x)||a.includes(y)))
 if(!index.has(key))index.set(key,[])
 index.get(key).push(row)
}
// If the short path is R, count the possible high vertices on the long P path.
// No length is added to a gap of length 1 or 2. In any other gap we only test
// constraints invariant under adding pairs of steps.
function degreeTest(B,z,T,colors,beta){
 let reach=new Set([0])
 for(const [i,[x,y]] of B.entries()){
    const a=Number(x===0||x===z),b=Number(y===9||y===z)
    const forced=(T[i]-1+a+b)&1
    const next=new Set()
    for(let q=forced;q<=4;q+=2){
       if(T[i]<=2&&q!==forced)continue
       const firstColor=colors[x]^1^a
       const black=(q>>1)+(q%2)*firstColor
       const white=q-black
       for(const u of reach)if((u>>3)+black<=beta&&(u&7)+white<=beta+2)
           next.add(u+8*black+white)
    }
    reach=next
 }
 return reach.has(beta*8+beta+2)
}
function compatible(s,z,isR,colors,B,T){
 const pos=[0]
 for(let i=0;i<5;i++){
   pos.push(pos.at(-1)+s[i])
   if(i!==4)pos.push(pos.at(-1)+1)
 }
 // Orient the short cycle so that the PR edge at z precedes z.
 const map=v=>((z%2?16-pos[v]:pos[v])%16)
 const a=linear.slice(1,9).filter(v=>v!==z).map(map)
 const chords=B.filter((_,i)=>T[i]===1).map(edge=>edge.map(map))
 const rows=index.get(keyOf(isR,map(z),a,chords))||[]
 if(!rows.length)return 0
 const ext=exterior(B,T,map,z,colors,isR)
 if(!isR)return rows.some(row=>row.P.has(ext))?1:0
 // A black high with both P neighbors in A is exactly a two-step P gap
 // between omitted white vertices. Such a vertex is unique if present.
 const bridges=B.filter(([x,y],i)=>T[i]===2&&x!==0&&y!==9&&x!==z&&y!==z)
 const yy=sorted(bridges.filter(([v])=>!colors[v]).flat().map(map))
 const xx=bridges.filter(([v])=>colors[v]).flat().map(map)
 if(xx.includes(1)||xx.includes(15)||yy.length>2)return 0
 let bits=0
 for(const row of rows){
   if(!yy.length&&row.beta0&&row.R0.has(ext)&&degreeTest(B,z,T,colors,0))bits|=1
   for(const {ys} of row.beta1){
      if(!row.R1.has(ext))continue
      const inA=sorted(ys.filter(v=>a.includes(v)))
      assert(inA.length===0||inA.length===2)
      if(String(inA)!==String(yy))continue
      if(xx.length&&ys.length>inA.length)continue
      if(degreeTest(B,z,T,colors,1))bits|=2
   }
 }
 return bits
}
const stats=[rec(true),rec(false)]
function add(a,num){a[0]++;a[1]+=num}
// Fixed circulations. A long segment in the template has a lower bound L>=3
// and may increase by any even number. The sum of the long path gaps is r-4.
function ok(cycles,T){
 let flex=0
 for(let i=0;i<5;i++)if(T[i]>2)flex|=1<<i
 for(const [cost,mask] of cycles){
   const touch=mask&flex
   if(touch&&touch!==flex)continue
   let weight=cost+(touch?124:0)
   let idx=touch?31-mask:mask
   while(idx){
     weight+=(touch?-1:1)*T[31-Math.clz32(idx&-idx)]
     idx&=idx-1
   }
   if(forbidden(weight))return false
 }
 return true
}
for(const seq of orders()){
 const B=ends(seq)
 const circuits0=circuits([...M,...A,...B,[0,9]])
 const cross=checkList([...M,...A,...B,[0,9]]).filter(x=>x!==(15|(31<<4)|bit(14))&&x!==(15|(31<<9)|bit(14)))
 assert.deepEqual(circuits0.sort((a,b)=>a-b),cross.sort((a,b)=>a-b))
 const tally=[0,0]
 for(const {s,z,isR,colors} of patterns){
    const cfg=[],rec=stats[isR?0:1]
    for(const e of B){
      const p=colors[e[0]]^colors[e[1]]
      const possible=[]
      for(let L=2-p;L<=8;L+=2)if(legal(!isR,e,z,L)){
         possible.push(L);if(L>2)break
      }
      cfg.push(possible)
    }
    if(cfg.some(l=>l.length===0))continue
    rec.templates++
    const cf=circuits0.map(mask=>{
       let base=pop[mask&15]
       for(let i=0;i<5;i++)if(chosen(mask,4+i))base+=s[i]
       return [base,(mask>>9)&31]
    })
    const T=[]
    let hit=0,ban
    function dfs(i,sum,f){
      if(i<5){
        for(const l of cfg[i]){T[i]=l;dfs(i+1,sum+l,f+Number(l>=3))}
        return
      }
      if(!f)return
      assert(sum%2===0&&sum<=40)
      const count=binomial((124-sum)/2+f-1,f-1)
      add(rec.all,count)
      if(!ok(cf,T))return
      hit=Math.max(1,hit);add(rec.fixed,count)
      const info=score(s,B,z,isR,colors,T)
      assert.deepEqual([info.minW,info.minB],audit(s,B,z,isR,colors,T))
      const key=info.minW+','+info.minB
      rec.hist[key]=(rec.hist[key]||0)+1
      if(info.minW<2)return
      add(rec.white,count);hit=Math.max(hit,2)
      if(info.minB<2)return
      add(rec.both,count);hit=Math.max(hit,3)
      const k=info.unit+','+info.fromR
      rec.units[k]=(rec.units[k]||0)+1
      ban??=bans(cf)
      let exact=countValid(T,ban);assert(exact<=count)
      if(slow)assert.equal(exact,independent(cf,T))
      assert(exact>0);hit=Math.max(hit,4);add(rec.exact,exact)
      const match=compatible(s,z,isR,colors,B,T)
      if(match){hit=5;add(rec.local,exact)}
      if(match&1)add(rec.b0,exact)
      if(match&2)add(rec.b1,exact)
      if(match===3)add(rec.sub,exact)
    }
    dfs(0,0,0)
    if(hit===5)rec.nLocal++
    if(!hit)rec.neither++
    if(hit>=2)rec.afterW++
    if(hit>=3)rec.afterB++
    if(hit>=4)rec.afterExact++
    tally[isR?0:1]=Math.max(tally[isR?0:1],hit)
 }
 for(let k=0;k<2;k++){
   if(tally[k]===5)stats[k].seqLocal++
   else stats[k].ordersOut.push(seq.slice(1,9).join(''))
   if(tally[k]>=2)stats[k].seqW++
   if(tally[k]>=3)stats[k].seqB++
   if(tally[k]>=4)stats[k].seqExact++
 }
}
if(process.argv.includes('--save'))fs.writeFileSync(new URL('summary.json',import.meta.url),JSON.stringify(stats,null,2)+'\n')
else assert.deepEqual(stats,data('summary'))
for(const u of stats)console.log({shortR:u.shortR,totals:u.all,fixed:u.fixed,parity:u.both,exact:u.exact,local:u.local,b0:u.b0,b1:u.b1,common:u.sub,templates:u.nLocal,orders:u.seqLocal})
