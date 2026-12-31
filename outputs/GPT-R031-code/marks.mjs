import assert from 'node:assert/strict'
// Vertex 0 is the distinguished even vertex a. All counts by DFS in
// ordinary unweighted graphs, with no suppression or pairing of vertices.
function counts(A,first,required,blocked,targets){
 let total=0
 function dfs(v,seen){
   if((seen&required)===required){
      if(targets){
         if(targets>>v&1)total++
      }else if(A[v]>>first&1)total++
   }
   for(let s=A[v]&~seen&~blocked;s;s&=s-1){
      const w=s&-s
      dfs(31-Math.clz32(w),seen|w)
   }
 }
 dfs(first,1<<first)
 if(!targets)assert.equal(total%2,0)
 return targets?total:total/2
}
let single=0,positive=0,all=0,odd=0,delta=0
function trial(n,s,t,samples){
 const m=1+s+t
 const edges=[],A=new Int32Array(n+2)
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(i>=m||j!==n-1)edges.push([i,j])
 let O=0
 function toggle(i,j){
   A[i]^=1<<j;A[j]^=1<<i;O^=1<<i|1<<j
 }
 let seed=812341+n*137+s*53
 const rand=()=>seed=(Math.imul(1664525,seed)+1013904223)>>>0
 for(let code=0;code<(samples||2**edges.length);code++){
   if(samples){
     for(let i=0;i<edges.length;i++)if(rand()>>>31)toggle(...edges[i])
   }else if(code)toggle(...edges[31-Math.clz32(code&-code)])
   for(let i=0;i<m;i++)if(O>>i&1)toggle(i,n-1)
   assert.equal(O&((1<<m)-1),0)
   if(!s){
     if(!O)continue
     const c=counts(A,0,O|1,0,0)
     single++;if(c)positive++
     assert.equal(c%2,0)
   }else{
     const required=O|((1<<m)-1)
     let points=0,paths=0
     for(let i=s+1;i<m;i++)points|=1<<i
     for(let i=1;i<=s;i++)paths+=counts(A,i,required^1,1,points)
     const before=counts(A,0,required,0,0)
     for(let i=1;i<m;i++)toggle(i,i<=s?n:n+1)
     const after=counts(A,0,required,0,0)
     for(let i=1;i<m;i++)toggle(i,i<=s?n:n+1)
     assert.equal(after%2,paths%2)
     all++;odd+=after%2;delta+=(after%2!==before%2)
   }
 }
}
for(let n=3;n<=7;n++)trial(n,0,0,0)
trial(6,3,1,0)
trial(7,3,1,0)
trial(8,3,3,3000)
trial(9,3,3,3000)
trial(9,5,1,3000)
console.log(JSON.stringify({single,positive,all,odd,delta}))
