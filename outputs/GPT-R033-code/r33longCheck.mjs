import assert from 'node:assert/strict'
// Separate check: build the first ear in full, then all ordinary chords.
// Only at the end try adding ears to existing chords. No compressed edges.
const n=32, graph=Array.from({length:40},()=>[])
function put(x,y) {graph[x].push(y);graph[y].push(x)}
function remove(x,y) {assert.equal(graph[x].pop(),y);assert.equal(graph[y].pop(),x)}
for(let i=0;i<n;i++)put(i,(i+1)%n)
const seen=new Uint8Array(40),taken=new Uint8Array(32)
const forbidden=(start,depths)=>{
  const dest=new Uint8Array(32)
  function walk(i,depth) {
    if(i<32&&(depths>>depth&1)) dest[i]=1
    if(depth===31)return
    seen[i]=1
    for(const j of graph[i])if(!seen[j])walk(j,depth+1)
    seen[i]=0
  }
  walk(start,0)
  return dest
}
const chordMask=2+8+128+32768+2**31,earMask=2+32+8192+2**29
function attach(a,b,d) {
  const i=32+2*d
  put(a,i);put(i,i+1);put(i+1,b)
  taken[a]=taken[b]=1
}
function detach(a,b,d){
  const i=32+2*d
  remove(i+1,b);remove(i,i+1);remove(a,i)
  taken[a]=taken[b]=0
}
const count=Array.from({length:5},()=>Array(9).fill(0)), chords=[]
function decorate(j,d,ord) {
  const c=1+chords.length
  if(d===2&&c===6||d===3&&c===5) {
     count[d][c]++
     for(const [x] of ord) for(const [,y] of ord)
       assert.ok(![1,31].includes(Math.abs(x-y)))
  }
  assert.ok(d<3||c<=5)
  assert.ok(d<4||c<=4)
  if(d<=3) {
    for(let t=j;t<chords.length;t++) {
      const [x,y]=chords[t]
      for(const a of [(x+31)%32,(x+1)%32]) {
        if(taken[a])continue
        const blocked=forbidden(a,earMask)
        for(const b of [(y+31)%32,(y+1)%32]) {
          if(taken[b]||blocked[b])continue
          attach(a,b,d)
          decorate(t+1,d+1,ord.filter(z=>z!==chords[t]))
          detach(a,b,d)
        }
      }
    }
  }
}
function choose(start,d) {
  const c=chords.length+d
  count[d][c]++
  assert.ok(d?c<7:c<8)
  if(d&&c>=5)decorate(0,1,chords)
  if(c===0)throw new Error('root fixed separately')
  for(let x=start;x<32;x+=2) {
    if(taken[x])continue
    const banned=forbidden(x,chordMask)
    for(let y=1;y<32;y+=2) {
      if(taken[y]||banned[y])continue
      taken[x]=taken[y]=1
      put(x,y)
      chords.push([x,y])
      choose(x+2,d)
      chords.pop()
      remove(x,y)
      taken[x]=taken[y]=0
    }
  }
}
const initial=forbidden(0,chordMask)
for(let y=1;y<32;y+=2) {
  if(initial[y])continue
  put(0,y)
  taken[0]=taken[y]=1
  if(y<16){
     chords.push([0,y]);choose(2,0);chords.pop()
  }
  for(const b of [(y+31)%32,(y+1)%32]) {
    if(forbidden(31,earMask)[b])continue
    attach(31,b,0)
    choose(2,1)
    detach(31,b,0)
  }
  remove(0,y)
  taken[0]=taken[y]=0
}
assert.equal(count[0][7],623)
assert.equal(count[1][6],177)
assert.equal(count[2][6],10)
assert.equal(count[3][5],12)
console.log('expanded graph',JSON.stringify(count))

// Independent count in actual lengths. Decide first which exceptional
// intervals were selected. All other intervals sort by (lengths, mismatches).
function intervals(kind,n,U,V,options,expect) {
  const total=[0,0,0,0]
  const isPower=(x)=>x>0&&Number.isInteger(Math.log2(x))
  for(const selected of options) {
    const list=[]
    function step(A,B,prev) {
      const i=list.length
      if(i===n) {
        total[0]++
        for(let j=0;j<n;j++)for(let k=j+1;k<n;k++) {
          const x=list[j],y=list[k]
          if(!x.m||!y.m)if(Math.abs(x.p+y.p-x.q-y.q)===x.m+y.m)return
        }
        total[1]++
        // Sizes of runs of short double edges. C,T are split as evenly
        // as possible to minimise both forced chords and adjacencies.
        const runs=[]
        let d=0
        for(const {p,q,m,t} of list) {
          runs.push((p-1)/2)
          if(t==='C'||t==='T'){
             const k=Math.floor((q-1)/2)
             runs.push(Math.floor(k/2),Math.ceil(k/2))
          }else if(t==='M')runs.push(q/2)
          else runs.push((q-1)/2)
          if(t==='M'&&q===4&&p===1||t==='O'&&m===0&&Math.min(p,q)===1&&Math.max(p,q)===5)d++
        }
        let h=0
        for(const r of runs)if(r)h+=r-1
        if(h>[7,6,6,5,4,4][d])return
        total[2]++
        if(h+d>=8&&h<=6&&runs.some(r=>r>=3))return
        total[3]++
        return
      }
      const t=selected[i]??'O', even=t==='C'||t==='M'
      for(let p=1;p<=A+1;p+=2)
      for(let q=t==='T'?3:even?2:1;q<=B+(even?2:1);q+=2)
      for(let m=0;m<=2;m++) {
        if((p+q+m)%2||isPower(p+q+m)||Math.abs(p-q)===m)continue
        const id=p*1000+q*10+m
        if(t==='O'&&id<prev)continue
        list.push({p,q,m,t})
        step(A-(p-1),B-(q-(even?2:1)),t==='O'?id:0)
        list.pop()
      }
    }
    step(U,V,0)
  }
  assert.deepEqual(total,expect)
  console.log(kind,total)
}
intervals('short P',4,14,14,[''],[494,140,6,0])
intervals('separate',5,16,14,['','C','M','CM'],[4414,578,5,0])
intervals('together',5,16,16,['','T'],[2138,272,1,0])
