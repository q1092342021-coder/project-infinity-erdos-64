// Four defects, smallest order first. Derived from Project Infinity R015.
import java.util.*;
public class FourMin {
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
 static int A,B,N;
 static int pc(long v){return Long.bitCount(v);}
 static void fail(int n,int b,long lp,long lb){
   System.out.printf("LEAF n=%d b=%d lp=%d lb=%d calls=%d%n",n,b,lp,lb,calls);
   for(int i=0;i<b;i++)System.out.print(line[i]+" ");
   System.out.println();
   System.exit(0);
 }
 // thick: degree at least four on point side. non3: incident with a non-three block.
 static void go(int u,int n,int b,int lo,int first,long lp,long lb,long thick,long non3){
   calls++;if(b>maxL)maxL=b;
   if(n+b+B-pc(lb)>N || u+A-pc(lp)>M)return;
   if(u==n){fail(n,b,lp,lb);return;}
   int d=pc(incident[u]);
   if(d==2 && pc(lp)<A && (non3&bit(u))==0){
     go(u+1,n,b,0,0,lp|bit(u),lb,thick,non3);
     if(cubic&&u==0)return;
   }
   if(d>=(u==0?D:3)){go(u+1,n,b,0,0,lp,lb,thick,non3);return;}
   long old=0,ban=lp;
   if(!cubic){
     for(int j=lo;j<b;j++)if(end[j]<u && (line[j]&(lp|thick))==0&&(lb&bit(j))==0)old|=bit(j);
     for(long t=non3;t!=0;t&=t-1)if(pc(incident[idx(t)])>=3)ban|=Long.lowestOneBit(t);
   }else ban|=below(u+1);
   long usable=below(M)&~below(first)&~ban;
   boolean little=d<3 && u!=0 && pc(lb)<B;
   if(old==0&&pc(usable)<(little?1:2))return;
   inspect(u,old);
   long avail=usable&~forbidden;
   old=forbidLines;
   while(old!=0){
     int j=idx(old);old&=old-1;
     line[j]|=bit(u);incident[u]|=bit(j);
     go(u,n,b,j+1,first,lp,lb,thick,non3|line[j]);
     incident[u]^=bit(j);line[j]^=bit(u);
   }
   if(b>=62)throw new AssertionError();
   long xs=representatives(avail&below(Math.min(n+1,M)),u,n);
   while(xs!=0){
     int x=idx(xs);xs&=xs-1;
     int nn=Math.max(n,x+1);pivots++;
     if(little&&pc(incident[x])<3){
       line[b]=bit(u)|bit(x);incident[u]|=bit(b);incident[x]|=bit(b);
       parent[b]=u;end[b]=x;
       go(u,nn,b+1,b+1,x+1,lp,lb|bit(b),thick,non3|line[b]);
       incident[u]^=bit(b);incident[x]^=bit(b);line[b]=0;
     }
     long ys=avail&below(Math.min(nn+1,M))&~below(x+1);
     if((ys&below(n))!=0){inspect(x,0);ys&=~forbidden;}
     ys=representatives(ys,u,nn);
     while(ys!=0){
       int y=idx(ys);ys&=ys-1;
       line[b]=bit(u)|bit(x)|bit(y);parent[b]=u;end[b]=y;
       incident[u]|=bit(b);incident[x]|=bit(b);incident[y]|=bit(b);
       long hp=thick;
       for(long q=line[b];q!=0;q&=q-1)if(pc(incident[idx(q)])>3)hp|=Long.lowestOneBit(q);
       go(u,Math.max(nn,y+1),b+1,b+1,x+1,lp,lb,hp,non3);
       incident[u]^=bit(b);incident[x]^=bit(b);incident[y]^=bit(b);
       line[b]=0;
     }
   }
 }
 public static void main(String[] args){
   N=Integer.parseInt(args[0]); mode=Integer.parseInt(args[1]);
   int lim=Integer.parseInt(args[2]);
   if(N<12||N>100||mode!=0&&mode!=1&&mode!=3||lim!=8&&lim!=16)throw new AssertionError();
   K=lim/2-1;
   for(int i=0;i<=5;i++){
     if(args.length>3&&Integer.parseInt(args[3])!=i)continue;
     cubic=i==5;A=cubic?2:i;B=4-A;
     M=(3*N-4+2*A)/6;D=cubic?2:4;
     long t=System.nanoTime();calls=tests=pivots=maxL=0;
     go(0,1,0,0,0,0,0,0,0);
     System.out.printf(Locale.ROOT,"none N=%d lim=%d mode=%d id=%d A=%d M=%d calls=%d tests=%d maxL=%d time=%.3f%n",N,lim,mode,i,A,M,calls,tests,maxL,(System.nanoTime()-t)/1e9);
   }
 }
}
