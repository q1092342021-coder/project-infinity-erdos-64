import java.util.*;
public class r25counterPaths {
 final int k,e;
 long[] N,W;
 long black;
 long nodes,growth,path,cycle;
 r25counterPaths(int n,int d){
   k=n;e=d;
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
 boolean path(int b,int rem,long blacks,long whites){
   if(rem==1)return (N[b]&N[e]&~whites)!=0;
   for(long i=N[b]&~whites;i!=0;i&=i-1){
     long S=W[id(i)]&~blacks;
     for(long q=S;q!=0;q&=q-1)if(path(id(q),rem-1,blacks|(q&-q),whites|(i&-i)))return true;
   }
   return false;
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
       int j=id(V),a=j-k;
       // For j >= k the second endpoint is a=j-k. Introduce one white.
       // No upper bound is imposed on degrees of cycle whites.
       if(a>=0){j=k+ext;add(a,j);}
       add(x,j);
       growth++;
       if(path(0,k-3,bit(0)|bit(e),0)){path++;}
       else if(other(x,j))cycle++;
       else if(search(left^X^(a<0?0:bit(a)),ext+(a<0?0:1)))return true;
       remove(x,j);
       if(a>=0)remove(a,j);
    }
    return false;
 }
 boolean run(){
    boolean found=!path(0,k-3,bit(0)|bit(e),0)&&search(black^bit(0)^bit(e),0);

    if(found)for(int i=0;i<k;i++){
       System.out.print(i+" [");
       for(long b=N[i];b!=0;b&=b-1)System.out.print(id(b)+" ");
       System.out.println("]");
    }
    return found;
 }
 public static void main(String[] args){
   final boolean extended=Arrays.asList(args).contains("--extended");
   for(int n=6;n<=(extended?13:12);n++){
     long nodes=0,attempts=0,path=0,cycle=0,roots=0;
     for(int d=1;d<=n/2;d++){
       var G=new r25counterPaths(n,d);
       if(G.run())throw new AssertionError("candidate counterexample");
       if(G.nodes>0)roots++;
       nodes+=G.nodes;attempts+=G.growth;path+=G.path;cycle+=G.cycle;
     }
     if(nodes-roots+path+cycle!=attempts)throw new AssertionError();
     System.out.printf("%d nodes=%d attempts=%d path=%d cycle=%d%n",n,nodes,attempts,path,cycle);
   }
 }
}
