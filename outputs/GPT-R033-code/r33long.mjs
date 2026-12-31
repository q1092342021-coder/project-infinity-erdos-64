// Project Infinity, R033. 32,r,r. Small finite checks for the common-gap bound.
// Run with Node.js. No input files.
import assert from 'node:assert/strict'

function verifyChords() {
  // Black vertices have even labels. A 3-step ear has its own two inner
  // vertices, so it may be represented by a weighted edge in this search.
  const G=Array.from({length:32},(_,i)=>[[(i+1)%32,1],[(i+31)%32,1]])
  const distances=[5,9,11,13,19,21,23,27]
  function conflict(x,y,d,seen) {
    if(x===y) return [2,4,8,16,32].includes(d)
    if(d>=32) return false
    seen|=1<<x
    for(const [v,w] of G[x]) if(!(seen>>v&1)&&conflict(v,y,d+w,seen)) return true
    return false
  }
  function add(x,y,w) {
    if(conflict(x,y,w,0)) return false
    G[x].push([y,w]); G[y].push([x,w])
    return true
  }
  function undo(x,y) {G[x].pop(); G[y].pop()}
  const table=Array.from({length:5},()=>Array(9).fill(0))
  const K=[]
  // d distinguished chords and c-d ordinary ones. Each distinguished chord
  // and its ear together consume four cycle vertices. All supports disjoint.
  function ordinary(start,d,c,used) {
    table[d][c]++
    assert.ok(c<=7 && (!d||c<=6) && (d<3||c<=5) && (d<4||c<=4))
    if(d===2&&c===6 || d===3&&c===5) {
      for(const [x] of K) for(const [,y] of K)
        assert.ok(![1,31].includes((x-y+32)%32))
    }
    if(c===8 || d>0&&c===7)return
    for(let x=start;x<32;x+=2) {
      if(!c&&x) break
      if(used>>x&1) continue
      for(const t of distances) {
        if(!c&&t>16) continue
        const y=(x+t)%32
        if((used>>y&1)||!add(x,y,1)) continue
        K.push([x,y])
        ordinary(x+2,d,c+1,used|1<<x|1<<y)
        K.pop()
        undo(x,y)
      }
    }
  }
  function ears(start,d,used) {
    ordinary(0,d,d,used)
    if(d===4) return
    for(let x=start;x<32;x+=2) {
      if(!d&&x) break
      if(used>>x&1) continue
      for(const t of distances) {
        const y=(x+t)%32
        if((used>>y&1)||!add(x,y,1)) continue
        for(const s of d?[-1,1]:[-1]) for(const r of [-1,1]) {
          const a=(x+s+32)%32, b=(y+r+32)%32
          if((used>>a&1)||(used>>b&1)||!add(a,b,3)) continue
          ears(x+2,d+1,used|1<<x|1<<y|1<<a|1<<b)
          undo(a,b)
        }
        undo(x,y)
      }
    }
  }
  ears(0,0,0)
  console.log('chords',JSON.stringify(table))
}

function verifyGaps(kind,k,maxA,maxB) {
  const pool=[], positive=x=>Math.max(0,x)
  // O ordinary, C contains c, M last into m, T contains c and ends in m.
  const types=kind==='shortP'?['O']:kind==='split'?['O','C','M']:['O','T']
  for(const type of types) for(let a=0;a<=maxA;a++) for(let b=0;b<=maxB;b++) {
    if(type==='T'&&!b) continue
    const even=type==='M'||type==='C'
    for(const e of even?[1]:[0,2]) {
      const A=2*a+1, B=2*b+1+Number(even)
      const u=(B-A-e)/2,v=(A-B-e)/2
      if(!u||!v||[2,4,8,16,32,64].includes(A+B+e)) continue
      const c=positive(a-1)+(type==='O'?positive(b-1):type==='M'?b:positive(b-2))
      const link=a>=3||(type==='O'?b>=3:type==='M'?b>=2:b>=5)
      const ear=type==='O'&&e===0&&a+b===2 || type==='M'&&a===0&&b===1
      pool.push({type,a,b,e,u,v,c,link,ear})
    }
  }
  const stats=[0,0,0,0]
  function enumerate(q,A,B,R) {
    if(R.length===k) {
      stats[0]++
      for(const x of R) if(!x.e) for(const y of R)
        if(x.u+y.u===0||x.v+y.v===0) return
      stats[1]++
      const c=R.reduce((s,x)=>s+x.c,0),d=R.filter(x=>x.ear).length
      if(c>7||d&&c>6||d>=3&&c>5||d>=4&&c>4) return
      stats[2]++
      if((d>=2&&c===6||d>=3&&c===5)&&R.some(x=>x.link)) return
      stats[3]++
      return
    }
    for(let i=q;i<pool.length;i++) {
      const z=pool[i]
      if(z.a>A||z.b>B||(z.type!=='O'&&R.some(x=>x.type===z.type))) continue
      enumerate(i,A-z.a,B-z.b,R.concat(z))
    }
  }
  enumerate(0,maxA,maxB,[])
  console.log(kind,stats)
  assert.equal(stats[3],0)
}
verifyChords()
verifyGaps('shortP',4,7,7)
verifyGaps('split',5,8,7)
verifyGaps('combined',5,8,8)
