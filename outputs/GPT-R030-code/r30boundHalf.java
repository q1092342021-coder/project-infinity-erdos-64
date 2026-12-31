import java.util.*;
class r30boundHalf {
    static int[] pair=new int[64];
    static long[] visits=new long[33], cnt=new long[33];
    static int target=13, max=32;
    static long nodes=0,limit=5000000, mask;
    static long clock, completed;
    static int[] histogram=new int[33];
    static void bridges(int x, int prev,int d,long used){
        if((used&1L<<x)!=0||mask==0)return;
        int a=(x+1)&31,b=(x-1)&31,c=pair[x];
        if(d==1||d==3||d==7||d==15) {
            if(a!=prev)mask&=~(1L<<x);
            if(b!=prev)mask&=~(1L<<b);
            if(d==15)return;
        }
        used|=1L<<x;
        if(a!=prev)bridges(a,x,d+1,used);
        if(b!=prev)bridges(b,x,d+1,used);
        if(c>=0&&c!=prev)bridges(c,x,d+1,used);
    }
    static boolean feasible(){
        completed++;
        int count=0;
        for(int i=0;i<32;i++)if(pair[i]<0){
            mask=0xffffffffL&~((1L<<i)|(1L<<((i-1)&31)));
            bridges(i,-1,0,0);
            if(mask!=0)count++;
        }
        histogram[count]++;
        return count>=16-target;
    }
    static void dfs(int x, int prev, int d, long used){
        if ((used & 1L<<x)!=0 || mask==0) return;
        if(d==3 || d==7 || d==15 ) {
            mask &= ~(1L<<x);
            if(d==15) return;
        }
        used|=1L<<x;
        int a=(x+1)&31,b=(x-1)&31,c=pair[x];
        if(a!=prev)dfs(a,x,d+1,used);
        if(b!=prev)dfs(b,x,d+1,used);
        if(c>=0&&c!=prev)dfs(c,x,d+1,used);
    }
    static void stats() {
        System.out.println("nodes="+nodes+" ms="+(System.nanoTime()-clock)/1000000);
        System.out.println(Arrays.toString(visits));System.out.println(Arrays.toString(cnt));
        System.out.println("completed="+completed+" histogram="+Arrays.toString(histogram));
    }
    static void gen(int idx,int y,long avail,int p){
        while(idx<32&&pair[idx]>=0){idx++;p++;}nodes++;
        visits[idx]++;cnt[y]++;
        if(y==target&&!feasible())return;
        if(y>=target||nodes>=limit||idx>=max){
            stats();
            System.out.println("index="+idx+" size="+y+" "+Arrays.toString(pair));
            System.exit(1);
        }
        int x=idx;
        mask=(-1L<<x+1)&avail & ~(1L<<((x-1)&31)) & ~(1L<<((x+1)&31));
        dfs(x,-1,0,0);
        long legal=mask;
        while(legal!=0){
            int w=Long.numberOfTrailingZeros(legal);
            pair[x]=w;pair[w]=x;
            gen(idx+1,y+1,avail^(1L<<w),p+1);
            pair[x]=-1;pair[w]=-1;
            legal&=legal-1;
        }
        if(p*16>=(idx+1)*target)gen(idx+1,y,avail,p);
    }
    public static void main(String[] args) {
        if(args.length>0)limit=Long.parseLong(args[0]);
        if(args.length>1)target=Integer.parseInt(args[1]);
        Arrays.fill(pair,-1);clock=System.nanoTime();
        gen(0,0,0xffffffffL,0);
        stats();
        System.out.println("none");
    }
}


