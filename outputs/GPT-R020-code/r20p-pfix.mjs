// Local necessary conditions for three prescribed cycles with lengths 16,r,r.
// Run using Node.js. The output file is optional.
import fs from 'node:fs'
import assert from 'node:assert/strict'
const A=[...Array(16)].map((_,i)=>i)
let count={},records=[];function inc(k){count[k]=(count[k]??0)+1}
function ring(chords) {
 let G=A.map(i=>[(i+1)%16,(i+15)%16])
 for(let [x,y] of chords){G[x].push(y);G[y].push(x)}
 return G
}
function ok(chords){
 let g=ring(chords);
 function rec(p){for(let y of g[p.at(-1)]){if(y===p[0]&&[4,8,16].includes(p.length)&&p.some((v,i)=>[5,11].includes(Math.abs(v-p[(i+1)%p.length]))))return false
 if(y>p[0]&&!p.includes(y)&&!rec([...p,y]))return false}return true}
 return A.every(x=>rec([x]))
}
function cycle(G){let seen=new Set();function rec(x,b){if(seen.has(x))return true;seen.add(x);return G[x].some(y=>y!==b&&rec(y,x))}
return A.some(x=>!seen.has(x)&&rec(x,-1))}

// P has length 16. The two edge colors of z are fixed by the orientation.
function subs(s,k){if(!k)return[[]];if(s.length<k)return[];return s.flatMap((x,i)=>subs(s.slice(i+1),k-1).map(y=>[x,...y]))}
function runP(){
for(let z of [4,6,8,10,12])for(let beta of [0,1])for(let sw of subs(A.filter(x=>x&&x!==z&&!(x%2)),beta+2))
for(let sb of subs(A.filter(x=>x%2&&x>1&&x<15),beta)){
let high=[...sw,...sb]
if(high.some((x,i)=>high.slice(i+1).some(y=>Math.min(Math.abs(x-y),16-Math.abs(x-y))<3)))continue
let edge=[1],fail=false;for(let i=1;i<16;i++){
 edge[i]=(i===z?2:high.includes(i)?0:1)-edge[i-1]
 if(edge[i]<0||edge[i]>1)fail=true
}
if(fail||edge[15]!==1)continue
for(let types of subs(A.filter(i=>edge[i]&&i!==z&&i!==0&&i!==15&&i!==z-1),3)){
let pr=[...types,z-1],pq=A.filter(i=>edge[i]&&!pr.includes(i))
let a=A.filter(x=>x&&x!==z&&(pr.includes(x)||pr.includes(x-1))),b=A.filter(x=>x&&x!==z&&!a.includes(x))
if(a.length!==7||a.filter(x=>x%2).length!==4)throw Error()
if(high.some(x=>a.includes(x)))throw Error()
let cand=A.map(x=>[x,(x+5)%16]).filter(([x,y])=>x!==z&&y!==z&&(x&&y?a.includes(x)===a.includes(y):a.includes(x||y))&&!(high.includes(x)&&high.includes(y)))
function pick(i,ch){
 processP({z,a,b,high,pr,pq,chords:ch})
 for(let j=i;j<cand.length;j++){
 let [x,y]=cand[j];if([x,y].some(u=>ch.flat().filter(k=>k===u).length>=((!u||high.includes(u))?2:1)))continue
 if(!ok([...ch,cand[j]]))continue
 pick(j+1,[...ch,cand[j]])}
}
pick(0,[])
}
}}
function processP(o){
let {z,a,b,high,pr,pq,chords}=o;
inc(high.length+'Pbase')
let g=ring(chords),sub=A.map(x=>[])
for(let m of [0,1]){
 let sub=A.map(x=>[]),s=m?b:a,D=m?pq:pr;
 for(let i of D){let j=(i+1)%16;sub[i].push(j);sub[j].push(i)}
 for(let [x,y] of chords)if(s.includes(x||y)){sub[x].push(y);sub[y].push(x)}
 if(cycle(sub))return
}
if(A.some(x=>g[x].filter(y=>high.includes(y)).length>=2))return
if(chords.filter(c=>c.includes(0)).some(([x,y])=>g[x||y].some(t=>high.includes(t))))return
inc(high.length+'Psep')
let e=[a,b].map(s=>s.map(x=>(high.includes(x)?4:3)-g[x].filter(y=>s.includes(y)).length))
function odd(k,r){return (k?b:a).filter((x,i)=>x%2===r&&e[k][i]%2===1).length}
if(odd(1,0)<2)return;inc(high.length+'PRw')
for(let skipped of [1,15]){
 let om=b.filter((x,i)=>x%2===1&&(e[1][i]-(x===skipped?1:0))%2===1)
 if(om.length<2)return}
inc(high.length+'PRb')
for(let r=0;r<2;r++){
 let choices=high.filter(x=>x%2!==r),min=100,hm=r?[...chords.filter(c=>c.includes(0)).map(([x,y])=>x||y),-1,-1].slice(0,2):[-1]
 for(let mask=0; mask<2**choices.length;mask++){
 let skip=choices.map((x,i)=>x+(((mask>>i)&1)?1:-1))
 for(let t of hm){let odd=a.filter((x,i)=>x%2===r&&(e[0][i]-Number(skip.includes(x))-Number(t===x))%2===1).length
 min=Math.min(min,odd)}}
 if(min<2)return;inc(high.length+'PQ'+r)
}
records.push({...o,e})
}
runP()
const P=records

const overview={count,P:P.length}
assert.equal(P.length,75)
assert(P.every(x=>x.high.length===2))
console.log(JSON.stringify(overview,null,2))
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify({overview,P})+'\n')
