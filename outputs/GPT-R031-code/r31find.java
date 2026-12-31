import java.util.*;
class r31find {
    int[] pair=new int[32];
    int target=12,required=4;
    long nodes=0, limit=100000000, leaves=0, clock;
    int mask, tied;
    int[][] fw=new int[16][16], bw=new int[16][16];
    int[][] wfw=new int[16][16], wbw=new int[16][16];
    // A simple path consists of runs on the 32-cycle and interleaving matching edges.
    // With white=true we mark ring edges through their subdivision points. With
    // white=false we mark black vertices forbidden as new matching partners.
    void walk(int src,int d,int used,boolean white) {
        int rest=~used;
        int free=Integer.rotateRight(rest,src);
        int f=Math.min(15-d,Integer.numberOfTrailingZeros(~(free>>>1)));
        int b=Math.min(15-d,Integer.numberOfLeadingZeros(~free));
        int hits=white?(wfw[d][f]|wbw[d][b]):(fw[d][f]|bw[d][b]);
        mask&=~Integer.rotateLeft(hits,src);
        if(d>=14 || mask==0)return;
        int active=Integer.rotateRight(tied&rest,src);
        int next=active & ((2<<f)-2);
        while(next!=0&&mask!=0){
            int k=Integer.numberOfTrailingZeros(next);
            int w=pair[(src+k)&31];
            int traversed=Integer.rotateLeft((2<<k)-2,src);
            if((rest&~traversed&1<<w)!=0&&d+k<15)walk(w,d+k+1,used|traversed|1<<w,white);
            next&=next-1;
        }
        next=active & ~(-1>>>b);
        while(next!=0&&mask!=0){
            int k=Integer.numberOfLeadingZeros(next)+1;
            int w=pair[(src-k)&31];
            int traversed=Integer.rotateLeft(~(-1>>>k),src);
            if((rest&~traversed&1<<w)!=0&&d+k<15)walk(w,d+k+1,used|traversed|1<<w,white);
            next^=Integer.highestOneBit(next);
        }
    }
    int[] whiteToBlack=new int[64], options=new int[32];
    long[] blackToWhite=new long[32];
    long[] calls=new long[33], counts=new long[33];
    void check(int x,int d,int used,long blocks){
        long avail=blackToWhite[x]&~blocks;
        if(d==1||d==3||d==7||d==15)mask&=~(int)avail;
        if(d==15)return;
        while(avail!=0&&mask!=0){
            int w=Long.numberOfTrailingZeros(avail);
            int q=whiteToBlack[w]&~used;
            while(q!=0&&mask!=0){
                int y=Integer.numberOfTrailingZeros(q);
                check(y,d+1,used|1<<y,blocks|1L<<w);
                q&=q-1;
            }
            avail&=avail-1;
        }
    }
    boolean augment(int possible,int taken,int used,boolean twice){
        calls[taken]++;
        if(taken==required)return true;
        while(taken+Integer.bitCount(possible)>=required){
            int i=Integer.numberOfTrailingZeros(possible);
            possible&=possible-1;
            mask=options[i] & (twice?~used:-1);
            if(taken>0)check(i,0,1<<i,0);
            int allowed=mask;
            while(allowed!=0){
                int w=Integer.numberOfTrailingZeros(allowed);
                blackToWhite[i]|=1L<<w;whiteToBlack[w]|=1<<i;
                if(augment(possible,taken+1,used|1<<w,twice||(used&1<<w)!=0))return true;
                blackToWhite[i]^=1L<<w;whiteToBlack[w]^=1<<i;
                allowed&=allowed-1;
            }
        }
        return false;
    }
    boolean leaf(){
        leaves++;
        int possible=0;
        for(int a=~tied;a!=0;a&=a-1){
            int i=Integer.numberOfTrailingZeros(a);
            mask=~((1<<i)|(1<<(i-1)));
            walk(i,0,1<<i,true);
            if((options[i]=mask)!=0)possible|=1<<i;
        }
        counts[Integer.bitCount(possible)]++;
        if(Integer.bitCount(possible)<required)return false;
        int p=32;
        for(int i=0;i<32;i++){
            whiteToBlack[i]=1<<i|1<<((i+1)&31);
            blackToWhite[i]=1L<<i|1L<<((i-1)&31);
        }
        for(int i=0;i<32;i++)if(pair[i]>i){
            whiteToBlack[p]=1<<i|1<<pair[i];
            blackToWhite[i]|=1L<<p;blackToWhite[pair[i]]|=1L<<p;
            p++;
        }
        if(augment(possible,0,0,false)){
            System.out.println("seed="+seed+" black-to-white="+Arrays.toString(blackToWhite));
            return true;
        }
        return false;
    }
    void stats(){
        System.out.printf("target=%d required=%d nodes=%d ms=%d leaves=%d%n",target,required,nodes,(System.nanoTime()-clock)/1000000,leaves);
        System.out.println("counts="+Arrays.toString(counts));
        System.out.println("calls="+Arrays.toString(calls));
    }
    int seed;
    void gen(int x,int y,int passed){
        while(x<32&&(tied&1<<x)!=0){x++;passed++;}
        nodes++;
        if(nodes>=limit||y>=target||x>=32){
            if(nodes<limit&&y==target&&!leaf())return;
            stats();
            System.out.println("index="+x+" size="+y+" "+Arrays.toString(pair));
            System.exit(1);
        }
        mask=~tied & (-1<<x) & ~(1<<x) & ~(1<<((x-1)&31)) & ~(1<<((x+1)&31));
        walk(x,0,1<<x,false);
        int legal=x==0?(mask&(1<<seed)):mask;
        while(legal!=0){
            int w=Integer.numberOfTrailingZeros(legal);
            pair[x]=w;pair[w]=x;
            tied|=1<<w|1<<x;
            gen(x+1,y+1,passed+1);
            tied^=1<<w|1<<x;
            pair[x]=-1;pair[w]=-1;
            legal&=legal-1;
        }
        if(passed*16>=(x+1)*target)gen(x+1,y,passed);
    }

    void init(){
        for(int d=0;d<=15;d++){
            if(d==1||d==3||d==7||d==15)wfw[d][0]=wbw[d][0]=1|1<<31;
            for(int k=1;k<=15-d;k++){
                fw[d][k]=fw[d][k-1];bw[d][k]=bw[d][k-1];
                wfw[d][k]=wfw[d][k-1];wbw[d][k]=wbw[d][k-1];
                if(d+k==3||d+k==7||d+k==15){
                    fw[d][k]|=1<<k;
                    bw[d][k]|=1<<(-k);
                }
                if(d+k==1||d+k==3||d+k==7||d+k==15){
                    wfw[d][k]|=1<<k;
                    wbw[d][k]|=1<<(-k-1);
                }
            }
        }
        Arrays.fill(pair,-1);clock=System.nanoTime();
    }
    String solve(int x,int t,int k){
      seed=x;target=t;required=k;limit=Long.MAX_VALUE;
      init();gen(0,0,0);
      return "seed="+x+" nodes="+nodes+" leaves="+leaves+" ms="+(System.nanoTime()-clock)/1000000+
       " calls="+Arrays.toString(Arrays.copyOf(calls,k+1))+" hist="+Arrays.toString(Arrays.copyOf(counts,33-2*t));
    }
    public static void main(String[] args)throws Exception{
        int t=Integer.parseInt(args[0]),k=Integer.parseInt(args[1]),threads=Integer.parseInt(args[2]);
        var pool=java.util.concurrent.Executors.newFixedThreadPool(threads);
        var all=new ArrayList<java.util.concurrent.Future<String>>();
        for(int b=2;b<=30;b++){
            final int i=b;
            all.add(pool.submit(()->{
              String s=new r31find().solve(i,t,k);
              System.out.println(s);return s;
            }));
        }
        pool.shutdown();
        for(var f:all)f.get();
        System.out.println("finished search");
    }
}
