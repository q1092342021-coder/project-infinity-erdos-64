// Three black vertices of degree two, at least two simultaneous missing targets.
// Each target must miss lengths 5, 13 and 2*k-3. Reject C4, C8, C16 and extra C_(2*k).
public class r25targets {
 final int k,e,a;
 long[] N,W;
 long black;
 long nodes,growth,path,cycle;
 r25targets(int n,int d,int third){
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
       if(around(id(b),x,2,bit(x)|(b&-b),bit(j))||around(id(b),x,6,bit(x)|(b&-b),bit(j))||around(id(b),x,k-2,bit(x)|(b&-b),bit(j)))return true;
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
 boolean skip(){
   missing=black&~3L;
   for(int i=2;i<k;i++)if(Long.bitCount(W[i])>3)missing^=bit(i);
   return Long.bitCount(missing)<2||done(0,2,1,0)||done(0,6,1,0)||done(0,k-2,1,0);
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
    boolean found=search(black^bit(0)^bit(e)^bit(a),0); if(found)System.out.println("FAIL "+k+" "+e+" "+a+" "+Long.toBinaryString(missing));

    if(found)for(int i=0;i<k;i++){
       System.out.print(i+" [");
       for(long b=N[i];b!=0;b&=b-1)System.out.print(id(b)+" ");
       System.out.println("]");
    }
    return found;
 }
 public static void main(String[] args){
   final int bound=args.length==0?17:Integer.parseInt(args[0]);
   if(bound<9||bound>30)throw new IllegalArgumentException();
   for(int n=9;n<=bound;n++){
     long nodes=0,attempts=0,path=0,cycle=0,roots=0;
     for(int d=1;d<=n/2;d++)for(int t=d+1;t<n&&t<=n-d;t++){
       var G=new r25targets(n,d,t);
       if(G.run())throw new AssertionError("inspect surviving graph");
       if(G.nodes>0)roots++;
       nodes+=G.nodes;attempts+=G.growth;path+=G.path;cycle+=G.cycle;
     }
     if(nodes-roots+path+cycle!=attempts)throw new AssertionError();
     System.out.printf("%d nodes=%d attempts=%d path=%d cycle=%d%n",n,nodes,attempts,path,cycle);
   }
 }
}
