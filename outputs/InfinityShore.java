import java.util.Arrays;

/** Independent check by simple alternating paths on a point / block incidence graph.
 * Run: java InfinityShore.java 33 16
 * Sixth and fourteenth distances are counted here in units of two edges.
 */
public class InfinityShore {
    final int limit, half;
    final long[] blocks;
    final int[][] row;
    final int[] degree, minNext;
    final boolean[] used;
    final long[][] forbidden;
    long nodes, epochs;
    InfinityShore(int n, int power) {
        if (n<3 || n>60 || (power!=8 && power!=16)) throw new IllegalArgumentException();
        limit=n; half=power/2-1;
        blocks=new long[3*n];
        row=new int[n][3*n]; degree=new int[n];
        minNext=new int[3*n]; used=new boolean[3*n];
        forbidden=new long[3*n][3*n];
    }
    static long bit(int i){return 1L<<i;}
    static int idx(long v){return Long.numberOfTrailingZeros(v);}
    void link(int a,int j) {
        blocks[j]|=bit(a); row[a][degree[a]++]=j;
    }
    void pop(int a,int j) {
        if(row[a][--degree[a]]!=j)throw new AssertionError();
        blocks[j]^=bit(a);
    }
    // Each recursion takes a previously unused block, then a fresh point.
    // At a point after h such steps, an unused incident block is at 2h+1.
    long walk(int u,long seen,int h,long[] bad,long mark) {
        long ends=0;
        boolean stop=h==half;
        boolean odd=h==0||h==1||h==3||h==7;
        for(int i=0;i<degree[u];i++){
            int j=row[u][i];
            if(used[j])continue;
            if(odd && bad!=null)bad[j]=mark;
            if(stop)continue;
            long v=blocks[j]&~seen;
            if(h==0||h==2||h==6)ends|=v;
            if(v==0 || (h+1==half && bad==null))continue;
            used[j]=true;
            while(v!=0) {
                long w=v&-v; v-=w;
                ends|=walk(idx(w),seen|w,h+1,bad,mark);
            }
            used[j]=false;
        }
        return ends;
    }
    int leafN, leafB;
    boolean solve(int u,int n,int m,int old,int from) {
        nodes++;
        if(u==n){leafN=n; leafB=m; return true;}
        int deg=degree[u];
        if(deg>=3)return solve(u+1,n,m,0,0);
        long[] bad=forbidden[u*3+deg];
        long stamp=++epochs;
        long no=walk(u,bit(u),0,bad,stamp)|bit(u);
        for(int j=old;j<m;j++) {
            if(minNext[j]>u || bad[j]==stamp)continue;
            link(u,j);
            if(solve(u,n,m,j+1,from))return true;
            pop(u,j);
        }
        long cand=((bit(Math.min(limit-1,n+1))-1)&~no)&(-1L<<from);
        while(cand!=0){
            int a=idx(cand); cand&=cand-1;
            if(twin(a,u,n))continue;
            int nn=Math.max(n,a+1);
            long second=(bit(Math.min(limit,nn+1))-1)&~no&(-1L<<(a+1));
            if((second&(bit(n)-1))!=0)second&=~walk(a,bit(a),0,null,0);
            while(second!=0){
                int c=idx(second); second&=second-1;
                if(twin(c,u,n))continue;
                minNext[m]=c+1;
                link(u,m);link(a,m);link(c,m);
                if(solve(u,Math.max(nn,c+1),m+1,m+1,a+1))return true;
                pop(c,m);pop(a,m);pop(u,m);
            }
        }
        return false;
    }
    // With increasing fresh labels only the second of two degree-one twins can be skipped.
    boolean twin(int a,int u,int n){
        return a>u+1 && a<n && degree[a]==1 && degree[a-1]==1 && row[a][0]==row[a-1][0];
    }
    public static void main(String[] args){
        var s=new InfinityShore(Integer.parseInt(args[0]),Integer.parseInt(args[1]));
        boolean found=s.solve(0,1,0,0,0);
        System.out.printf("{\"M\":%d,\"lim\":%d,\"calls\":%d,\"none\":%b,\"points\":%d,\"blockMasks\":%s}%n",
            s.limit,2*(s.half+1),s.nodes,!found,s.leafN,Arrays.toString(Arrays.copyOf(s.blocks,s.leafB)));
    }
}
