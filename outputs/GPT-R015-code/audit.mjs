// Exact finite checks of the expectation identities in Appendix C.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
function test(A,flip,description){
  const n=A.length,part=Array(n).fill(-1);
  function mark(x,p){
    if(part[x]!==-1){assert.equal(part[x],p);return;}
    part[x]=p;
    for(const z of A[x])mark(z,p^1);
  }
  for(let i=0;i<n;i++)if(part[i]===-1)mark(i,flip);
  const W=[],B=[];for(let i=0;i<n;i++)(part[i]?B:W).push(i);
  const adj=Array.from({length:n},()=>new Map());
  const choose=k=>k*(k-1)/2;
  const tot={choices:0,D:0,Q3:0,Q2:0,T:0,Z:0};
  const multi=new Int16Array(n*n);
  function inspect(){
    multi.fill(0);
    let a=0,h=0,f=0,c=0,iso=0,T=0;
    for(const x of W){
      const G=adj[x],d=A[x].length,e=A[x].filter(t=>A[t].length===2).length;
      assert.equal(G.size,2*d-e);
      let aa=0,hh=0,ff=0,cc=0,ii=0,tt=0;
      for(const [p,b] of G){
        const L=[];
        for(const [q,r] of G){
          if(b===r)continue;
          if(p<q){multi[n*p+q]++;tt++;}
          if(adj[p].has(q))L.push(r);
        }
        assert(L.length<=2);
        if(!L.length)ii++;
        if(L.length===2){if(L[0]===L[1])aa++;else hh++;}
        if(A[b].length===2)cc+=L.length;
        ff+=L.length;
      }
      ff/=2;
      assert.equal(tt,4*choose(d)-2*e*(d-1)+choose(e));
      assert.equal(ii,G.size-2*ff+aa+hh);
      const bound=3*d-(d===2?3:0)-3.5*e+(d>=4?(e===0?4:3):0);
      assert(tt+G.size/2-2*ff+aa+cc/2>=bound);
      a+=aa;h+=hh;f+=ff;c+=cc;iso+=ii;T+=tt;
    }
    assert.equal(a,h);assert.equal(f%3,0);assert.equal(c%2,0);
    let D=0,Z=0;
    for(const x of W)for(const y of W)if(x<y){
      const r=multi[x*n+y];D+=choose(r);if(!r)Z++;
    }
    assert(2*Z>=iso);assert(T<=choose(W.length)-Z+D);
    tot.choices++;tot.D+=D;tot.Q3+=f;tot.Q2+=c/2;
    tot.T+=T;tot.Z+=Z;
  }
  function orders(i){
    if(i===B.length){inspect();return;}
    const b=B[i],t=A[b],k=t.length;
    assert(k>=2&&k<=4);
    const list=k<4?[t]:[t,[t[0],t[1],t[3],t[2]],[t[0],t[2],t[1],t[3]]];
    for(const ord of list){
      const edges=[];
      for(let j=0;j<(k===2?1:k);j++){
        const p=ord[j],q=ord[(j+1)%k];
        assert(!adj[p].has(q));edges.push([p,q]);
        adj[p].set(q,b);adj[q].set(p,b);
      }
      orders(i+1);
      for(const [p,q] of edges){adj[p].delete(q);adj[q].delete(p);}
    }
  }
  orders(0);
  assert.equal(tot.D,tot.Q3-tot.Q2);
  const low=L=>L.filter(u=>A[u].length===2).length;
  console.log(JSON.stringify({description,flip,white:W.length,lowW:low(W),lowB:low(B),...tot}));
}
for(const n of [38,72]){
  const original=JSON.parse(readFileSync(new URL('example'+n+'.json',import.meta.url)));
  const A=structuredClone(original);
  for(let k=0;k<=2;k++){
    for(let f=0;f<2;f++)test(A,f,n+' minus '+k+' edges');
    if(k===2)break;
    const x=A.findIndex(a=>a.length===3&&a.some(y=>A[y].length===3));
    const y=A[x].find(y=>A[y].length===3);
    A[x]=A[x].filter(t=>t!==y);A[y]=A[y].filter(t=>t!==x);
  }
  if(n===72){
    const v=original.findIndex(a=>a.length===4&&a.every(y=>original[y].length===3));
    assert(v>=0);
    const J=structuredClone(original);
    const used=new Set();
    for(const [vertex,N] of original.entries()){
      if(N.length!==4 || used.size===2)continue;
      const dist=Array(n).fill(-1),q=[v];dist[v]=0;
      for(const u of q)for(const r of original[u])if(dist[r]<0){q.push(r);dist[r]=dist[u]+1;}
      if(dist[vertex]%2!==0)continue;
      const y=N.find(a=>J[a].length===3&&!used.has(a));
      if(y===undefined)continue;
      used.add(y);
      J[y]=J[y].filter(t=>t!==vertex);
      J[vertex]=J[vertex].filter(t=>t!==y);
    }
    assert.equal(used.size,2);
    for(let f=0;f<2;f++)test(J,f,'72 two low vertices on the same side');
    const H=structuredClone(original);
    for(const y of H[v].slice(0,2))H[y]=H[y].filter(t=>t!==v);
    H[v]=H[v].slice(2);
    for(let f=0;f<2;f++)test(H,f,'72 one degree-four vertex reduced to two');
  }
}
