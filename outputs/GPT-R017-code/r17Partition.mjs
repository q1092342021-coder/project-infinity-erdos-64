// 运行命令为 node work/r17Partition.mjs，使用 Node.js 标准库。
// overlap 表示左右标签集合的交叠数，k 表示连续好槽数。
// counts 依次为总图数、排除四环后、再排除八环后、再排除十六环后的图数。
// 交叠 0、1、2 的三槽最终应剩 0、4、0 个图。交叠 1 的四槽应剩 0 个。
// 计数保留标签次序，不能当作图的同构类数。
// Independent review of r17Windows.mjs. Build complete graphs first and
// test cycles afterwards. No partial graph is tested for long paths.
import assert from "node:assert/strict";

function audit(overlap, k) {
  assert([0,1,2].includes(overlap) && [2,3,4].includes(k));
  const right=[overlap>0?4:6,7,overlap>1?5:8,9];
  const partitions=[];
  // Restricted growth strings encode partitions of the 2k positions of
  // near black vertices. L and R at one midpoint cannot be equal.
  function partition(r, next) {
    if (r.length===2*k) {
      partitions.push(r);
      return;
    }
    for (let i=0;i<=next;i++) {
      if (r.length%2) {
        if (r.at(-1)===i) continue;
        // Two midpoints sharing both near neighbors would give a 4-cycle.
        let repeated=false;
        for (let j=0;j<r.length-1;j+=2) {
          if ((r[j]===i&&r[j+1]===r.at(-1))||
              (r[j]===r.at(-1)&&r[j+1]===i)) repeated=true;
        }
        if (repeated) continue;
      }
      partition([...r,i],Math.max(i+1,next));
    }
  }
  partition([],0);
  const counts=[0,0,0,0];
  // Vertices 0..9 are the fixed root, three heads, and labels.
  // 10..16 encodes the whole subpath including its intermediate whites.
  // 18..21 are four off-path midpoints, 22..29 the near black vertices.
  const adj=new Int32Array(30);
  function join(i,j) { adj[i]|=1<<j; adj[j]|=1<<i; }
  function cycle(start,x,seen,rem,above) {
    if (rem===1) return !!(adj[x]&(1<<start));
    for (let m=adj[x]&above&~seen;m;m&=m-1) {
      const bit=m&-m;
      if (cycle(start,31-Math.clz32(bit),seen|bit,rem-1,above)) return true;
    }
    return false;
  }
  function hasCycle(length) {
    for (let x=0;x<30;x++) {
      if (adj[x]&&cycle(x,x,1<<x,length,-2<<x)) return true;
    }
    return false;
  }
  function labels(selected) {
    if (selected.length<2*k) {
      for (const p of [4,5]) for (const q of right)
        if (p!==q) labels([...selected,p,q]);
      return;
    }
    for (const r of partitions) {
      counts[0]++;
      adj.fill(0);
      join(1,3); join(2,3); join(0,4); join(0,5);
      for (let i=0;i<4;i++) join(i<2?1:2,right[i]);
      for (let i=0;i<k;i++) {
        join(10+2*i,18+i);
        if (i>0) { join(10+2*i,9+2*i); join(9+2*i,8+2*i); }
      }
      for (let i=0;i<2*k;i++) {
        join(18+(i>>1),22+r[i]);
        join(selected[i],22+r[i]);
      }
      if (hasCycle(4)) continue;
      counts[1]++;
      if (hasCycle(8)) continue;
      counts[2]++;
      if (hasCycle(16)) continue;
      counts[3]++;
    }
  }
  labels([]);
  return {overlap,k,partitions:partitions.length,counts};
}
for (const [ov,k,expected] of [[0,3,0],[1,3,4],[2,3,0],[1,4,0]]) {
  const r=audit(ov,k);
  console.log(JSON.stringify(r));
  assert.equal(r.counts[3],expected);
}
