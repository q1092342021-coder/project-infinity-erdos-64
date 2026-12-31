// java r15m.java M c|h [mode=3] [last=16]
// c = cubic case, h = root assigned at least four and edge minimality.
// All labels in a part fit a long. Any overflow aborts the run.
import java.util.*;
class r15m {
 static int M,D,mode,K;static long calls,pivots,tests,forbidden,forbidLines;
 static boolean cubic;
 static final long[] incident=new long[64], line=new long[64];
 static final int[] end=new int[64], parent=new int[64];
 static int maxL;
 static long below(int n){return (1L<<n)-1;}
 static int idx(long s){return Long.numberOfTrailingZeros(s);}
 static long bit(int n){return 1L<<n;}
 // Bipartite paths have distinct points AND distinct lines. At the last
 // transition union possible destinations, then inspect remaining lines.
 static void trace(int p,long usedP,long usedL,int k){
   long a=incident[p]&~usedL;
   if(k==0||k==1||k==3)forbidLines&=~a;
   if(k==0||k==1||k==3)forbidden|=bit(p);
   while(a!=0){
     int y=idx(a);a&=a-1;
     long b=line[y]&~usedP;
     if(k==K-1){
       forbidden|=b;
       while(b!=0 && forbidLines!=0){
         int x=idx(b);b&=b-1;
         forbidLines&=~(incident[x]&~(usedL|bit(y)));
       }
     }else while(b!=0){
       int x=idx(b);b&=b-1;
       trace(x,usedP|bit(x),usedL|bit(y),k+1);
     }
   }
 }
 static void inspect(int p,long old){
   tests++;forbidden=0;forbidLines=old;
   trace(p,bit(p),0,0);
 }
 // Only identical leaves of the same line, and (mode&2) pairs of
 // consecutive fresh twins of the same parent, may be exchanged.
 static long representatives(long candidates,int u,int n){
   if((mode&1)==0)return candidates;
   long t=candidates&below(n)&~below(u+1);
   int last=-1,head=-1,fresh=-1;
   while(t!=0){
     int a=idx(t);t&=t-1;
     if(Long.bitCount(incident[a])!=1)continue;
     int l=idx(incident[a]);
     if(l==last){candidates&=~bit(a);continue;}
     last=l;
     if((mode&2)!=0 && a+1<n && (t&bit(a+1))!=0&&incident[a+1]==incident[a]&&Long.bitCount(line[l])==3){
       if(fresh==a-2&&head==parent[l])candidates&=~bit(a);
       fresh=a;head=parent[l];
     }
   }
   return candidates;
 }
 static void run(int u,int n,int b,int lo,int first,long heavyP,long heavyB,long cannotGrow){
   calls++;
   if(b>maxL)maxL=b;
   if(u==n){
     System.out.println("witness P="+n+" B="+b+" calls="+calls);
     for(int j=0;j<b;j++)System.out.print(Long.toUnsignedString(line[j])+" ");
     System.out.println();System.exit(0);
   }
   int degree=Long.bitCount(incident[u]);
   if(degree>=(u==0?D:3)){run(u+1,n,b,0,0,heavyP,heavyB,cannotGrow);return;}
   long old=0;
   if(!cubic)for(int j=lo;j<b;j++)if(end[j]<u && (line[j]&heavyP)==0)old|=bit(j);
   long usable=below(M)&~below(first)&~cannotGrow;
   if(cubic)usable&=~below(u+1);
   if(old==0 && Long.bitCount(usable)<2)return;
   inspect(u,old);
   long avail=usable&~forbidden;
   old=forbidLines;
   while(old!=0){
     int j=idx(old);old&=old-1;
     line[j]|=bit(u);incident[u]|=bit(j);
     long ban=cannotGrow;
     for(long q=line[j];q!=0;q&=q-1)if(Long.bitCount(incident[idx(q)])>=3)ban|=Long.lowestOneBit(q);
     run(u,n,b,j+1,first,heavyP,heavyB|bit(j),ban);
     incident[u]^=bit(j);line[j]^=bit(u);
   }
   if(Long.bitCount(avail)<2)return;
   long xs=representatives(avail&below(Math.min(n+1,M-1)),u,n);
   while(xs!=0){
     int x=idx(xs);xs&=xs-1;
     int nn=Math.max(n,x+1);pivots++;
     long ys=avail&below(Math.min(nn+1,M))&~below(x+1);
     if((ys&below(n))!=0){inspect(x,0);ys&=~forbidden;}
     ys=representatives(ys,u,nn);
     while(ys!=0){
       int y=idx(ys);ys&=ys-1;
       if(b>=62)throw new AssertionError("too many lines");
       line[b]=bit(u)|bit(x)|bit(y);parent[b]=u;end[b]=y;
       incident[u]|=bit(b);incident[x]|=bit(b);incident[y]|=bit(b);
       long hp=heavyP,ban=cannotGrow;
       for(long q=line[b];q!=0;q&=q-1){
         int a=idx(q);
         if(Long.bitCount(incident[a])>3)hp|=bit(a);
         if(Long.bitCount(incident[a])>=3&&(cubic||(incident[a]&heavyB)!=0))ban|=bit(a);
       }
       run(u,Math.max(nn,y+1),b+1,b+1,x+1,hp,heavyB,ban);
       incident[u]^=bit(b);incident[x]^=bit(b);incident[y]^=bit(b);
       line[b]=0;
     }
   }
 }
 public static void main(String[] args){
   M=Integer.parseInt(args[0]);cubic=args[1].equals("c");D=cubic?3:4;
   mode=args.length>2?Integer.parseInt(args[2]):3;int lim=args.length>3?Integer.parseInt(args[3]):16;
   if(M>61||M<3||lim!=16&&lim!=8||!cubic&&!args[1].equals("h"))throw new AssertionError();
   K=lim/2-1;
   long t=System.nanoTime();
   run(0,1,0,0,0,0,0,0);
   System.out.printf("none M=%d D=%d mode=%d lim=%d calls=%d pivots=%d tests=%d maxL=%d time=%.3f%n",M,D,mode,lim,calls,pivots,tests,maxL,(System.nanoTime()-t)/1e9);
 }
}
