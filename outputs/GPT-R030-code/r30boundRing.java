import java.util.*;
class r30boundRing {
    static int[] pair=new int[64];
    static long[] visits=new long[65], cnt=new long[33];
    static int target=20;
    static long nodes=0,limit=20000000, mask, tied;
    static long clock;
    static long[][] fw=new long[32][65],bw=new long[32][65];
    static void walk(int src,int d,long used) {
       long rest=~used;
       long visit=Long.rotateRight(rest,src);
       int f=Math.min(31-d,Long.numberOfTrailingZeros(~(visit>>>1)));
       int b=Math.min(31-d,Long.numberOfLeadingZeros(~visit));
       mask&=~Long.rotateLeft(fw[d][f] | bw[d][b],src);
       if(d>=29 || mask==0)return;
       long active=Long.rotateRight(tied&rest,src);
       long next=active & ((2L<<f)-2);
       while(next!=0){
           int k=Long.numberOfTrailingZeros(next);
           int w=pair[(src+k)&63];
           long traversed=Long.rotateLeft((2L<<k)-2,src);
           if((rest&~traversed&1L<<w)!=0 && d+k<=29)walk(w,d+k+1,used|traversed|1L<<w);
           next&=next-1;
       }
       next=active & ~(-1L>>>b);
       while(next!=0){
           int k=Long.numberOfLeadingZeros(next)+1;
           int w=pair[(src-k)&63];
           long traversed=Long.rotateLeft(~(-1L>>>k),src);
           if((rest&~traversed&1L<<w)!=0 && d+k<=29)walk(w,d+k+1,used|traversed|1L<<w);
           next^=Long.highestOneBit(next);
       }
    }
    static void stats() {
        System.out.println("nodes="+nodes+" ms="+(System.nanoTime()-clock)/1000000);
        System.out.println(Arrays.toString(visits));System.out.println(Arrays.toString(cnt));
    }
    static void gen(int x,int y,int passed){
        while(x<64&&(tied&1L<<x)!=0) {x++;passed++;}
        nodes++;
        visits[x]++;cnt[y]++;
        if(y>=target||nodes>=limit||x>=64){
            stats();
            System.out.println("index="+x+" size="+y+" "+Arrays.toString(pair));
            System.exit(1);
        }
        mask=(((x&1)==0?0xaaaaaaaaaaaaaaaaL:0x5555555555555555L) & ~tied & (-1L<<x)) & ~(1L<<((x-1)&63)) & ~(1L<<((x+1)&63));
        walk(x,0,1L<<x);
        long legal=mask;
        while(legal!=0){
            int w=Long.numberOfTrailingZeros(legal);
            pair[x]=w;pair[w]=x;
            tied|=1L<<w|1L<<x;
            gen(x+1,y+1,passed+1);
            tied^=1L<<w|1L<<x;
            pair[x]=-1;pair[w]=-1;
            legal&=legal-1;
        }
        if(passed*32>=(x+1)*target)gen(x+1,y,passed);
    }
    public static void main(String[] args) {
        if(args.length>0)limit=Long.parseLong(args[0]);
        if(args.length>1)target=Integer.parseInt(args[1]);
        for(int d=0;d<=31;d++)for(int t=1;t<=31-d;t++) {
           fw[d][t]=fw[d][t-1];bw[d][t]=bw[d][t-1];
           if(d+t==3||d+t==7||d+t==15||d+t==31) {
               fw[d][t]|=1L<<t; bw[d][t]|=1L<<(-t);
           }
        }
        Arrays.fill(pair,-1);clock=System.nanoTime();
        gen(0,0,0);
        stats();
        System.out.println("none");
    }
}

