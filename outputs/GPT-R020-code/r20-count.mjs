// Independent verifier for the r=128 five-gap enumeration.
// Usage: import {independent} from './r20-count.mjs'
// Compare independent(cf,T) with the count for every surviving template.
// Read each circuit directly on slack variables. Eliminate the first flexible
// gap by the budget equation, then assign the others in reverse index order.
export function independent(cf,T){
  const free=[]
  let slack=124
  for(let i=0;i<5;i++){
    slack-=T[i]
    if(T[i]>=3)free.push(i)
  }
  if(slack<0 || slack%2 || (!free.length && slack))return 0
  slack/=2
  const pivot=free.shift()
  free.reverse()
  // Mask bits refer to new variables, each measured in added pairs of steps.
  // Each table entry forbids a sum of selected new variables. Up to four
  // variables remain. The mask may use three or four variables.
  const bad=new Uint8Array(16*64)
  for(const [cost,mask] of cf){
    let base=cost
    for(let i=0;i<5;i++)if((mask>>i)&1)base+=T[i]
    const has=pivot!==undefined && ((mask>>pivot)&1)!==0
    let k=0
    for(let j=0;j<free.length;j++)
      if(Boolean((mask>>free[j])&1)!==has)k|=1<<j
    for(let t=0;t<=(k?slack:0);t++){
      const length=base+2*(has?slack-t:t)
      if(length>=2 && Number.isInteger(Math.log2(length)))bad[k*64+t]=1
    }
  }
  if(bad[0])return 0
  let count=0
  for(let a=0;a<=(free.length?slack:0);a++){
    if(bad[64+a])continue
    for(let b=0;b<=(free.length>=2?slack-a:0);b++){
      if(bad[128+b]||bad[192+a+b])continue
      for(let c=0;c<=(free.length>=3?slack-a-b:0);c++){
        if(bad[256+c]||bad[320+a+c]||bad[384+b+c]||bad[448+a+b+c])continue
        if(free.length<4){count++;continue}
        for(let d=slack-a-b-c;d>=0;d--){
          if(bad[512+d]||bad[576+a+d]||bad[640+b+d]||bad[704+a+b+d])continue
          if(bad[768+c+d]||bad[832+a+c+d]||bad[896+b+c+d]||bad[960+a+b+c+d])continue
          count++
        }
      }
    }
  }
  return count
}
