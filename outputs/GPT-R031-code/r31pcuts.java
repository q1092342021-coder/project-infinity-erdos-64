import java.util.*;
class r31pcuts {
    static int[] pair=new int[64];
    static long[] cnt=new long[14];
    static final int target=13;
    static long nodes=0,limit=20000000, mask, tied;
    static long clock;
    static long[][] fw=new long[32][65],bw=new long[32][65];
    // Find unattached ring endpoints forbidden by a 3,7,15,31-edge simple path.
    static void walk(int src,int d,long used) {
       long rest=~used;
       long visit=Long.rotateRight(rest,src);
       int f=Math.min(31-d,Long.numberOfTrailingZeros(~(visit>>>1)));
       int b=Math.min(31-d,Long.numberOfLeadingZeros(~visit));
       mask&=~Long.rotateLeft(fw[d][f] | bw[d][b],src);
       if(d>=29 || mask==0)return;
       long active=Long.rotateRight(tied&rest,src);
       long next=active & ((2L<<f)-2);
       while(next!=0&&mask!=0){
           int k=Long.numberOfTrailingZeros(next);
           int w=pair[(src+k)&63];
           long traversed=Long.rotateLeft((2L<<k)-2,src);
           if((rest&~traversed&1L<<w)!=0 && d+k<=29)walk(w,d+k+1,used|traversed|1L<<w);
           next&=next-1;
       }
       next=active & ~(-1L>>>b);
       while(next!=0&&mask!=0){
           int k=Long.numberOfLeadingZeros(next)+1;
           int w=pair[(src-k)&63];
           long traversed=Long.rotateLeft(~(-1L>>>k),src);
           if((rest&~traversed&1L<<w)!=0 && d+k<=29)walk(w,d+k+1,used|traversed|1L<<w);
           next^=Long.highestOneBit(next);
       }
    }
    static void stats() {
        System.out.println("nodes="+nodes+" ms="+(System.nanoTime()-clock)/1000000);
        System.out.println(Arrays.toString(cnt));
    }


    static long hits=0,legal=0; static long[] levels=new long[33];
    static long[][] block=new long[64][64];
    static long[] taboo=new long[64];
    static long[] hist=new long[8];
    static boolean[] known=new boolean[64];
    static int[] left=new int[18],right=new int[18],chosen=new int[18],weight=new int[18];
    static int n;
    static int group(int x){
      while(pair[2*x+1]>=0)x=pair[2*x+1]/2;
      return x;
    }
    // Independent path test in the base ring with the 13 selected chords.
    static void visit(int from,int x,int d,long used) {
        block[from][x]|=taboo[d];
        long next=(1L<<(x+1) | 1L<<(x-1) | (pair[x]<0?0:1L<<pair[x])) & ~used;
        while(next!=0){
          int y=Long.numberOfTrailingZeros(next);next&=next-1;
          visit(from,y,d+1,used|1L<<y);
        }
    }
    static long lengths(int from,int to) {
       if(!known[from]){
           Arrays.fill(block[from],0);
           visit(from,from,0,1L<<from);known[from]=true;
       }
       return block[from][to];
    }
    static long full;
    static long survive;
    static int[] extra=new int[64],cost=new int[64];static int num;
    // d includes the proposed connector. Only the final connector can close Q.
    static boolean conflict(int x,int goal,int d,long used) {
       if(x==goal){
         if(d==64)return --num<0;
         return (d&(d-1))==0;
       }
       if(d>=64)return false;
       long next=(1L<<(x+1) | 1L<<(x-1) | (pair[x]<0?0:1L<<pair[x])) & ~used;
       while(next!=0){
         int y=Long.numberOfTrailingZeros(next);next&=next-1;
         if(conflict(y,goal,d+1,used|1L<<y))return true;
       }
       int y=extra[x];
       return y>=0 && (used&1L<<y)==0 && conflict(y,goal,d+cost[x],used|1L<<y);
    }
    static boolean tests(int m,int last) {
       Arrays.fill(extra,-1);
       for(int i=0;i<=n;i++){
          int a=i==0?m:right[chosen[i-1]];
          int b=i==n?m:left[chosen[i]];
          int w=i==n?2*last-1:2*weight[i]-(i==0?0:1);
          num=i==n?1:0;
          if(i>0 && conflict(a,b,w,1L<<a))return false;
          if(i<n){extra[a]=b;extra[b]=a;cost[a]=cost[b]=w;}
          else if(num!=0)throw new AssertionError();
       }
       return true;
    }
    // Traverse Q from m, ordering the components and choosing connector weights.
    static void join(int h,int from,int pending,int sum,int m){
       hist[h]++;
       if(pending==0){
          int b=32-target-sum;
          if(b<1)return;
          if((lengths(right[from],m)&(1L<<(2*b-1)))==0){
             full++;if(tests(m,b)&&++survive==1)System.out.println("FOUND "+Arrays.toString(pair)+" m="+m+" order="+Arrays.toString(chosen)+" weight="+Arrays.toString(weight)+" last="+b);
          }
          return;
       }
       for(int set=pending;set!=0;set&=set-1){
          int v=Integer.numberOfTrailingZeros(set);
          int max=32-target-sum-1-(Integer.bitCount(pending)-1);
          long blocked=h==0?lengths(left[v],m):lengths(right[from],left[v]);
          for(int a=1;a<=max;a++)if((blocked&(1L<<(2*a-(h==0?0:1))))==0){
             chosen[h]=v;weight[h]=a;
             join(h+1,v,pending^1<<v,sum+a,m);
          }
       }
    }
    // Insert isolated D positions. Any remaining white can serve as m.
    static void complete(int taken,int min){
        int r=Integer.bitCount(taken & Integer.rotateLeft(taken,1));
        if(Integer.bitCount(taken)<16){
           for(int i=min;i<32;i++)if((taken&1<<i)==0)complete(taken|1<<i,i+1);
           return;
        }
        legal++;levels[r]++;
        n=0;
        for(int t=taken;t!=0;t&=t-1){
           int j=Integer.numberOfTrailingZeros(t);
           if(pair[2*j]<0){
             left[n]=2*j;right[n++]=2*group(j)+1;
           }
        }
        if(n!=16-target)throw new AssertionError();
        for(int s=~taken;s!=0;s&=s-1){
           int m=2*Integer.numberOfTrailingZeros(s);
           join(0,0,(1<<n)-1,0,m);
        }
    }
    static void leaf(int taken){
        hits++;Arrays.fill(known,false);
        complete(taken,0);
    }
    static long[][] one=new long[64][64];
    static void init(){
       for(int j=1;j<64;j+=2){
           pair[0]=j;pair[j]=0;tied=1L|1L<<j;
           for(int x=1;x<64;x+=2)if(x!=j){
               mask=~tied;
               walk(x,0,1L<<x);
               one[j][x]=mask;
           }
           pair[0]=pair[j]=-1;tied=0;
       }
    }
    // Nonempty directed paths are generated in order of nonincreasing length.
    static void start(int x,int moves,int count,int groups,int taken,int premax){
        nodes++;cnt[moves]++;
        if(nodes>limit){stats();System.exit(1);}
        if(moves==target){leaf(taken);return;}
        int v=2*x+1;
        int room=target-moves;
        if(count<premax){
          mask=0x5555555555555555L & ~(tied | (tied>>>1) | (1L<<2*x) | (1L<<((v+1)&63)));
          for(long z=tied&0x5555555555555555L;z!=0&&mask!=0;z&=z-1){
             int i=Long.numberOfTrailingZeros(z);
             mask&=Long.rotateLeft(one[(pair[i]-i)&63][(v-i)&63],i);
          }
          if(mask!=0)walk(v,0,1L<<v);
          long options=mask;
          while(options!=0){
            int w=Long.numberOfTrailingZeros(options);
            pair[v]=w;pair[w]=v;
            tied|=1L<<w|1L<<v;
            start(w/2,moves+1,count+1,groups,taken|1<<(w/2),premax);
            tied^=1L<<w|1L<<v;
            pair[v]=-1;pair[w]=-1;
            options&=options-1;
          }
        }
        if(count>0&&(16-target-groups)*count>=room){
          for(int free=~taken;free!=0;free&=free-1){
            int other=Integer.numberOfTrailingZeros(free);
            start(other,moves,0,groups+1,taken|1<<other,count);
          }
        }
    }
    public static void main(String[] args) {
        if(args.length>0)limit=Long.parseLong(args[0]);
        
        for(int d=0;d<=31;d++)for(int t=1;t<=31-d;t++) {
           fw[d][t]=fw[d][t-1];bw[d][t]=bw[d][t-1];
           if(d+t==3||d+t==7||d+t==15||d+t==31) {
               fw[d][t]|=1L<<t; bw[d][t]|=1L<<(-t);
           }
        }
        Arrays.fill(pair,-1);init();clock=System.nanoTime();
        for(int d=1;d<64;d++)for(int v=2;v<=64;v*=2)if(v>d)taboo[d]|=1L<<(v-d);
        start(0,0,0,1,1,16);
        System.out.println("survive="+survive+" full="+full+" hist="+Arrays.toString(hist));
        System.out.println("hits="+hits+" legal="+legal+" levels="+Arrays.toString(levels));
        stats();
        if(survive!=0)throw new AssertionError("unexcluded completion");
        System.out.println("none");
    }
}
