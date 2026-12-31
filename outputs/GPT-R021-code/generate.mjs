// Project Infinity R021. Enumeration for R=16, beta=1, both longer rings of length r.
// Ignore any chords on B. In a genuine completion these are among the new Q edges.
import fs from 'node:fs'
import assert from 'node:assert/strict'
const R=JSON.parse(fs.readFileSync(new URL('../GPT-R020-code/r20p-rfix.json',import.meta.url),'utf8')).R
const n=128
const ring=Array.from({length:16},(_,x)=>[x,(x+1)%16])
const sort=(x,y)=>x-y

// Confirm orientation and the suppressed B chords on every surviving R1 case.
const records=JSON.parse(fs.readFileSync(new URL('../GPT-R020-code/rewrite.json',import.meta.url),'utf8'))
const ids=records.filter(x=>x.name==='R1'&&!x.bridge&&x.a.survive.length&&x.b.survive.length).map(x=>x.i)
const groups={38:[38,113],60:[60],69:[69],96:[46,96],116:[32,35,116,119],141:[19,22,23,141,142,143]}
assert.deepEqual(ids.sort(sort),Object.values(groups).flat().sort(sort))
for(const [rep,group] of Object.entries(groups))for(const id of group){
 const x=R[id],w=R[rep]
 assert.equal(x.beta1.length,1)
 const reverse=id===113||id<60&&+rep>=96,flip=i=>reverse?(16-i)%16:i
 assert.equal(flip(x.z),w.z)
 assert.deepEqual((reverse?x.b:x.a).map(flip).sort(sort),w.a)
 assert.deepEqual((reverse?x.qr:x.pr).map(j=>reverse?15-j:j).sort(sort),w.pr.slice().sort(sort))
 assert.deepEqual(x.beta1[0].ys.map(flip).sort(sort),w.beta1[0].ys.slice().sort(sort))
 assert(x.chords.flat().map(flip).every(v=>w.b.includes(v)))
 assert.equal(w.beta1[0].ys.filter(t=>w.a.includes(t)).length,2)
}
function getbase(i){
 const {a,b,z,pr,beta1:[{ys}]}=R[i]
 const adj=Array.from({length:17},()=>[])
 const edges=[...pr.map(j=>ring[j]),...ys.filter(x=>a.includes(x)).map(x=>[16,x])]
 const link=([x,y])=>{adj[x].push(y);adj[y].push(x)}
 edges.forEach(link)
 const pieces=[]
 for(let x=1;x<=16;x++)if(adj[x].length===1){
   let u=x,p=[x]
   while(true){
      const t=adj[u].find(y=>!p.includes(y))
      if(t===undefined)break
      p.push(t);u=t
   }
   if(u>x)pieces.push(p)
 }
 assert.equal(pieces.length,3)
 const fixed=[...ring,...ys.map(y=>[16,y])]
 return {fixed,edges,pieces,a,b,z,i}
}
function* orders(ps,path=[]){
 if(!ps.length){if(path[0][0]<path[2].at(-1))yield path;return}
 for(const p of ps)for(const q of [p,p.slice().reverse()])yield* orders(ps.filter(x=>x!==p),[...path,q])
}
function getgaps(ps){return [[0,ps[0][0]],[ps[0].at(-1),ps[1][0]],[ps[1].at(-1),ps[2][0]],[ps[2].at(-1),0]]}
function minGap([x,y],z){
 // lengths other than 1. H-H needs a common edge at both ends, hence >=4.
 return (x===0||x===z)&&(y===0||y===z)?4:(x^y)&1?3:2
}
// Enumerate all mixed cycles by starting on the first gap. Each appears once.
function rules({fixed,edges},gaps){
 const adj=Array.from({length:17},()=>[])
 for(const [x,y] of fixed){adj[x].push([y,-1]);adj[y].push([x,-1])}
 const key=(x,y)=>Math.min(x,y)*32+Math.max(x,y)
 const old=new Set(edges.map(([x,y])=>key(x,y)))
 let hit=0
 const masks=new Set()
 for(let i=3;i>=0;i--){
   const [start,z]=gaps[i]
   function go(u,seen,mask,c,ok){
     for(const [x,j] of adj[u]){
       let f=mask|(j<0?0:1<<j),d=c+(j<0),valid=ok&&(j>=0||old.has(key(x,u)))
       if(x===start){
          if(f===15&&d===6&&valid){hit++;continue}
          masks.add(f*32+d)
       } else if(!(seen>>x&1))go(x,seen|1<<x,f,d,valid)
     }
   }
   go(z,(1<<start)|(1<<z),1<<i,0,true)
   adj[start].push([z,i]);adj[z].push([start,i])
 }
 assert.equal(hit,1)
 return [...masks].sort(sort)
}
function generate(){
 const items=[]
 for(const id of [38,60,69,96,116,141]){
   const input=getbase(id)
   let raw=0,count=0,seq=0
   for(const ps of orders(input.pieces)){
      const gaps=getgaps(ps),lo=gaps.map(g=>minGap(g,input.z))
      const tests=rules(input,gaps)
      const bans=Array.from({length:16},()=>new Uint8Array(n+1))
      for(const k of tests){
         const m=k>>5,c=k&31
         for(let p=4;p<=n;p*=2)if(p>=c)bans[m][p-c]=1
      }
      const sets=[]
      const S=n-6
      for(let a=lo[0];a<=S-lo[1]-lo[2]-lo[3];a+=2)
      for(let b=lo[1];b<=S-a-lo[2]-lo[3];b+=2){
         raw+=1+(S-a-b-lo[2]-lo[3])/2
         if(bans[1][a]||bans[2][b]||bans[3][a+b]||bans[15][S]||bans[12][S-a-b]||bans[13][S-b]||bans[14][S-a])continue
         for(let c=lo[2],d=S-a-b-c;d>=lo[3];c+=2,d-=2){
           if(bans[4][c]||bans[5][a+c]||bans[6][b+c]||bans[7][S-d]||
             bans[8][d]||bans[9][a+d]||bans[10][b+d]||bans[11][S-c])continue
           sets.push([a,b,c,d])
         }
      }
      count+=sets.length
      if(sets.length)seq++
      items.push({id,ps,gaps,lo,sets})
   }
   console.log({id,raw,count,seq})
 }
 return items
}
const items=generate()
if(process.argv[2]){
 let buf=''
 for(const {id,gaps,sets} of items)for(const t of sets)buf+=[id,...gaps.flat(),...t].join(' ')+'\n'
 fs.writeFileSync(process.argv[2],buf)
}
