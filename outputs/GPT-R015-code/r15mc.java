// java r15mc.java M c [mode=3] [last=16]
// Only use the cubic case (c).
// All labels in a part fit a long. Any overflow aborts the run.
import java.util.*;
class r15mc {
 static int M,D,mode,K;static long calls,pivots,tests,forbidden,forbidLines;
 static boolean cubic;
 static final long[] incident=new long[64], line=new long[64];
 static final int[] end=new int[64], parent=new int[64];
 static int maxL; static long shell;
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
   if(!cubic&&u>2*D)for(int j=lo;j<b;j++)if(end[j]<u && (line[j]&heavyP)==0)old|=bit(j);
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
   if((bit(u)&shell)!=0)avail&=~shell; long xs=representatives(avail&below(Math.min(n+1,M-1)),u,n);
   while(xs!=0){
     int x=idx(xs);xs&=xs-1;
     int nn=Math.max(n,x+1);pivots++;
     long ys=avail&below(Math.min(nn+1,M))&~below(x+1);
     if((bit(x)&shell)!=0)ys&=~shell; if((ys&below(n))!=0){inspect(x,0);ys&=~forbidden;}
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
       if(accept(b))run(u,Math.max(nn,y+1),b+1,b+1,x+1,hp,heavyB,ban); undo(b);
       incident[u]^=bit(b);incident[x]^=bit(b);incident[y]^=bit(b);
       line[b]=0;
     }
   }
 }
 // The 2D points at distance 2 form D unordered pairs. Retain, in advance,
 // every other line meeting the shell in >=2 points, up to all pair relabelings.
 static ArrayList<int[]> perms=new ArrayList<>();
 static int[] perm=new int[9];
 static int patternCount=0,all=0,seeds=0;
 static void permutations(int at,int used){
   if(at==D){
     int[] vals=new int[1<<(2*D+1)];
     for(int a=2;a<vals.length;a+=2)vals[a]=vals[a&(a-1)]|(1<<perm[idx(a)]);
     perms.add(vals);return;
   }
   for(int k=0;k<D;k++)if((used>>k&1)==0)for(int flip=0;flip<2;flip++){
     perm[2*at+1]=2*k+1+flip;
     perm[2*at+2]=2*k+2-flip;
     permutations(at+1,used|(1<<k));
   }
 }
 static boolean canonical(int b){
   int[] t=new int[b-D];
   for(int[] map:perms){
     for(int i=D;i<b;i++)t[i-D]=map[(int)line[i]];
     Arrays.sort(t);
     for(int i=D;i<b;i++){
       if(t[i-D]<line[i])return false;
       if(t[i-D]>line[i])break;
     }
   }
   return true;
 }
 static void fill(int i,int b,int n){
   if(i==b){
     long hp=0,hb=0,ban=0;
     for(int a=0;a<n;a++)if(Long.bitCount(incident[a])>3)hp|=bit(a);
     for(int j=0;j<b;j++)if(Long.bitCount(line[j])>3)hb|=bit(j);
     if(cubic&&(hp!=0||hb!=0))return;
     for(int a=0;a<n;a++)if((incident[a]&hb)!=0&&(hp&bit(a))!=0)return;
     for(int a=0;a<n;a++)if(Long.bitCount(incident[a])>=3&&(cubic||(incident[a]&hb)!=0))ban|=bit(a);
     seeds++;
     rooted(n,b,ban);return;
   }
   if(Long.bitCount(line[i])>=3){fill(i+1,b,n);return;}
   for(int x=2*D+1;x<=n&&x<M;x++){
     if(cubic&&Long.bitCount(incident[x])>=3)continue;
     if(x<n){inspect(x,bit(i));if(forbidLines==0)continue;}
     incident[x]|=bit(i);line[i]|=bit(x);end[i]=x;
     fill(i+1,b,Math.max(x+1,n));
     incident[x]^=bit(i);line[i]^=bit(x);end[i]=2*D;
   }
 }
 static void enumerate(int b,long smallest){
   all++;
   if(canonical(b)){patternCount++;fill(D,b,2*D+1);}
   long[] blocked=new long[2*D+1];
   for(int p=1;p<=2*D;p++){inspect(p,0);blocked[p]=forbidden;}
   outer:for(long z=smallest;z<=shell;z+=2){
     if(Long.bitCount(z)<2||Long.bitCount(z)>(cubic?3:D))continue;
     for(long q=z;q!=0;q&=q-1)if((blocked[idx(q)]&z)!=Long.lowestOneBit(q))continue outer;
     line[b]=z;end[b]=2*D;parent[b]=-1;
     for(long q=z;q!=0;q&=q-1)incident[idx(q)]|=bit(b);
     enumerate(b+1,z+2);
     for(long q=z;q!=0;q&=q-1)incident[idx(q)]^=bit(b);
     line[b]=0;
   }
 }
 static void patterns(){
   if(M<2*D+1)return;
   permutations(0,0);shell=below(2*D+1)&~1L;
   for(int j=0;j<D;j++){
     line[j]=1|bit(2*j+1)|bit(2*j+2);end[j]=2*D;parent[j]=0;
     incident[0]|=bit(j);incident[2*j+1]=incident[2*j+2]=bit(j);
   }
   enumerate(D,2);
   System.out.printf("perms=%d all=%d canonical=%d seeds=%d%n",perms.size(),all,patternCount,seeds);
 }
 // In a cubic graph a theta of three length-3 paths (if one exists)
 // gives a point root with a single line contacting all three root groups.
 // Otherwise choose a root maximizing the number of 6-cycles over BOTH parts.
 static int cap6;static boolean theta;
 static long[] col=new long[64];
 static int[] count=new int[128],size=new int[64];
 static int[][] hist=new int[64][192];
 static boolean[] integrated=new boolean[64];
 static boolean touch(int b,int x){
   hist[b][size[b]++]=x;
   return ++count[x]<=cap6;
 }
 static boolean accept(int b){
   long t=line[b];
   if(theta)return true;
   long common=~0L;
   for(long q=t;q!=0;q&=q-1)common&=col[idx(q)];
   if(common!=0)return false;
   for(long q=t;q!=0;q&=q-1){
     int x=idx(q);
     for(long z=t^bit(x);z!=0;z&=z-1){
       int y=idx(z);
       for(long v=incident[y]&below(b);v!=0;v&=v-1)
         if(Long.bitCount(col[x]&line[idx(v)])>=2)return false;
       if(y<x)continue;
       for(long v=col[x]&col[y];v!=0;v&=v-1){
         int w=idx(v);
         int o=idx(incident[x]&incident[w]&below(b)),a=idx(incident[y]&incident[w]&below(b));
         if(!touch(b,x)||!touch(b,y)||!touch(b,w)||!touch(b,64+b)||!touch(b,64+o)||!touch(b,64+a))return false;
       }
     }
   }
   for(long q=t;q!=0;q&=q-1)col[idx(q)]|=t^Long.lowestOneBit(q);
   integrated[b]=true;
   return true;
 }
 static void undo(int b){
   if(theta)return;
   while(size[b]>0)count[hist[b][--size[b]]]--;
   if(integrated[b]){
     for(long q=line[b];q!=0;q&=q-1)col[idx(q)]&=~line[b];
     integrated[b]=false;
   }
 }
 static void rooted(int n,int b,long ban){
   if(!cubic)throw new AssertionError();
   theta=false;cap6=0;
   for(int j=D;j<b;j++){
     int a=Long.bitCount(line[j]&shell);cap6+=a*(a-1)/2;
     if(a==3)theta=true;
   }
   int i=0;
   while(i<b&&accept(i))i++;
   if(i==b){
     long prev=calls;
     run(1,n,b,0,0,0,0,ban);
     System.out.println(Arrays.toString(Arrays.copyOfRange(line,D,b))+" "+(calls-prev));
   }
   for(int j=Math.min(i,b-1);j>=0;j--)undo(j);
 }
 public static void main(String[] args){
   M=Integer.parseInt(args[0]);cubic=args[1].equals("c");D=cubic?3:4;
   mode=args.length>2?Integer.parseInt(args[2]):3;int lim=args.length>3?Integer.parseInt(args[3]):16;
   if(M>61||M<3||lim!=16&&lim!=8||!cubic&&!args[1].equals("h"))throw new AssertionError();
   K=lim/2-1;
   long t=System.nanoTime();
   patterns();
   System.out.printf("none M=%d D=%d mode=%d lim=%d calls=%d pivots=%d tests=%d maxL=%d time=%.3f%n",M,D,mode,lim,calls,pivots,tests,maxL,(System.nanoTime()-t)/1e9);
 }
}
