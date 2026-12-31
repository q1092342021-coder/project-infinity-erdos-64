// Optional certificate finder. Rebuild rows by Gaussian elimination over F2.
// --emit prints the result. The default command compares with five.json.
// This is a search aid only. The proof is checked by five-check and five-audit.
import assert from 'node:assert/strict'
function* pairs(s){
 if(!s.length){yield [];return}
 for(let i=1;i<s.length;i++){
   for(const M of pairs(s.slice(1,i)+s.slice(i+1)))yield [s[0]+s[i],...M]
 }
}
const key=M=>M.map(z=>[...z].sort().join('')).sort().join('.')
function linked(M,N){
 const reached=new Set([M[0][0]])
 for(const t of reached) for(const [a,b] of M.concat(N)){
   if(a===t)reached.add(b)
   if(b===t)reached.add(a)
 }
 return reached.size===2*M.length
}
function* subsets(A){
 for(let i=0;i<1<<A.length;i++)yield A.filter((_,j)=>i>>j&1)
}

function desc(E,ports){
 const adj={}
 for(const [u,v] of E){
  if((adj[u]??=[]).push(v)>2||(adj[v]??=[]).push(u)>2)return
 }
 const D=[...ports].filter(t=>adj[t]?.length===2).join('')
 const A=[...ports].filter(t=>adj[t]?.length===1).join('')
 if(!A||Object.keys(adj).some(t=>adj[t].length===1&&!ports.includes(t)))return
 let len=E.length
 const M=[]
 for(const a of A){
    let x=a,y=adj[x][0],n=1
    while(adj[y].length===2){
       const z=adj[y].find(t=>t!==x)
       x=y;y=z;n++
    }
    if(a<y){len-=n;M.push(a+y)}
 }
 if(len)return
 return {A,D,M,E}
}
function solve(t,opt={}){
 const {ports,term,white,nb,orig,real,good,baseN}=t,origD=desc(orig,ports)
 const hit=(s,N)=>origD.A===s.A&&origD.D===s.D&&linked(origD.M,N)
 const ext=new Map(),phys=new Map(),memo=new Map()
 const keys=['ey','ea','eb','eo','ya','yb','yo','ab','ao','bo']
 for(let g=-1;g<20;g++){
   const bridge=[]
   if(g>=0){
      const [u,v]=keys[g>>1].replace('o',opt.adjacent?'x':'o')
      const path=u+(g%2?'qjdum':'qjd')+v
      for(let j=1;j<path.length;j++)bridge.push(path.slice(j-1,j+1))
   }
   for(const rest of subsets([...orig,...real])){
      if(g<0&&!rest.some(x=>good.includes(x)))continue
      const E=bridge.concat(rest)
      if(E.length<2*nb)continue
      const p=desc(E,ports)
      if(!p)continue
      if(!phys.has(p.A))phys.set(p.A,[])
      phys.get(p.A).push({...p,code:g<0?-1:1<<g})
   }
 }
 function idx(s){
    const id=s.D+'_'+key(s.M)
    if(!memo.has(id)){
      const z=[]
      for(const N of pairs(s.A))if(linked(s.M,N)){
         if(hit(s,N)){
           if(!baseN||key(N)===key(baseN))z.push('C')
           continue
         }
         let mask=0
         for(const p of phys.get(s.A)??[])if(p.E.length===2*nb+[...s.A+s.D+s.D].filter(x=>term.includes(x)).length&&[...p.D].every(v=>s.D.includes(v))&&linked(p.M,N))mask|=p.code
         if(mask!==-1)z.push(mask+':'+s.D+':'+key(N))
      }
      memo.set(id,z)
    }
    return memo.get(id)
 }
 const basis=new Map(),names=new Map([['C',0]]),proofs=[]
 const cond=new Map(),support=[],front=new Map(),origin=1n
 let best=Infinity,answer,attempt=0,seen=new Set()
 function submit(A,filter,records){
    const vals=new Set()
    const tog=s=>{if(!vals.delete(s))vals.add(s)}
    for(const r of records){
       if(filter&&!r.E.includes(filter))continue
       for(const id of idx(r)){
          if(id==='C'){tog(id);continue}
          const inactive=[...white].filter(x=>!r.A.includes(x)&&!r.D.includes(x))
          for(const O of subsets(inactive)){
             if(opt.limit!==undefined&&O.length>opt.limit+(nb-A.black.length)+A.add.length)continue
             const parity=O.map(t=>A.edges.filter(e=>e.includes(t)).length%2).join('')
             tog([id,O.join(''),parity].join(':'))
          }
       }
    }
    if(!opt.adjacent&&!filter&&!A.black&&[...A.add].every(t=>A.edges.filter(e=>e.includes(t)).length%2===0)){
     for(const O of subsets([...white]))tog('empty:'+O.join('')+':'+O.map(t=>A.edges.filter(e=>e.includes(t)).length%2).join(''))
    }
    if(!vals.size)return
    let row=0n,tail=0n
    for(const id of vals){
        if(id==='C')tail^=origin
        else if(id[0]==='0'||id.startsWith('empty')){
          if(!names.has(id))names.set(id,names.size)
          row^=1n<<BigInt(names.get(id))
        }else{
          if(!cond.has(id)){
            cond.set(id,cond.size+1)
            support.push(parseInt(id))
          }
          tail^=1n<<BigInt(cond.get(id))
        }
    }
    assert(names.size<4096)
    const unique=row|(tail<<4096n)
    if(seen.has(unique))return
    seen.add(unique)
    let trace=1n<<BigInt(proofs.length)
    function step(m,driver){
       while(driver()){
         const j=driver().toString(2).length-1
         const b=m.get(j)
         if(!b){m.set(j,{row,tail,trace});proofs.push(A.edges.join('.')+(filter?'!'+filter:''));return false}
         row^=b.row;tail^=b.tail;trace^=b.trace
       }
       return true
    }
    if(step(basis,()=>row))step(front,()=>tail)
 }
 function examine(black,add,edges,even){
    attempt++
    const adj={}
    for(const t of black+term+add+white)adj[t]=[]
    for(const e of edges)for(const t of e)adj[t].push(e)
    if([...add].some(t=>adj[t].length<=1))return
    const records=[]
    function rec(i,T){
       if(i===black.length+term.length){
          for(const t of add){
             const n=adj[t].filter(e=>T.includes(e)).length
             if(n!==2&&(n!==0||adj[t].length%2))return
          }
          const s=desc(T,ports)
          if(s)records.push(s)
          return
       }
       const a=(black+term)[i],S=adj[a]
       if(term.includes(a)){
         if(!opt.adjacent||a!=='x')rec(i+1,T)
         for(const e of S)rec(i+1,T.concat(e))
       }
       for(let j=0;j<S.length;j++)for(let k=0;k<j;k++)rec(i+1,T.concat(S[j],S[k]))
    }
    rec(0,[])
    
    if(even&&adj[even].length===0||even&&black.includes(even)&&adj[even].length===2)submit({black,add,edges},'',records)
    else for(const e of (even?adj[even]:edges))submit({black,add,edges},e,records)
 }
 function gen(k,m,rich){
   const black='ijkln'.slice(0,k),add='LMNOP'.slice(0,m),W=white+add,B=black+term
   const opts=[...subsets([...W])].filter(x=>x.length<=rich)
   function walk(i,E,v,lb=-1){
      if(best===1)return
      if(i===B.length){examine(black,add,E,v);return}
      const z=B[i]
      for(let j=0;j<opts.length;j++){
        if(i<k&&j<lb)continue
        const S=opts[j]
        const odd=(S.length+Number(opt.adjacent&&z==='x'))%2
        if(opt.adjacent&&z==='x'&&!S.length||i<k&&S.length<2||v&&!odd)continue
        walk(i+1,E.concat(S.map(t=>z+t)),odd?v:z,j)
      }
   }
   walk(0,[],'')
 }

 function test(mask){
   let must=1n
   support.forEach((m,i)=>{if(!(m&mask))must|=1n<<BigInt(i+1)})
   const mat=new Map()
   for(const F of front.values()){
      let v=F.tail&must, tr=F.trace
      while(v){
        const j=v.toString(2).length-1
        if(j===0)return proofs.filter((p,i)=>tr>>BigInt(i)&1n)
        const a=mat.get(j)
        if(!a){mat.set(j,{v,tr});break}
        v^=a.v;tr^=a.tr
      }
   }
 }

 for(const args of opt.loop)gen(...args)
 for(const name of requests.filter(s=>s[10]===opt.kind)){
   const mask=parseInt([...name.slice(0,10)].reverse().join(''),4)
   const sol=test(mask)
   assert(sol,name)
   all[name]=sol
 }
}
import fs from 'node:fs'
const requests=["2221220100S","2221220100C","2221220100A","2221220100B","2111100221S","2111100221C","2111001122A","2111001122B","2111100221A","2111100221B","2211120202S","2211120202C","2211102022A","2211102022B","2211120202A","2211120202B","2111210322S","2111210322C","2111012223A","2111012223B","2111201232A","2111201232B","2111210322A","2111210322B","2111200221S","2111200221C","2111002122A","2111002122B","2111200221A","2111200221B","2211100001S","2211100001C","2211100001A","2211100001B","2211230202S","2211230202C","2211203022A","2211203022B","2211230202A","2211230202B","2211221102S","2211221102C","2211212012A","2211212012B","2211221102A","2211221102B","1222000122A","2122022001A","2212202010A","1112210210A","1212020212A","2112021202A","1112220321A","1112210220A","1212010010A","2112001100A","1212020223A","2112032202A","1212021122A","2112122201A","1222000122B","2122022001B","2212202010B","1112210210B","1212020212B","2112021202B","1112220321B","1112210220B","1212010010B","2112001100B","1212020223B","2112032202B","1212021122B","2112122201B"]
const plan=[[0,0,3],[1,0,3],[0,1,3],[1,1,3],[0,2,3],[2,0,3]]
const all={}
for(const kind of 'SABC'){
 const term={S:'xyabo',C:'xyaboc',A:'xyabc',B:'xyab'}[kind]
 const white='Z',real=term.includes('c')?['cw']:[]
 const T={ports:white+term,term,white,nb:1,orig:['xw','ew','eZ'],real,good:real}
 solve(T,{adjacent:'AB'.includes(kind),kind,loop:plan})
}
const ordered=Object.fromEntries(requests.map(k=>[k,all[k]]))
if(process.argv.includes('--emit'))console.log(JSON.stringify(ordered,null,2))
else {
 const expected=JSON.parse(fs.readFileSync(new URL('five.json',import.meta.url)))
 assert.deepEqual(ordered,expected)
 console.log('Recovered all',requests.length,'tables.')
}
