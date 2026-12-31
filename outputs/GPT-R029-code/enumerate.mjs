import assert from 'node:assert/strict'
const e=[],rows=Array.from({length:19},()=>[]),deg=new Uint8Array(19)
let calls=0,leaves=0,extra=0,success=0
const lim=11000000
function ban(x){
  let m=1<<x
  for(const T of rows[x])for(const a of T)if(a!==x){
     m|=1<<a
     for(const U of rows[a])if(T!==U)for(const b of U)if(b!==a){
       for(const V of rows[b])if(U!==V&&V!==T)for(const c of V)if(c!==b&&c!==a)m|=1<<c
     }
  }
  return m
}
function dfs(u,n,low,f){
 if(++calls>lim){console.log({calls,leaves,extra,success});process.exit(1)}
 if(u===n){
   if(n!==19||low.length!==3||e.length!==18)return
   leaves++
   const [v,w]=low.slice(1)
   const blocks=ban(0)
   if((blocks>>v&1)||(blocks>>w&1)||(ban(v)>>w&1)){
      if(!extra)console.log(JSON.stringify(e))
      extra++
   }else success++
   return
 }
 if(19-u<3-low.length)return
 if(deg[u]===2&&low.length<3)dfs(u+1,n,[...low,u],u+2)
 if(deg[u]===3){dfs(u+1,n,low,u+2);return}
 if(e.length===18||u===0&&deg[u]===2)return
 let no=ban(u)

 for(let x=f;x<=n&&x<18;x++){
   if(no>>x&1||deg[x]===3)continue
   const nx=Math.max(n,x+1),both=no|ban(x)
   for(let y=x+1;y<=nx&&y<19;y++){
     if(both>>y&1||deg[y]===3)continue
     const T=[u,x,y]
     for(const i of T){deg[i]++;rows[i].push(T)}
     e.push(T)
     dfs(u,Math.max(nx,y+1),low,x+1)
     e.pop()
     for(const i of T){deg[i]--;rows[i].pop()}
   }
 }
}
dfs(0,1,[],1)
console.log({calls,leaves,extra,success})
assert.deepEqual([calls,leaves,extra,success],[10631070,384,0,384])
