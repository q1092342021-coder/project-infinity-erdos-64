import java.util.*;
class r32check {
 final int[] pair=new int[32],choice=new int[32],edge=new int[32];
 final long[] hist=new long[33],depth=new long[33];
 final int t,k;
 int open;
 long visits,leaves;
 r32check(int t,int k){this.t=t;this.k=k; Arrays.fill(pair,-1);Arrays.fill(edge,-1);}
 // Compress edges until augmentation. From a ring arrival the next
 // ring edge in the same direction is the only possible new white.
 // A chord arrival leaves both adjacent ring whites available.
 void routes(int x,int sign,int used,int left,boolean askWhite){
   int pt=x;
   while(left>0&&open!=0){
      left--;
      pt=(pt+sign)&31;
      if((used & (1<<pt))!=0)break;
      used|=1<<pt;
      if(left==12||left==8||left==0||askWhite&&left==14)
        open&=~(1<<((askWhite&&sign<0)?(pt+31)&31:pt));
      int other=pair[pt];
      if(other<0||left==0||(used&(1<<other))!=0)continue;
      if(askWhite&&(left==13||left==9||left==1))
          open&=~((1<<other)|(1<<((other+31)&31)));
      if(left==1)continue;
      routes(other,-1,used|(1<<other),left-1,askWhite);
      routes(other,1,used|(1<<other),left-1,askWhite);
   }
 }
 // Once chords are added, walk on actual incidences. Outside white
 // vertices subdivide matching edges and need no additional state:
 // reusing any such vertex would repeat at least one black vertex.
 void reach(int x,int d,int used,int white){
    if(open==0)return;
    if(pair[x]>=0 && d<15 && (used&(1<<pair[x]))==0)
        reach(pair[x],d+1,used|(1<<pair[x]),white);
    for(int i=0;i<3;i++){
      int w=i==0?x:i==1?((x+31)&31):edge[x];
      if(w<0||(white&(1<<w))!=0)continue;
      if(d==1||d==3||d==7||d==15)open&=~(1<<w);
      if(d==15)continue;
      int rest=near[w]&~used;
      while(rest!=0 && open!=0){
        int y=Integer.numberOfTrailingZeros(rest);
        rest&=rest-1;
        reach(y,d+1,used|(1<<y),white|(1<<w));
      }
    }
 }
 final int[] near=new int[32];
 void augment(int free,int count,int busy,boolean usedDouble){
    depth[count]++;
    if(count==k){ System.out.println("FOUND "+Arrays.toString(pair)+" "+Arrays.toString(edge)); System.exit(1); }
    if(Integer.bitCount(free)<k-count)return;
    int x=Integer.numberOfTrailingZeros(free);
    int next=free^(1<<x);
    open=choice[x] & (usedDouble?~busy:-1);
    if(count>0)reach(x,0,1<<x,0);
    for(int m=open;m!=0;m&=m-1){
      int w=Integer.numberOfTrailingZeros(m);
      near[w]|=1<<x;edge[x]=w;
      augment(next,count+1,busy|(1<<w),usedDouble||(busy&(1<<w))!=0);
      edge[x]=-1;near[w]^=1<<x;
    }
    augment(next,count,busy,usedDouble);
 }
 void leaf(){
    leaves++;int a=0;
    for(int x=0;x<32;x++)if(pair[x]<0){
       open=~((1<<x)|(1<<((x+31)&31)));
       routes(x,-1,1<<x,15,true);routes(x,1,1<<x,15,true);
       if(open!=0){choice[x]=open; a|=1<<x;}
    }
    int p=Integer.bitCount(a);
    hist[p]++;
    if(p<k)return;
    for(int x=0;x<32;x++)near[x]=1<<x|1<<((x+1)&31);
    augment(a,0,0,false);
 }
 int first,second;
 void run(int a,int size,int skip){
    visits++;
    if(size==t){leaf();return;}
    while(a<32&&pair[a]>=0)a++;
    if(a==32)throw new AssertionError();
    open=0;
    for(int y=a+2;y<32;y++)if(pair[y]<0&&(a!=0||y<31))open|=1<<y;
    if(open!=0){
      routes(a,-1,1<<a,15,false);routes(a,1,1<<a,15,false);
      for(int m=open;m!=0;m&=m-1){
         int b=Integer.numberOfTrailingZeros(m);
         if(a==0&&b!=first||a==1&&b!=second)continue;
         pair[a]=b;pair[b]=a;
         run(a+1,size+1,skip);
         pair[a]=-1;pair[b]=-1;
      }
    }
    if((skip+1)*16<=(a+1)*(16-t))run(a+1,size,skip+1);
 }
 public static void main(String[] args)throws Exception{
    int threads=Integer.parseInt(args[0]);
    var pool=java.util.concurrent.Executors.newFixedThreadPool(threads);
    var jobs=new ArrayList<java.util.concurrent.Future<r32check>>();
    for(int i=2;i<=30;i++)for(int j=3;j<=31;j++){
       final int x=i,y=j;
       jobs.add(pool.submit(()->{
         r32check t=new r32check(10,6);
         t.first=x;t.second=y;t.run(0,0,0);
         return t;
       }));
    }
    pool.shutdown();
    long n=0,l=0;
    long[] h=new long[13],d=new long[7];
    for(var f:jobs){
      r32check a=f.get();
      n+=a.visits;l+=a.leaves;
      for(int i=0;i<h.length;i++)h[i]+=a.hist[i];
      for(int i=0;i<d.length;i++)d[i]+=a.depth[i];
      if(a.second==31)System.out.println("done "+a.first+" cumulative="+l);
    }
    System.out.println("nodes="+n+" leaves="+l);
    System.out.println("hist="+Arrays.toString(h));
    System.out.println("depth="+Arrays.toString(d));
    System.out.println("verified");
 }
}
