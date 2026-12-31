import java.util.*;
class r32pcArms {
    static int[] pair=new int[64];
    static long[] cnt=new long[14];
    static final int target=12;
    static long nodes=0,limit=200000000, mask, tied;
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
        System.out.println("promising="+promising+" extra="+Arrays.toString(pLevels)+" hits="+hits+" Dsets="+legal+" survival="+survive);System.out.println("nodes="+nodes+" ms="+(System.nanoTime()-clock)/1000000);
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
    // Independent path test in the base ring with the 12 selected chords.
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
    static int[] from=new int[4],to=new int[4],costPath=new int[4];
    static long[] permitted=new long[4];
    static boolean tests(){
       Arrays.fill(extra,-1);
       for(int i=0;i<4;i++){
          int a=from[i],b=to[i],w=costPath[i];
          num=i==3?1:0;
          if(i>0 && conflict(a,b,w,1L<<a))return false;
          if(i<3){extra[a]=b;extra[b]=a;cost[a]=cost[b]=w;}
          else if(num!=0)throw new AssertionError();
       }
       return true;
    }
    static void fit(int i,int room){
       hist[i]++;
       if(i==3){
          if(room>=2 && (permitted[3]&(1L<<room))!=0){
             costPath[3]=room;
             full++;
             if(tests()){
                survive++;
                if(survive<=5)System.out.println("FOUND "+Arrays.toString(pair)+" from="+Arrays.toString(from)+" to="+Arrays.toString(to)+" weight="+Arrays.toString(costPath));
             }
          }
          return;
       }
       for(long t=permitted[i]&((2L<<(room-2*(3-i)))-1);t!=0;t&=t-1){
          int w=Long.numberOfTrailingZeros(t);
          costPath[i]=w;
          fit(i+1,room-w);
       }
    }
    static void arrange(int i,int pending,int taken,int q){
       if(i<4){
          for(int t=pending;t!=0;t&=t-1){
             chosen[i]=Integer.numberOfTrailingZeros(t);
             arrange(i+1,pending^1<<chosen[i],taken,q);
          }
          return;
       }
       // Fix component zero first, white to black. The other components
       // can each be reversed. At most two signs can change around the circle.
       for(int signs=0;signs<16;signs+=2){
          if(signs==10)continue;
          boolean ok=true;
          for(int k=0;k<4;k++){
             int j=(k+1)%4;
             int a=from[k]=(signs&1<<k)==0?right[chosen[k]]:left[chosen[k]];
             int b=to[k]=(signs&1<<j)==0?left[chosen[j]]:right[chosen[j]];
             long par=((a^b)&1)==0?0x55555555L:0xaaaaaaaaL;
             long opts=par&~3L&~lengths(a,b);
             if((a&b&1)!=0)opts&=q==4?~(4L|16L):~4L;
             if((a&1)==0&&(b&1)==0&&q==4&&(taken&(1<<((b/2+31)&31)))==0){ 
                // Reversing the traversal interchanges the two possible m endpoints.
                if((taken&(1<<((a/2+31)&31)))==0)opts=0;
             }
             if((permitted[k]=opts)==0){ok=false;break;}
          }
          if(ok)fit(0,36);
       }
    }
    static void complete(int taken,int min){
        int r=Integer.bitCount(taken & Integer.rotateLeft(taken,1));
        if(Integer.bitCount(taken)<16){
           for(int i=min;i<32;i++)if((taken&1<<i)==0)complete(taken|1<<i,i+1);
           return;
        }
        if(r>4)return;
        legal++;levels[r]++;
        if(r<3||!extraChords(~taken,~taken,r==3?3:2))return;
        promising++;pLevels[r]++;
        n=0;
        for(int t=taken;t!=0;t&=t-1){
           int j=Integer.numberOfTrailingZeros(t);
           if(pair[2*j]<0){
             left[n]=2*j;right[n++]=2*group(j)+1;
           }
        }
        if(n!=16-target)throw new AssertionError();
        chosen[0]=0;
        arrange(1,14,taken,r);
    }
    static long promising;
    static long[] pLevels=new long[5];
    // Need at least two or three additional matching chords outside A.
    static boolean extraChords(int black,int white,int need){
        long available=0;
        for(int free=white;free!=0;free&=free-1)available|=1L<<(2*Integer.numberOfTrailingZeros(free));
        for(int free=black;Integer.bitCount(free)>=need;free&=free-1){
            int v=2*Integer.numberOfTrailingZeros(free)+1;
            mask=available&~(1L<<(v+1)|1L<<(v-1));
            screen(v);
            if(need==1&&mask!=0)return true;
            for(long options=mask;options!=0;options&=options-1){
                int w=Long.numberOfTrailingZeros(options);
                pair[v]=w;pair[w]=v;
                tied|=1L<<w|1L<<v;
                boolean enough=extraChords(free&(free-1),white^(1<<(w/2)),need-1);
                tied^=1L<<w|1L<<v;
                pair[v]=pair[w]=-1;
                if(enough)return true;
            }
        }
        return false;
    }    static void leaf(int taken){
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
    static boolean oddGaps(int taken){
       if(Integer.bitCount(taken&0x55555555)<=4||Integer.bitCount(taken&0xaaaaaaaa)<=4)return true;
       int last=0,h=0;
       for(int set=taken&~1;set!=0;set&=set-1){
          int p=Integer.numberOfTrailingZeros(set);
          h+=(p-last)&1;last=p;
       }
       return h<=8;
    }
    static long[] two=new long[1<<20];
    static int index(int j,int i,int k,int x){
       return ((j>>1)<<15)|((i>>1)<<10)|((k>>1)<<5)|(x>>1);
    }
    static void initPairs(){
       for(int j=1;j<64;j+=2)for(int i=2;i<64;i+=2) for(int k=1;k<64;k+=2) if(j!=k && (one[j][k]&(1L<<i))!=0){
           pair[0]=j;pair[j]=0;pair[i]=k;pair[k]=i;tied=1L|1L<<j|1L<<i|1L<<k;
           for(int x=1;x<64;x+=2)if(x!=j&&x!=k){
              mask=~tied&~(1L<<(x-1)|1L<<(x+1))&0x5555555555555555L;
              walk(x,0,1L<<x);
              two[index(j,i,k,x)]=mask;
           }
           pair[0]=pair[j]=pair[i]=pair[k]=-1;tied=0;
       }
    }
    static void screen(int v){
       for(long z=tied&0x5555555555555555L;z!=0&&mask!=0;z&=z-1){
         int i=Long.numberOfTrailingZeros(z);
         mask&=Long.rotateLeft(one[(pair[i]-i)&63][(v-i)&63],i);
       }
       for(long z=tied&0x5555555555555555L;z!=0&&mask!=0;z&=z-1){
         int i=Long.numberOfTrailingZeros(z),j=(pair[i]-i)&63,x=(v-i)&63;
         for(long zz=z&(z-1);zz!=0&&mask!=0;zz&=zz-1){
           int k=Long.numberOfTrailingZeros(zz);
           mask&=Long.rotateLeft(two[index(j,k-i,(pair[k]-i)&63,x)],i);
         }
       }
       if(mask!=0)walk(v,0,1L<<v);
    }
    // Nonempty directed paths are generated in order of nonincreasing length.
    static int[] roots=new int[5]; static void start(int x,int moves,int count,int groups,int taken,int premax){
        nodes++;cnt[moves]++;
        if(nodes%10000000==0)stats();if(nodes>limit){stats();System.exit(1);}
        if(count==0)roots[groups]=x;
        if(count==premax && roots[groups]<=roots[groups-1])return;
        int adjacency=Integer.bitCount(taken&Integer.rotateLeft(taken,1));
        if(adjacency>4||!oddGaps(taken))return;
        if(moves==target){leaf(taken);return;}
        int v=2*x+1;
        int room=target-moves;
        if(count<premax){
          mask=0x5555555555555555L & ~(tied | (tied>>>1) | (1L<<2*x) | (1L<<((v+1)&63)));
          if(adjacency>=3){
             long set=((tied|(tied>>>1))&0x5555555555555555L)|(1L<<(v-1));
             long forward=Long.rotateLeft(set,2),backward=Long.rotateRight(set,2);
             mask&=~(adjacency==4?forward|backward:forward&backward);
          }
          screen(v);
          if(moves==0&&branch>=0)mask&=1L<<(2*branch);          long options=mask;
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
            if(count*(15-target-groups)<room&&room==(16-target-groups)*count&&other<roots[groups])continue; start(other,moves,0,groups+1,taken|1<<other,count);
          }
        }
    }
    static int branch=-1; public static void main(String[] args) {
        if(args.length>0)limit=Long.parseLong(args[0]);if(args.length>1)branch=Integer.parseInt(args[1]);
        
        for(int d=0;d<=31;d++)for(int t=1;t<=31-d;t++) {
           fw[d][t]=fw[d][t-1];bw[d][t]=bw[d][t-1];
           if(d+t==3||d+t==7||d+t==15||d+t==31) {
               fw[d][t]|=1L<<t; bw[d][t]|=1L<<(-t);
           }
        }
        Arrays.fill(pair,-1);init();initPairs();clock=System.nanoTime();
        for(int d=1;d<64;d++)for(int v=2;v<=64;v*=2)if(v>d)taboo[d]|=1L<<(v-d);
        start(0,0,0,1,1,16);
        System.out.println("survive="+survive+" full="+full+" hist="+Arrays.toString(hist));
        System.out.println("hits="+hits+" legal="+legal+" levels="+Arrays.toString(levels));
        stats();
        if(survive!=0)throw new AssertionError("unexcluded completion");
        System.out.println("none");
    }
}



