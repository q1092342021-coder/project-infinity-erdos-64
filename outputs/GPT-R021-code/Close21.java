import java.io.*;
import java.nio.file.*;
import java.util.*;
import java.util.concurrent.*;
import java.util.stream.*;
public class Close21 {
 static final int LIMIT=8;
 final int r,N;
 final int[][] adj,choices,ready;
 final int[] degree,cap,need,side,ban;
 final boolean[] visited,hit;
 int ver,steps,top;
 long walks;
 final StringBuilder proof=new StringBuilder();
 Close21(int r){
   this.r=r;N=r+7;
   adj=new int[N][4];degree=new int[N];cap=new int[N];need=new int[N];side=new int[N];
   ban=new int[N];visited=new boolean[N];hit=new boolean[r+1];for(int x=4;x<=r;x*=2)hit[x-1]=true;
   choices=new int[LIMIT+1][N];ready=new int[LIMIT+1][N];
 }
 void link(int u,int v){adj[u][degree[u]++]=v;adj[v][degree[v]++]=u;}
 void unlink(int u,int v){degree[u]--;degree[v]--;}
 void init(int[] t){
   ver=steps=top=0;walks=0;proof.setLength(0);
   Arrays.fill(ban,0);Arrays.fill(degree,0);Arrays.fill(cap,3);Arrays.fill(need,3);
   for(int i=0;i<16;i++){side[i]=i&1;link(i,(i+1)%16);}
   side[16]=1;cap[0]=need[0]=cap[16]=need[16]=4;
   if(t[0]<90)for(int j=2;j<=14;j+=4)link(16,j);
   else{
     int a=t[0]==96?4:t[0]==116?6:8;
     link(16,a);link(16,a+4);
   }
   int k=17;
   for(int i=0;i<4;i++){
     int x=t[2*i+1], y=t[2*i+2];
     for(int j=1;j<t[9+i];j++){
       link(x,k);side[k]=side[x]^1;
       if(side[k]==0)cap[k]=4;
       x=k++;
     }
     if(side[x]==side[y])throw new Error();
     link(x,y);
   }
   if(k!=N)throw new Error();
 }
 void walk(int u,int dist){
   if(hit[dist])ban[u]=ver;
   if(dist==r-1)return;
   visited[u]=true;
   final int[] row=adj[u];
   for(int j=0;j<degree[u];j++){
     int w=row[j];
     if(!visited[w])walk(w,dist+1);
   }
   visited[u]=false;
 }
 boolean reject(int d){
   steps++;top=Math.max(d,top);
   if(d>LIMIT||steps>100000)return false;
   int best=N+1,m=-1;
   final int[] row=ready[d],save=choices[d];
   for(int idx=0;idx<N;idx++){
     int x=idx==0?16:idx<=16?idx-1:idx;
     if(degree[x]>=need[x])continue;
     ++ver;walks++;
     walk(x,0);
     for(int j=0;j<degree[x];j++)ban[adj[x][j]]=ver;
     int c=0;
     for(int y=1;y<N;y++){
       if(side[y]==side[x]||cap[y]<=degree[y]||ban[y]==ver)continue;
       if((x==16&&y<16)||(y==16&&x<16))continue;
       row[c++]=y;
     }
     if(c<need[x]-degree[x]){proof.append(x).append(' ');return true;}
     if(c<best){best=c;m=x;System.arraycopy(row,0,save,0,c);}
     if(best==1)break;
   }
   if(m<0||d==LIMIT)return false;
   proof.append(m).append(' ');
   for(int i=0;i<best;i++){
     int y=save[i];
     link(m,y);
     boolean no=reject(d+1);
     unlink(m,y);
     if(!no)return false;
   }
   return true;
 }
 static int[] parse(String line){
   return Arrays.stream(line.trim().split(" ")).mapToInt(Integer::parseInt).toArray();
 }
 static class Tot {
   long walks,steps,bad; int n; long[] depth=new long[LIMIT+1];
   synchronized void add(Close21 c,boolean no){n++;walks+=c.walks;steps+=c.steps;if(!no)bad++;else depth[c.top]++;}
   public String toString(){return " n="+n+" remaining="+bad+" depths="+Arrays.toString(depth)+" walks="+walks+" steps="+steps;}
 }
 public static void main(String[] args)throws Exception{
   int r=Integer.parseInt(args[0]),sample=Integer.parseInt(args[3]);
   List<String> raw=Files.readAllLines(Path.of(args[1]));
   String[] out=new String[raw.size()];
   Map<Integer,Tot> ts=new ConcurrentSkipListMap<>();
   ThreadLocal<Close21> sol=ThreadLocal.withInitial(()->new Close21(r));
   IntStream.range(0,raw.size()).parallel().filter(i->i%sample==0).forEach(i->{
      int[] t=parse(raw.get(i)); Close21 s=sol.get();
      s.init(t);
      boolean no=s.reject(0);
      out[i]=no?s.proof.toString().trim():"X";
      ts.computeIfAbsent(t[0],k->new Tot()).add(s,no);
   });
   try(PrintWriter w=new PrintWriter(args[2])){for(String row:out)if(row!=null)w.println(row);}
   for(var x:ts.entrySet())System.out.println(x.getKey()+" "+x.getValue());
 }
}
