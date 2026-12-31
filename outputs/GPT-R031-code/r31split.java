import java.util.*;
class r31split {
    int[] pair=new int[64];
    long[] visits=new long[65], cnt=new long[33];
    int target=16, shard, count;
    long serial, prefix;
    long nodes=0,limit=180000000, mask, tied;
    long clock;
    long[][] fw=new long[32][65],bw=new long[32][65];
    void walk(int src,int d,long used) {
       long rest=~used;
       long visit=Long.rotateRight(rest,src);
       int f=Math.min(31-d,Long.numberOfTrailingZeros(~(visit>>>1)));
       int b=Math.min(31-d,Long.numberOfLeadingZeros(~visit));
       mask&=~Long.rotateLeft(fw[d][f] | bw[d][b],src);
       if(d>=29 || mask==0)return;
       long active=Long.rotateRight(tied&rest,src);
       long next=active & ((2L<<f)-2);
       while(next!=0 && mask!=0){
           int k=Long.numberOfTrailingZeros(next);
           int w=pair[(src+k)&63];
           long traversed=Long.rotateLeft((2L<<k)-2,src);
           if((rest&~traversed&1L<<w)!=0 && d+k<=29)walk(w,d+k+1,used|traversed|1L<<w);
           next&=next-1;
       }
       next=active & ~(-1L>>>b);
       while(next!=0 && mask!=0){
           int k=Long.numberOfLeadingZeros(next)+1;
           int w=pair[(src-k)&63];
           long traversed=Long.rotateLeft(~(-1L>>>k),src);
           if((rest&~traversed&1L<<w)!=0 && d+k<=29)walk(w,d+k+1,used|traversed|1L<<w);
           next^=Long.highestOneBit(next);
       }
    }
    long[][] prelim=new long[64][64];
    void init(){
        for(int i=0;i<64;i+=2)for(int j=1;j<64;j+=2){
            pair[i]=j;pair[j]=i;tied=(1L<<i)|(1L<<j);
            for(int x=0;x<64;x++)if(x!=i&&x!=j){
                mask=~tied;
                walk(x,0,1L<<x);
                prelim[(j-i)&63][(x-i)&63]=Long.rotateRight(mask,i);
            }
            pair[i]=pair[j]=-1;tied=0;
        }
    }
    void stats() {
        System.out.println("nodes="+nodes+" ms="+(System.nanoTime()-clock)/1000000);
        System.out.println(Arrays.toString(visits));System.out.println(Arrays.toString(cnt));
    }
    boolean canFinish(int x,int h,int peak){
        long open=1L<<h, allowed=(2L<<peak)-1;
        for(int i=x;i<64;i++){
            open=((open<<1)|((tied&1L<<i)==0?(open>>>1):0))&allowed;
            if(open==0)return false;
        }
        return (open&1)!=0;
    }
    void gen(int x,int y,int passed,int peak,int first){
        // A return to height 0 must be noted before stepping across any
        // preselected chord ends. All those subsequent steps increase height.
        if(first==0&&x>0&&2*passed==x){
            if(peak<2)return;
            first=x;
        }
        while(x<64&&(tied&1L<<x)!=0) {x++;passed++;}
        nodes++;
        if(y<3)prefix++;
        if(nodes>=limit){stats();System.exit(1);}
        int h=2*passed-x;
        if(first==0&&h>peak)peak=h;
        if(first>0&&(h>peak||!canFinish(x,h,peak)))return;
        visits[x]++;cnt[y]++;
        if(y>=target||nodes>=limit||x>=64){
            stats();
            System.out.println("index="+x+" size="+y+" "+Arrays.toString(pair));
            System.exit(1);
        }
        mask=(((x&1)==0?0xaaaaaaaaaaaaaaaaL:0x5555555555555555L) & ~tied & (-1L<<x)) & ~(1L<<((x-1)&63)) & ~(1L<<((x+1)&63));
        for(long z=tied&0x5555555555555555L;z!=0&&mask!=0;z&=z-1){
            int i=Long.numberOfTrailingZeros(z);
            mask&=Long.rotateLeft(prelim[(pair[i]-i)&63][(x-i)&63],i);
        }
        if(mask!=0)walk(x,0,1L<<x);
        long legal=mask;
        while(legal!=0){
            int w=Long.numberOfTrailingZeros(legal);
            pair[x]=w;pair[w]=x;
            tied|=1L<<w|1L<<x;
            if(y!=2 || serial++%count==shard) gen(x+1,y+1,passed+1,peak,first);
            tied^=1L<<w|1L<<x;
            pair[x]=-1;pair[w]=-1;
            legal&=legal-1;
        }
        if(passed*32>=(x+1)*target)gen(x+1,y,passed,peak,first);
    }
    void run(int id,int count){
        this.count=count; shard=id; limit=270000000;
        for(int d=0;d<=31;d++)for(int t=1;t<=31-d;t++) {
           fw[d][t]=fw[d][t-1];bw[d][t]=bw[d][t-1];
           if(d+t==3||d+t==7||d+t==15||d+t==31) {
               fw[d][t]|=1L<<t; bw[d][t]|=1L<<(-t);
           }
        }
        Arrays.fill(pair,-1);init();clock=System.nanoTime();
        if(target!=16)throw new AssertionError();gen(0,0,0,0,0);

    }
    public static void main(String[] args) throws Exception {
        int count=args.length>0?Integer.parseInt(args[0]):5;
        if(count<1 || count>64) throw new IllegalArgumentException();
        long start=System.nanoTime();
        r31split[] job=new r31split[count];
        var pool=java.util.concurrent.Executors.newFixedThreadPool(count);
        var futures=new ArrayList<java.util.concurrent.Future<?>>();
        for(int j=0;j<count;j++){
            int id=j;
            job[id]=new r31split();
            futures.add(pool.submit(()->job[id].run(id,count)));
        }
        pool.shutdown();
        for(var f:futures)f.get();
        long total=job[0].prefix;
        for(var t:job){
            if(t.prefix!=job[0].prefix||t.serial!=job[0].serial)throw new AssertionError();
            System.out.printf("shard=%d prefix=%d splits=%d subtree=%d%n",t.shard,t.prefix,t.serial,t.nodes-t.prefix);
            total+=t.nodes-t.prefix;
        }
        System.out.println("nodes="+total+" ms="+(System.nanoTime()-start)/1000000);
        System.out.println("none");
    }
}
