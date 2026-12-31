import java.util.Arrays;
import java.util.concurrent.*;

// Independent check using the two ring directions and, in the final test,
// a 95-vertex graph with no compressed edges (the vertex c lies outside).
class r31pcutsCheck {
 final int[] mate=new int[64], roots=new int[3], tails=new int[3];
 int open;
 long nodes,forests,positions,completions;
 static final long powers=(1L<<2)|(1L<<4)|(1L<<8)|(1L<<16)|(1L<<32);
 final long[][] banned=new long[64][64];
 final boolean[] done=new boolean[64];
 final int[][] adj=new int[95][4];
 final int[] deg=new int[95];
 final boolean[] used=new boolean[95];
 int budget,last;
 r31pcutsCheck(){Arrays.fill(mate,-1);}
 // From a chord endpoint or the original root, proceed on the ring
 // until the next visited vertex. Optionally use a chord as we pass.
 void along(int point,int dir,long path,int d){
   while(open!=0 && d<31){
     point=(point+dir+64)%64;
     if((path&(1L<<point))!=0)return;
     path|=1L<<point;
     d++;
     if(d==3||d==7||d==15||d==31)open&=~(1<<(point/2));
     int x=mate[point];
     if(x>=0 && d<30 && (path&(1L<<x))==0){
       along(x,1,path|(1L<<x),d+1);
       along(x,-1,path|(1L<<x),d+1);
     }
   }
 }
 void setup(int source,int x,int direction,long seen,int d){
    while(true){
      x=(x+direction+64)%64;
      if((seen&(1L<<x))!=0)return;
      seen|=1L<<x;d++;
      banned[source][x]|=(powers>>>d)|(1L<<(64-d));
      int z=mate[x];
      if(z<0||(seen&(1L<<z))!=0)continue;
      banned[source][z]|=(powers>>>(d+1))|(1L<<(63-d));
      setup(source,z,1,seen|1L<<z,d+1);
      setup(source,z,-1,seen|1L<<z,d+1);
    }
 }
 long bad(int source,int target){
    if(!done[source]){
       Arrays.fill(banned[source],0);
       setup(source,source,-1,1L<<source,0);
       setup(source,source,1,1L<<source,0);
       done[source]=true;
    }
    return banned[source][target];
 }
 void edge(int a,int b){adj[a][deg[a]++]=b;adj[b][deg[b]++]=a;}
 boolean walk(int x,int length){
    if(x==last){
       if(length==64)return --budget<0;
       return length==2||length==4||length==8||length==16||length==32;
    }
    if(length>=64)return false;
    used[x]=true;
    for(int i=0;i<deg[x];i++){
       int y=adj[x][i];
       if(!used[y]&&walk(y,length+1))return true;
    }
    used[x]=false;
    return false;
 }
 void test(int a,int b,int c,int m,int w,int x,int y,int z){
    completions++;
    Arrays.fill(used,false);Arrays.fill(deg,0);
    for(int i=0;i<64;i++){
       edge(i,(i+1)%64);
       if((i&1)==1 && mate[i]>=0)edge(i,mate[i]);
    }
    int[] from={tails[c],tails[b],tails[a],m};
    int[] to={m,roots[c],roots[b],roots[a]};
    int[] len={z,y,x,w};
    int free=64;
    for(int step=0;step<4;step++){
       int u=from[step],v=to[step];
       for(int k=1;k<len[step];k++){
          edge(u,free);u=free++;
       }
       budget=step==3?1:0;last=v;
       if(walk(u,1))return;
       if(budget!=0)throw new AssertionError("lost Q");
       edge(u,v);
    }
    if(free!=95)throw new AssertionError("size");
    throw new AssertionError("survivor "+Arrays.toString(mate));
 }
 void connect(int picked){
    positions++;
    for(int a=0;a<3;a++)for(int b=0;b<3;b++)if(a!=b){
       int c=3-a-b;
       long bx=bad(tails[a],roots[b]),by=bad(tails[b],roots[c]);
       for(int x=1;x<=31;x+=2)if((bx&(1L<<x))==0)
        for(int y=1;x+y<=32;y+=2)if((by&(1L<<y))==0)
         for(int i=0;i<32;i++)if((picked&(1<<i))==0){
           int m=2*i;
           long bw=bad(roots[a],m),bz=bad(tails[c],m);
           for(int w=2;w+x+y<35;w+=2){
              int z=35-w-x-y;
              if((bw&(1L<<w))==0 && (bz&(1L<<z))==0)
                test(a,b,c,m,w,x,y,z);
           }
         }
    }
 }
 void isolate(int picked,int cnt,int low){
   if(cnt==3){connect(picked);return;}
   for(int j=low;j<32;j++)if((picked&(1<<j))==0){
      roots[cnt]=2*j;tails[cnt]=2*j+1;
      isolate(picked|(1<<j),cnt+1,j+1);
   }
 }
 void solve(int picked,int row,int size,int cap,int left,int seed){
   nodes++;
   if(left==0){
     forests++;
     Arrays.fill(done,false);
     isolate(picked,row+1,0);
     return;
   }
   if(size!=0 && row<2 && (2-row)*size>=left){
      for(int q=0;q<32;q++)if((picked&(1<<q))==0){
         roots[row+1]=2*q;tails[row+1]=2*q+1;
         solve(picked|1<<q,row+1,0,size,left,seed);
      }
   }
   if(size==cap)return;
   int u=tails[row];
   open=~picked&~(1<<((u+1)/2%32));
   if(left==13)open&=1<<seed;
   along(u,-1,1L<<u,0);
   along(u, 1,1L<<u,0);
   for(int avail=open;avail!=0;avail&=avail-1){
     int j=Integer.numberOfTrailingZeros(avail);
     mate[2*j]=u;mate[u]=2*j;
     tails[row]=2*j+1;
     solve(picked|(1<<j),row,size+1,cap,left-1,seed);
     mate[u]=mate[2*j]=-1;
     tails[row]=u;
   }
 }
 public static void main(String[] args)throws Exception{
   int cpus=args.length>0?Integer.parseInt(args[0]):2;
   ExecutorService pool=Executors.newFixedThreadPool(cpus);
   var results=new java.util.ArrayList<Future<r31pcutsCheck>>();
   for(int j=2;j<32;j++){
     final int seed=j;
     results.add(pool.submit(()->{
        var s=new r31pcutsCheck();s.tails[0]=1;s.solve(1,0,0,13,13,seed);return s;
     }));
   }
   pool.shutdown();
   long nodes=1,forests=0,positions=0,completions=0;int i=1;
   for(var result:results){
      var s=result.get();nodes+=s.nodes-1;forests+=s.forests;positions+=s.positions;completions+=s.completions;
      if(++i%5==0)System.out.println("seed<="+i+" forests="+forests);
   }
   System.out.printf("nodes=%d forests=%d positions=%d completions=%d verified%n",nodes,forests,positions,completions);
 }
}
