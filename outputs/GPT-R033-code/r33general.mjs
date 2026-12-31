// R033. Two cycles joined on their 16 shared matching edges.
// The ring vertices 0,...,31 alternate white and black.
// i denotes the odd-to-even base arc from 2i+1 to 2i+2.
const cases = {
 A: {common:[[1,5,3],[3,7,1],[9,3,1]],rest:[[3,11]],newEdges:[[1,5],[3,6]]},
 B: {common:[[1,5,4],[9,3,1]],rest:[[3,10],[5,1]],newEdges:[[1,4],[3,7]]},
 C: {common:[[1,5,4],[11,1,1]],rest:[[3,11]],newEdges:[[1,3],[3,8]]},
 D: {common:[[5,1,4],[3,9,1]],rest:[[3,7],[1,4]],newEdges:[[2,1],[6,1],[3,9]]}
};
function run(name){
 const C=cases[name], words=[...C.common,...C.rest.map(([w,n])=>[w,0,n])];
 const total=(i,rest)=>C.common.reduce((a,b)=>a+b[i]*b[2],16)+rest.reduce((a,b)=>a+b[0]*b[1],0);
 if(total(0,C.rest)!==64||total(1,C.newEdges)!==64)throw Error('bad arc totals')
 const counts=words.map(d=>d[2]), ring=new Int8Array(16);
 const lo=new Int8Array(32), hi=new Int8Array(32), occupied=new Int8Array(32), color=new Int8Array(32);
 let bases=0, raw=0, single=0, nodes=0, done=0, short=0;
 const lengths=C.newEdges.map(z=>z[0]), avail=C.newEdges.map(z=>z[1]);
 const masks=lengths.map(w=>[4,8,16,32].reduce((a,b)=>b>=w?a|1<<(b-w):a,0));
 const adj=Array.from({length:32},()=>[]);
 const chords=new Int8Array(32),weights=new Int8Array(32),pair=new Int8Array(32);
 function possible(i,j,mask){
  for(let s of [-1,1]){
   let bit=1;
   for(let t=i;t!==j&&bit;t=(t+s)&31){
    let p=s<0?(t-1)&31:t;
    bit=(bit<<lo[p])|(bit<<hi[p]);
   }
   if(bit&mask)return false;
  }
  return true;
 }
 function test(){
  raw++;
  // Fix the unique last common type at zero. Quotient by reflection except in D.
  for(let i=1;i<8&&name!=='D';i++)if(ring[i]!==ring[16-i]){
   if(ring[i]>ring[16-i])return;
   break;
  }
  bases++;
  for(const a of adj)a.length=0;
  occupied.fill(0); chords.fill(-1);
  for(let i=0;i<16;i++){
   const [w,v]=words[ring[i]];
   lo[2*i]=hi[2*i]=1;
   lo[2*i+1]=w; hi[2*i+1]=v||w;
   if(v)occupied[2*i+1]=occupied[(2*i+2)&31]=1;
  }
  for(let i=1;i<32;i++)color[i]=(color[i-1]+lo[i-1])&1;
  for(let i=0;i<32;i+=2)if(!occupied[i]){
   let j=(i+1)&31;
   while(occupied[j])j=(j+2)&31;
   pair[i]=j;pair[j]=i;
  }
  for(let i=0;i<32;i++)if(!occupied[i]){
   for(let j=i+1;j<32;j++)if(!occupied[j]){
    if(pair[i]===j||i+1===j||j-i===31)continue;
    for(let a=0;a<lengths.length;a++){
     const w=lengths[a];
     if((color[i]^color[j]^w)&1)continue;
     // In D the extra two-step arc joins the whites, six-step joins blacks.
     if(w===2&&(i&1)||w===6&&!(i&1)) continue;
     if(w===2&&lo[(i-1)&31]!==1&&lo[(j-1)&31]!==1)continue;
     if(possible(i,j,masks[a])){
      adj[i].push([j,a]); adj[j].push([i,a]);
     }
    }
   }
   if(!adj[i].length)return;
  }
  single++;
  search(11);
 }
 function search(left){
  nodes++;
  if(!left){
   short++;
   if(check64())return false;
   done++;
   console.log(name,Array.from(ring),Array.from(chords),Array.from(weights));
   throw Error('surviving placement');
  }
  let best=200, pick=-1;
  for(let i=0;i<32;i++)if(!occupied[i]){
   let degree=0;
   for(const [j,a] of adj[i])if(!occupied[j]&&avail[a]&&(left===1||pair[i]!==j))degree++;
   if(!degree)return false;
   if(degree<best){best=degree;pick=i}
  }
  occupied[pick]=1;
  for(const [j,a] of adj[pick])if(!occupied[j]&&avail[a]&&(left===1||pair[pick]!==j)){
   if(left<11&&violates(pick,j,masks[a],0,1))continue;
   occupied[j]=1;avail[a]--;
   chords[j]=pick;chords[pick]=j;weights[j]=weights[pick]=lengths[a];
   const p=pair[pick],q=pair[j];
   pair[p]=q;pair[q]=p;
   search(left-1);
   pair[p]=pick;pair[q]=j;
   occupied[j]=0;avail[a]++;
   chords[j]=chords[pick]=-1;
  }
  occupied[pick]=0;
  return false;
 }
 function check64(){
  // Start each cycle at its smallest vertex.
  let count=0;
  function walk(start,i,seen,dist,first){
   if(i===start &&seen){
    return dist===64&&++count>2;
   }
   if(dist>=64)return false;
   const f=(i+1)&31,b=(i-1)&31,k=chords[i];
   seen|=1<<i;
   for(let j=0;j<3;j++){
    const v=j===0?f:j===1?b:k;
    if(v<start||(v!==start&&(seen&(1<<v))))continue;
    if(v===start&&i<=first)continue;
    const a=j===2?weights[i]:lo[j?b:i];
    const d=j===2?a:hi[j?b:i];
    if(walk(start,v,seen,dist+a,start===i?v:first))return true;
    if(d!==a&&walk(start,v,seen,dist+d,start===i?v:first))return true;
   }
   return false;
  }
  for(let s=0;s<32;s++)if(walk(s,s,0,0,-1))return true;
  return false;
 }
 function violates(i,j,mask,seen,bits){
  if(i===j)return (bits&mask)!==0;
  seen|=1<<i;
  const f=(i+1)&31,b=(i-1)&31,k=chords[i];
  if(!(seen&(1<<f))){
   const q=(bits<<lo[i])|(bits<<hi[i]);
   if(q&&violates(f,j,mask,seen,q))return true;
  }
  if(!(seen&(1<<b))){
   const q=(bits<<lo[b])|(bits<<hi[b]);
   if(q&&violates(b,j,mask,seen,q))return true;
  }
  if(k>=0&&!(seen&(1<<k))){
   const q=bits<<weights[i];
   if(q&&violates(k,j,mask,seen,q))return true;
  }
  return false;
 }
 function generate(i){
  if(i===16){test();return}
  for(let j=0;j<words.length;j++)if(counts[j]){
   ring[i]=j;counts[j]--;generate(i+1);counts[j]++;
  }
 }
 ring[0]=C.common.length-1; counts[ring[0]]--;
 generate(1);
 console.log(JSON.stringify({name,bases,raw,single,nodes,short,done}));
}
for(const name of process.argv[2]||'ABCD')run(name)
