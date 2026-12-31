// Direct count of all local choices for the five- and nine-graph identities.
// Lowercase x,w,y,c are interior. Every other letter is an exterior label.
import assert from 'node:assert/strict'
const key=(P,D)=>P.map(e=>[...e].sort().join('')).sort().join('.')+'/'+[...D].sort().join('')
function trace(segments,inside) {
  const G=new Map()
  for(const [a,b] of segments)for(const [u,v] of [[a,b],[b,a]]){
    if(!G.has(u))G.set(u,[])
    G.get(u).push(v)
  }
  if([...G.values()].some(N=>N.length>2)||[...inside].some(v=>G.get(v)?.length!==2))return
  const M=[],D=[],seen=new Set()
  let remaining=segments.length
  for(const [s,N] of G){
    if(inside.includes(s)||seen.has(s))continue
    if(N.length>2)return
    if(N.length===2){D.push(s);continue}
    let p=s,v=N[0]
    remaining--
    while(G.get(v).length===2){
      const [a,b]=G.get(v)
      ;[p,v]=[v,p===a?b:a]
      remaining--
    }
    M.push(s+v);seen.add(v)
  }
  if(!remaining)return key(M,D)
}
for(const extended of [false,true]){
 const inside=extended?'xwyc':'xwy'
 const base=['xw','xX','wb','yU','yV',...extended?['cS','cT']:[]]
 const added=[
   ...[...'XUV'].map(L=>['yX','e'+L,...extended?['cw']:[]]),
   ...[...'UV'].flatMap(L=>(extended?[...'wXU']:['']).map(J=>['xU','e'+L,...extended?['c'+J]:[]]))
 ]
 const odd=new Set(),counts=[]
 for(const extra of added){
   let total=0
   const all=base.concat(extra)
   for(let mask=0;mask<2**all.length;mask++){
     const picked=all.filter((_,j)=>mask>>j&1)
     const k=trace(picked,inside)
     if(!k)continue
     total++
     if(odd.has(k))odd.delete(k);else odd.add(k)
   }
   counts.push(total)
 }
 const want=new Set()
 const put=(pairs,drop='')=>want.add(key(pairs,drop))
 for(const Z of extended?'bST':'b'){
   const rest=extended&&Z==='b'?['ST']:[]
   const add=(pairs,drop)=>put(rest.concat(pairs),drop)
   add([Z+'X','UV'])
   for(const L of 'UV')add([Z+L],'X')
   add(['e'+Z,'UV'],'X')
   add(['eU',Z+'V'],'X')
   add(['eV',Z+'U'],'X')
   for(const drop of ['UX','VX','UV'])add(['e'+Z],drop)
 }
 if(extended)for(const i of 'ST'){
   put(['eV',i+'b'],'UX')
   put(['eU',i+'b'],'VX')
   put(['eX',i+'b'],'UV')
   put(['eb',i+'X'],'UV')
   put(['e'+i,'Xb'],'UV')
 }
 assert.deepEqual(odd,want)
 assert.deepEqual(counts,extended?[12,18,18,11,9,5,16,12,8]:[4,6,6,3,4])
 console.log({graphs:added.length,counts,odd:odd.size})
}
