// Node.js 22+ and JDK 21. Run "node replay.mjs" for controls.
import { readFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve, join } from 'node:path';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
const root=fileURLToPath(new URL('.',import.meta.url)), dir=resolve('r015-classes');
const mode=process.argv[2]??'quick';
assert(['quick','examples','full','queue','weak'].includes(mode));
function check(A,name){
  const n=A.length, color=Array(n).fill(-1), used=Array(n).fill(false);
  for(let u=0;u<n;u++){
    assert(A[u].length>=3 && new Set(A[u]).size===A[u].length);
    for(const v of A[u])assert(Number.isInteger(v)&&v>=0&&v<n&&v!==u&&A[v].includes(u));
  }
  function paint(u,c){
    if(color[u]>=0){assert.equal(color[u],c);return;}
    color[u]=c;
    for(const v of A[u])paint(v,1-c);
  }
  for(let u=0;u<n;u++)if(color[u]<0)paint(u,0);
  function cycle(k){
    function walk(path,u){
      if(path.length===k)return A[u].includes(path[0])?[...path]:null;
      for(const v of A[u])if(v>path[0]&&!used[v]){
        used[v]=true;path.push(v);
        const c=walk(path,v);
        used[v]=false;path.pop();
        if(c)return c;
      }
      return null;
    }
    for(let u=0;u<n;u++){const c=walk([u],u);if(c)return c;}
    return null;
  }
  assert.equal(cycle(4),null); assert.equal(cycle(8),null);
  const c=cycle(16);assert(c&&new Set(c).size===16);
  console.log(JSON.stringify({name,n,maxDegree:Math.max(...A.map(t=>t.length)),cycle16:c}));
}
for(const n of [38,72]){
  const A=JSON.parse(readFileSync(join(root,'example'+n+'.json'),'utf8'));
  assert.equal(A.length,n);check(A,'example'+n);
}
if(mode==='examples')process.exit(0);
mkdirSync(dir,{recursive:true});
const classes=['QueueSplit','ShellQueue','r15m','r15mp','r15mc'];
execFileSync('javac',['-d',dir,...classes.map(c=>join(root,c+'.java'))],{stdio:'inherit'});
function run(command){
  const out=execFileSync('java',['-cp',dir,...command.split(' ')],{encoding:'utf8'}).trim().split(/\r?\n/);
  console.log(command,out.at(-1).startsWith('none')||out.at(-1).includes('found')?out.at(-1):out.at(-2));
  return out;
}
function positive(command){
  const out=run(command);
  if(command.startsWith('r15')){
    const [,n,b]=out.at(-2).match(/^witness P=(\d+) B=(\d+) calls=/).map(Number);
    const A=Array.from({length:n+b},()=>[]);
    const masks=out.at(-1).trim().split(/\s+/).map(BigInt);
    assert.equal(masks.length,b);
    masks.forEach((m,j)=>{
      assert(m>0n&&m<(1n<<BigInt(n)));
      for(let i=0;i<n;i++)if(m>>BigInt(i)&1n){A[i].push(j+n);A[j+n].push(i);}
    });
    check(A,command);
  }else check(JSON.parse(out.find(x=>x.startsWith('[['))),command);
}
function negative(command,calls){
  const s=run(command).at(-1);
  assert(s.startsWith('none ')||s.includes('found=false')||s.includes('"found":false'));
  if(calls!==undefined)assert.equal(Number(s.match(/calls["]?[=:](\d+)/)[1]),calls);
}
negative('QueueSplit 37 6 8 0');
positive('QueueSplit 38 6 8 0');
negative('ShellQueue 42 8',2292);
positive('ShellQueue 75 8');
negative('r15mc 18 c 3 8');
positive('r15mc 19 c 3 8');
positive('r15mp 38 h 3 8');
if(mode==='full'){
  negative('r15mc 47 c 3 16',2795656);
  negative('r15mp 47 h 3 16',30130670);
  negative('r15mc 51 c 3 16',16180618);
}
if(mode==='queue'){
  negative('QueueSplit 75 10 16 2',662219);
  negative('QueueSplit 75 6 16 0',147636560);
  negative('ShellQueue 75 16',100431506);
}
if(mode==='weak'){
  negative('r15mc 49 c 1 16',38849449);
  negative('r15mp 44 h 1 16',26553438);
  negative('r15mp 47 h 1 16',198831504);
}
console.log('OK '+mode);
