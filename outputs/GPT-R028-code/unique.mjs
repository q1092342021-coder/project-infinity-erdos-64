import assert from 'node:assert/strict'
// White vertices 0=a, 1=b, 2=c, then d=3 internal vertices represented by triples.
// Every black degree may be >=3, or arbitrary for the one-sided test.
function subs(n,count,minimum=0){
 if(!count)return [[]]
 const list=[]
 for(let j=minimum;j<=n-count;j++)
   for(const t of subs(n,count-1,j+1))list.push([j,...t])
 return list
}
function test(n,t){
 const triples=subs(n,3)
 let graphs=0,unique=0,full=0,checkedWhite=0,tri=0,checkBlack=0
 let sample=null,small=null
 for(const c of subs(n,2)){
   let N=[[0,1],[2,3],c]
   function check(){
     graphs++
     const B=Array.from({length:n},(_,i)=>N.flatMap((S,j)=>S.includes(i)?[j]:[]))
     const reg=B.every(S=>S.length>=3)
     if(reg)full++
     function paths(a,b){
       const list=Array(n+1).fill(null)
       function visit(u,K,W,U,V){
         if(u===b){list[K.length]=list[K.length]===null?{K,W}:false;return}
         for(const v of N[u])if(!(U>>v&1))
           for(const j of B[v])if(!(V>>j&1))visit(j,K.concat(v),W.concat(j),U|1<<v,V|1<<j)
       }
       visit(a,[],[a],0,1<<a)
       return list
     }
     const pathsAB=paths(0,1)
     for(let i=2;i<=n;i++){
       if(!pathsAB[i]||pathsAB[i].W.includes(2))continue
       unique++
       const {K,W}=pathsAB[i]
       const odds=Array(n).fill(0)
       for(let j=1;j<i;j++){
          const spare=N[W[j]].find(x=>x!==K[j]&&x!==K[j-1])
          odds[spare]^=1
       }
       const hit=odds.flatMap((v,x)=>v&&!K.includes(x)&&x>=4?[x]:[])
       assert(hit.length)
       if(!small)small=[N.slice(),K,W,hit]
       if(!reg)continue
       tri++
       const other=[paths(0,2)[i]!==null,paths(1,2)[i]!==null]
       const all=other.every(Boolean)
       const marks=Array(N.length).fill(0)
       function choose(j){
         if(j<i){
           for(const h of B[K[j]])if(h!==W[j]&&h!==W[j+1]){
              marks[h]^=1;choose(j+1);marks[h]^=1
           }
           return
         }
         checkedWhite++
         const miss=marks.flatMap((v,x)=>v&&!W.includes(x)?[x]:[])
         assert(miss.length)
         if(!all)checkBlack++
         if(!miss.some(v=>v!==2)){
            assert(all)
            if(!sample)sample=[N.slice(),K,W,other]
         }
       }
       choose(0)
     }
   }
   function fill(j,r){
      if(!r){check();return}
      for(let x=j;x<triples.length;x++){
         N.push(triples[x]);fill(x+1,r-1);N.pop()
      }
   }
   fill(0,t)
 }
 return [graphs,unique,full,tri,checkedWhite,checkBlack]
}
const batches=[[5,3],[5,4],[5,5],[6,4]].map(x=>test(...x))
assert.deepEqual(batches,[[1200,24,36,0,0,0],[2100,0,802,0,0,0],[2520,0,1956,0,0,0],[72675,4928,465,64,64,16]])
console.log('Passed unique path check',batches)
