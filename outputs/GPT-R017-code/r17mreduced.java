import java.util.*;
class r17mreduced {
 static long[] blocks=new long[60],pt=new long[60];
 static int[] tail=new int[60];
 static int P,B,a,b,mode,cap,eMin,eMax,maxP,maxB,root,need;
 static long calls,rows,first,banP,banB,hits,start;
 static long bit(int x){return 1L<<x;}
 static long below(int x){return (1L<<x)-1;}
 static int idx(long z){return Long.numberOfTrailingZeros(z);}
 static int pop(long z){return Long.bitCount(z);}
 // Enumeration of length-1,3,7 point-to-line paths and length-2,6 point-to-point paths.
 static void walk(int x,long S,long L,int j){
   long t=pt[x]&~L;
   if(j!=2){banP|=bit(x);banB|=t;}
   if(j==3)return;
   for(;t!=0;t&=t-1){
     int k=idx(t);
     for(long v=blocks[k]&~S;v!=0;v&=v-1)walk(idx(v),S|(v&-v),L|bit(k),j+1);
   }
 }
 static long inspect(int x){
   banP=banB=0;
   walk(x,bit(x),0,0);
   return ~banP;
 }
 static long slim(long t,int u,int n){
   if((mode&1)==0)return t;
   int last=-1;
   for(long z=t&~below(u+1)&below(n);z!=0;z&=z-1){
     int x=idx(z);
     if(pop(pt[x])==1){int k=idx(pt[x]);if(last==k)t^=bit(x);last=k;}
   }
   return t;
 }
 static void add(int x,int k){pt[x]|=bit(k);blocks[k]|=bit(x);}
 static void del(int x,int k){pt[x]^=bit(k);blocks[k]^=bit(x);}
 static void leaf(int n,int k,long loP,long loB){
   if(P!=n||B!=k||pop(loP)!=a||pop(loB)!=b)return;
   StringJoiner j=new StringJoiner(",","[","]");
   for(int l=0;l<k;l++){
     StringJoiner v=new StringJoiner(",","[","]");
     for(long x=blocks[l];x!=0;x&=x-1)v.add(""+idx(x));
     j.add(v.toString());
   }
   int free=0; for(int i=0;i<P;i++)if((loP&bit(i))==0){inspect(i);free+=pop(below(B)&~loB&~banB);} System.out.println(free+" "+j);
   hits++;
 }
 // Once an old block has grown beyond three, it cannot touch a marked
 // terminal or a vertex already of degree four. The same holds for points.
 static boolean bad(long loP,long loB,int k,int n){
   long high=0,raw=0;
   for(int i=0;i<n;i++)if(pop(pt[i])>=4)high|=bit(i);
   for(int i=0;i<k;i++)if(pop(blocks[i])>=4)raw|=bit(i);
   for(long z=high;z!=0;z&=z-1)if((pt[idx(z)]&(loB|raw))!=0)return true;
   for(long z=raw;z!=0;z&=z-1)if((blocks[idx(z)]&loP)!=0)return true;
   return false;
 }
 static void go(int u,int n,int k,int old,int base,long loP,long loB,int exP,int exB){
   calls++;
   if(u+a-pop(loP)>P||k+b-pop(loB)>B||exP>maxP||exB>maxB)return;
   if((exP>0||exB>0)&&bad(loP,loB,k,n))return;
   if(u==n){leaf(n,k,loP,loB);return;}
   int d=pop(pt[u]);
   if(d>=(u==0?root:3)){
     go(u+1,n,k,0,0,(u==0&&root==2)?loP|1:loP,loB,exP,exB);return;
   }
   if(u!=0&&d==2&&pop(loP)<a&&(pt[u]&loB)==0)go(u+1,n,k,0,0,loP|bit(u),loB,exP,exB);
   long cand=inspect(u)&~loP&~below(base)&below(P);
   if(exB<maxB)for(long z=below(k)&~below(old)&~banB&~loB;z!=0;z&=z-1){
     int l=idx(z);
     if((mode&2)!=0&&u<=tail[l])continue;
     if(root==4&&(blocks[l]&1)!=0&&(mode&8)!=0)continue;
     add(u,l);go(u,n,k,l+1,base,loP,loB,exP,exB+1);del(u,l);
   }
   if(k>=B)return;
   int addU=d==3?1:0;
   if(exP+addU>maxP)return;
   for(long t=slim(cand&below(n+1),u,n);t!=0;t&=t-1){
     int x=idx(t),e=exP+addU+(pop(pt[x])>=3?1:0),z=Math.max(n,x+1);
     if(e>maxP)continue;
     if(u!=0&&pop(loB)<b&&x!=0&&pop(pt[x])<3){
       add(u,k);add(x,k);
       go(u,z,k+1,k+1,x+1,loP,loB|bit(k),e,exB);
       del(x,k);del(u,k);
     }
     if(k+b-pop(loB)>=B||u==0&&d<need)continue;
     long ys=cand&~below(x+1)&below(z+1);
     if((ys&below(n))!=0)ys&=inspect(x);
     for(long s=slim(ys,u,z);s!=0;s&=s-1){
       int y=idx(s),f=e+(pop(pt[y])>=3?1:0);
       if(f>maxP)continue;
       add(u,k);add(x,k);add(y,k);tail[k]=y;
       go(u,Math.max(z,y+1),k+1,k+1,x+1,loP,loB,f,exB);
       del(y,k);del(x,k);del(u,k);
     }
   }
 }
 static int bound(int n,int a,int b){return (n*(n-1)/2+3*a+7*b)/3;}
 static void solve(int v,int w,int x,int y){
   if(v<x||w<y)return;
   if(3*v-x>3*w-y){solve(w,v,y,x);return;}
   P=v;B=w;a=x;b=y;
   eMin=3*B-b;
   eMax=(mode&4)==0?P*B:Math.min(bound(P,a,b),bound(B,b,a));
   if(eMin>eMax)return;
   for(root=2;root<=4;root+=2){
     if(root==2&&(3*P-a!=eMin||a==0))continue;
     maxP=root==4?eMax-3*P+a:0;
     maxB=root==4?eMax-3*B+b:0;
     if(root==4&&maxP<1)continue;
     for(need=0;need<=0;need++){
       long t=calls;rows++;
       go(0,1,0,0,0,0,0,0,0);
       if((mode&16)!=0)System.out.printf("P=%d B=%d a=%d b=%d root=%d need=%d calls=%d%n",P,B,a,b,root,need,calls-t);
     }
   }
 }
 public static void main(String[] args){
   int A=Integer.parseInt(args[0]);cap=Integer.parseInt(args[1]);mode=Integer.parseInt(args[2]);
   int from=args.length==4?Integer.parseInt(args[3]):cap;
   if(A<2||A>4||from<12||cap>40||from>cap||mode!=31)throw new AssertionError();
   start=System.nanoTime();
   for(int n=from;n<=cap;n++){
     calls=rows=hits=0;
     for(int p=6;p<=n-6;p++)if(A>2||p*2<=n)solve(p,n-p,A,4-A);
     if(n>=31)System.out.printf("total A=%d n=%d mode=%d rows=%d calls=%d time=%.3f%n",A,n,mode,rows,calls,(System.nanoTime()-start)/1e9);
   }
 }
}


