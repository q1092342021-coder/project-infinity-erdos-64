public class r26counterBoth {
 final int k,e,a;
 long[] N,W;
 long black;
 long nodes,growth,path,cycle;
 r26counterBoth(int n,int d,int third){
   k=n;e=d;a=third;
   N=new long[k];W=new long[k*2];black=bit(k)-1;
   for(int i=0;i<k;i++){
     add(i,i);add(i,(i+1)%k);
   }
 }
 static long bit(int j){return 1L<<j;}
 static int id(long j){return Long.numberOfTrailingZeros(j);}
 void add(int x,int v){N[x]|=bit(v);W[v]|=bit(x);}
 void remove(int x,int v){N[x]^=bit(v);W[v]^=bit(x);}
 boolean other(int x,int j){
    for(long b=W[j]&~bit(x);b!=0;b&=b-1)
       if(around(id(b),x,k-2,bit(x)|(b&-b),bit(j)))return true;
    return false;
 }
 boolean around(int b,int x,int rem,long blacks,long whites){
    if(rem==0)return (N[b]&N[x]&~whites)!=0;
    for(long i=N[b]&~whites;i!=0;i&=i-1){
      long S=W[id(i)]&~blacks;
      for(long q=S;q!=0;q&=q-1)if(around(id(q),x,rem-1,blacks|(q&-q),whites|(i&-i)))return true;
    }
    return false;
 }
 long missing;
 // A bit is a candidate white target. Remove it when a tested path exists.
 boolean done(int b,int rem,long blacks,long whites){
   if(rem==0){missing&=~(N[b]&~whites);return Long.bitCount(missing)<2;}
   for(long i=N[b]&~whites;i!=0;i&=i-1){
     long S=W[id(i)]&~blacks;
     for(long q=S;q!=0;q&=q-1)if(done(id(q),rem-1,blacks|(q&-q),whites|(i&-i)))return true;
   }
   return false;
 }

 static int extmode;
 // extmode=2 or 4 is the number of edges in the exterior white-white path.
 int wa,wb;
 long mates;
 boolean ww(int b,int rem,long blacks,long whites){
   if(rem==0){mates&=~(N[b]&~whites);return mates==0;}
   for(long i=N[b]&~whites;i!=0;i&=i-1){
     long S=W[id(i)]&~blacks;
     for(long q=S;q!=0;q&=q-1)if(ww(id(q),rem-1,blacks|(q&-q),whites|(i&-i)))return true;
   }
   return false;
 }
 boolean step(int t,int rem){
   for(long b=W[t];b!=0;b&=b-1)if(ww(id(b),rem-1,b&-b,bit(t)))return true;
   return false;
 }
 boolean pairs(){
   for(long t=missing;t!=0;t&=t-1){
      if((t&(t-1))==0)break;
      int x=id(t);mates=t&(t-1);
      {
        if(extmode==2&&(step(x,1)||step(x,3)||step(x,7)))continue;
        if(extmode==4&&(step(x,2)||step(x,6)))continue;
      }
      if(step(x,k-extmode/2))continue;
      wa=x;wb=id(mates);
      return true;
   }
   return false;
 }
 boolean skip(){
   missing=black&~3L;
   for(int i=2;i<k;i++)if(Long.bitCount(W[i])>3)missing^=bit(i);
   return Long.bitCount(missing)<2||done(0,2,1,0)||done(0,6,1,0)||done(0,k-2,1,0)||!pairs();
 }
 long choices(int x,long empty){
    return (black&~N[x])|((empty&~bit(x))<<k);
 }
 int prio(int b){
   int x=Math.min(b,k-b),y=Math.abs(b-e);
   return Math.min(x,Math.min(y,k-y));
 }
 boolean search(long left,int ext){
    nodes++;
    if(left==0)return true;
    int x=-1,p=999;
    for(long z=left;z!=0;z&=z-1)if(prio(id(z))<p){p=prio(id(z));x=id(z);}
    long X=bit(x);
    for(long V=choices(x,left);V!=0;V&=V-1){
       int j=id(V),mate=j-k;
       if(mate>=0&&(N[x]&N[mate])!=0)continue;
       if(mate<0){
          boolean bad=false;
          for(long b=W[j];b!=0;b&=b-1)if((N[id(b)]&N[x])!=0){bad=true;break;}
          if(bad)continue;
       }
       // For j >= k the second endpoint is mate=j-k. Introduce one white.
       // No upper bound is imposed on degrees of cycle whites.
       if(mate>=0){j=k+ext;add(mate,j);}
       add(x,j);
       growth++;
       if(skip()){path++;}
       else if(other(x,j))cycle++;
       else if(search(left^X^(mate<0?0:bit(mate)),ext+(mate<0?0:1)))return true;
       remove(x,j);
       if(mate>=0)remove(mate,j);
    }
    return false;
 }
 boolean run(){
    boolean found=search(black^bit(0)^bit(e)^bit(a),0); if(found)System.out.println("PAIR "+k+" "+e+" "+a+" w="+wa+","+wb);

    if(found)for(int i=0;i<k;i++){
       System.out.print(i+" [");
       for(long b=N[i];b!=0;b&=b-1)System.out.print(id(b)+" ");
       System.out.println("]");
    }
    return found;
 }

 public static void main(String[] args){
   int n0=6,n1=args.length==0?16:(args[0].equals("--long")?18:17);
   for(extmode=2;extmode<=4;extmode+=2)
   for(int n=n0;n<=n1;n++){
     long nodes=0,attempts=0,path=0,cycle=0,roots=0;
     for(int d=1;d<=n/2;d++)for(int t=d+1;t<n&&t<=n-d;t++){
       var G=new r26counterBoth(n,d,t);
       if(G.run())throw new AssertionError("inspect candidate");
       if(G.nodes>0)roots++;
       nodes+=G.nodes;attempts+=G.growth;path+=G.path;cycle+=G.cycle;
     }
     if(nodes-roots+path+cycle!=attempts)throw new AssertionError();
     System.out.printf("%d ext=%d nodes=%d attempts=%d path=%d cycle=%d%n",n,extmode,nodes,attempts,path,cycle);
   }
 }
}
