// Project Infinity R021. Independent check for r=128. No libraries beyond JDK 21.
// Uses the six normalized inputs also checked against R020 by the Node generator.
import java.util.*;
import java.io.*;
import java.nio.file.*;
import java.util.stream.*;
public class Replay21 {
 static final int[] names={38,60,69,96,116,141};
 static final int[][] starts={{3,6,8,14},{1,3,5,7},{1,7,10,12},{3,5,7,9},{5,7,9,11},{7,9,11,13}};
 static final int[] zs={4,8,8,10,12,14};
 static final int[][] spokes={{2,6,10,14},{2,6,10,14},{2,6,10,14},{4,8},{6,10},{8,12}};
 static void ok(boolean b){if(!b)throw new AssertionError();}
 static int pair(int x,int y){return Math.min(x,y)*32+Math.max(x,y);}
 static int idx(int n){for(int i=0;i<6;i++)if(n==names[i])return i;throw new AssertionError();}
 static int[] read(String line){return Arrays.stream(line.trim().split(" ")).mapToInt(Integer::parseInt).toArray();}
 static class Base {
   final int s;
   final int[] local=new int[6];
   final int[] gap=new int[4];
   final int[] t=new int[4];
   final int[] g=new int[24];
   final Set<String> seen=new HashSet<>();
   final HashSet<Long> remaining=new HashSet<>();
   final Map<String,Integer> keys=new TreeMap<>();
   int fixed,raw,good;
   Base(int i){
     s=i;
     for(int j=0;j<16;j++)g[j]=pair(j,(j+1)%16);
     for(int j=0;j<4;j++)local[j]=g[starts[i][j]];
     int k=4;fixed=16;
     for(int w:spokes[i]){
       g[fixed++]=pair(w,16);
       if(Arrays.stream(starts[i]).anyMatch(a->a==w||a+1==w))local[k++]=pair(w,16);
     }
     ok(k==6);
     int mask=0;
     for(int e:local)mask^=(1<<(e>>5))|(1<<(e&31));
     ok(Integer.bitCount(mask)==6);
     assign(0,mask);
     ok(seen.size()==24);
   }
   // Pair the six endpoints and the two copies of h in every possible way.
   void assign(int d,int mask){
     if(d==4){
       int[] path=Arrays.copyOf(local,10);
       System.arraycopy(gap,0,path,6,4);
       if(!circuit(path,1023))return;
       int[] sorted=gap.clone();Arrays.sort(sorted);
       String key=Arrays.toString(sorted);
       if(!seen.add(key))return;
       keys.put(key,keys.size());
       System.arraycopy(sorted,0,g,fixed,4);
       enumerate(sorted,keys.get(key));
       return;
     }
     int a=0;
     if(d>=2){a=Integer.numberOfTrailingZeros(mask);mask^=1<<a;}
     for(int sub=mask;sub!=0;sub&=sub-1){
       int b=Integer.numberOfTrailingZeros(sub);
       gap[d]=pair(a,b);assign(d+1,mask^(1<<b));
     }
   }
   static boolean circuit(int[] edges,int set){
     if(set==0)return false;
     int[] near=new int[17],d=new int[17];int points=0;
     for(int sub=set;sub!=0;sub&=sub-1){
       int edge=edges[Integer.numberOfTrailingZeros(sub)],a=edge>>5,b=edge&31;
       if(++d[a]>2||++d[b]>2)return false;
       near[a]|=1<<b;near[b]|=1<<a;points|=(1<<a)|(1<<b);
     }
     if(Integer.bitCount(points)!=Integer.bitCount(set))return false;
     int reached=0,queue=points&-points;
     while(queue!=0){int x=Integer.numberOfTrailingZeros(queue);reached|=1<<x;queue=(queue|near[x])&~reached;}
     return reached==points;
   }
   void enumerate(int[] sorted,int order){
     // Spanning tree is 0-1-...-15 and the first spoke. Each even edge subset
     // is determined by the other spokes, closing ring edge, and gap edges.
     int maskP=15<<fixed;
     for(int p:local)for(int x=0;x<fixed;x++)if(g[x]==p)maskP|=1<<x;
     ok(circuit(g,maskP));
     boolean[][] bad=new boolean[16][123];
     int phit=0,rhit=0;
     for(int sel=1;sel<(1<<(fixed+4-16));sel++){
        int use=((sel&1)<<15)|((sel>>1)<<17);
        int odd=0;
        for(int m=use;m!=0;m&=m-1){int e=g[Integer.numberOfTrailingZeros(m)];odd^=(1<<(e>>5))|(1<<(e&31));}
        if((odd&(1<<16))!=0){use|=1<<16;odd^=(1<<16)|(1<<spokes[s][0]);}
        for(int j=0;j<15;j++)if((odd&(1<<j))!=0){use|=1<<j;odd^=3<<j;}
        ok(odd==0);
        if(!circuit(g,use))continue;
        if(use==65535){rhit++;continue;}
        if(use==maskP){phit++;continue;}
        int w=Integer.bitCount(use&((1<<fixed)-1)),m=use>>fixed;
        for(int i=4;i<=128;i*=2)if(i>=w&&i-w<=122)bad[m][i-w]=true;
     }
     ok(phit==1&&rhit==1);
     int[] lower=new int[4];
     for(int i=0;i<4;i++){
        int a=sorted[i]>>5,b=sorted[i]&31;
        lower[i]=a==0&&b==zs[s]?4:2+((a+b)%2);
     }
     lengths(0,122,order,lower,bad);
   }
   void lengths(int i,int amount,int order,int[] lower,boolean[][] bad){
     if(i<3){
       for(int k=lower[i];k<=amount;k+=2){t[i]=k;lengths(i+1,amount-k,order,lower,bad);}
       return;
     }
     if(amount<lower[3])return;
     ok((amount-lower[3])%2==0);t[3]=amount;
     raw++;
     for(int m=0;m<16;m++){
        int u=0;for(int j=0;j<4;j++)if((m&(1<<j))!=0)u+=t[j];
        if(bad[m][u])return;
     }
     good++;
     ok(remaining.add(code(order,t)));
   }
   long code(int order,int[] t){
     long v=order;
     for(int a:t){ok(a>=2&&a<128);v=(v<<7)+a;}
     return v;
   }
   void consume(int[] rec){
     for(int j=1;j<=8;j++)ok(rec[j]>=0&&rec[j]<16);
     int[] pairs=new int[4],weights=new int[4];
     for(int j=0;j<4;j++)pairs[j]=pair(rec[1+2*j],rec[2+2*j]);
     int[] copy=pairs.clone();Arrays.sort(copy);
     for(int j=0;j<4;j++)weights[Arrays.binarySearch(copy,pairs[j])]=rec[9+j];
     int ord=keys.get(Arrays.toString(copy));
     ok(remaining.remove(code(ord,weights)));
   }
 }
 static class Audit{
   final int[][] adj=new int[135][4];
   final int[] degree=new int[135],side=new int[135];
   final boolean[] stack=new boolean[135],denied=new boolean[135];
   int[] trace;int ptr;
   static final java.util.concurrent.atomic.AtomicInteger deepest=new java.util.concurrent.atomic.AtomicInteger();
   void join(int x,int y){ok(side[x]!=side[y]);adj[x][degree[x]++]=y;adj[y][degree[y]++]=x;}
   void test(int[] rec,String row){
     trace=read(row);ptr=0;
     Arrays.fill(degree,0);Arrays.fill(side,-1);
     for(int i=0;i<16;i++)side[i]=i%2;
     side[16]=1;
     for(int i=0;i<16;i++)join(i,(i+1)%16);
     for(int y:spokes[idx(rec[0])])join(16,y);
     int p=17;
     for(int j=0;j<4;j++){
       int x=rec[2*j+1];
       for(int a=1;a<rec[9+j];a++){side[p]=1-side[x];join(x,p);x=p++;}
       join(x,rec[2*j+2]);
     }
     ok(p==135);node(0);ok(ptr==trace.length);
   }
   // Mark endpoints of simple paths of the six relevant lengths.
   void paths(int x,int depth){
     if(depth==3||depth==7||depth==15||depth==31||depth==63||depth==127)denied[x]=true;
     stack[x]=true;
     if(depth<127)for(int j=degree[x]-1;j>=0;j--){int y=adj[x][j];if(!stack[y])paths(y,depth+1);}
     stack[x]=false;
   }
   void node(int depth){
     ok(depth<=8);deepest.accumulateAndGet(depth,Math::max);
     int x=trace[ptr++];
     int lack=(x==16?4:3)-degree[x];
     ok(x>0&&lack>0);
     Arrays.fill(denied,false);
     paths(x,0);
     for(int i=0;i<degree[x];i++)denied[adj[x][i]]=true;
     int[] targets=new int[68];int count=0;
     for(int y=1;y<135;y++){
       if(side[y]==side[x]||denied[y])continue;
       if(Math.max(x,y)==16)continue;
       int max=y==16||y>16&&side[y]==0?4:3;
       if(degree[y]<max)targets[count++]=y;
     }
     if(count<lack)return;
     for(int j=0;j<count;j++){
       int y=targets[j];join(x,y);
       node(depth+1);
       ok(adj[x][--degree[x]]==y&&adj[y][--degree[y]]==x);
     }
   }
 }
 public static void main(String[] args)throws Exception{
   Base[] all=IntStream.range(0,6).mapToObj(Base::new).toArray(Base[]::new);
   List<String> data=Files.readAllLines(Path.of(args[0])),proof=Files.readAllLines(Path.of(args[1]));
   ok(data.size()==proof.size());
   int[][] tables=new int[data.size()][];
   for(int i=0;i<data.size();i++){int[] t=tables[i]=read(data.get(i));ok(t.length==13);all[idx(t[0])].consume(t);}
   for(Base b:all){ok(b.remaining.isEmpty());System.out.println(names[b.s]+" raw "+b.raw+" feasible "+b.good);}
   ThreadLocal<Audit> pool=ThreadLocal.withInitial(Audit::new);
   IntStream.range(0,data.size()).parallel().forEach(i->pool.get().test(tables[i],proof.get(i)));
   System.out.println("Verified "+data.size()+" rejection trees. Maximum depth "+Audit.deepest.get());
 }
}
