import java.util.*;

// java r24dualBalls.java
// Partial cubic-black bipartite balls without cycles of length 4, 8 or 16.
// The white frontier may have arbitrary degree. A block is one black vertex.
public class r24dualBalls {
    final int limit, radius, firstDefect;
    final long[] blocks;
    final int[][] row;
    final int[] degree, depth;
    final boolean[] used;
    final boolean twins;
    long nodes;

    r24dualBalls(int cap, int r, boolean prune) {
        limit=cap;
        radius=r;
        firstDefect=(r==6?2:7);
        blocks=new long[3*cap];
        row=new int[cap][3*cap];
        depth=new int[cap];degree=new int[cap];
        used=new boolean[3*cap];
        twins=prune;
    }
    static long bit(int i){return 1L<<i;}
    static int idx(long t){return Long.numberOfTrailingZeros(t);}
    void link(int a,int j) {
        blocks[j]|=bit(a);
        row[a][degree[a]++]=j;
    }
    void undo(int a,int j) {
        if(row[a][--degree[a]]!=j)throw new AssertionError();
        blocks[j]^=bit(a);
    }
    // Mark white endpoints forbidden to be in the same new block as u.
    long reach(int u,long seen,int h) {
        long ends=0;
        for(int i=0;i<degree[u];i++) {
            int j=row[u][i];
            if(used[j])continue;
            long v=blocks[j]&~seen;
            if(h==0||h==2||h==6)ends|=v;
            if(h==6||v==0)continue;
            used[j]=true;
            while(v!=0) {
                long w=v&-v; v-=w;
                ends|=reach(idx(w),seen|w,h+1);
            }
            used[j]=false;
        }
        return ends;
    }
    // Skip only the second of interchangeable degree-one siblings.
    boolean twin(int a,int u,int n){
        return twins && a>u+1 && a<n && degree[a]==1 && degree[a-1]==1 &&
            depth[a]==depth[a-1] && row[a][0]==row[a-1][0];
    }
    boolean build(int u,int n,int m,int from,int left) {
        nodes++;
        if(u==n||depth[u]>=radius)return true;
        int deg=degree[u];
        if(deg>=3)return build(u+1,n,m,0,left);
        if(deg==2 && depth[u]>=firstDefect && left>0 &&
           build(u+1,n,m,0,left-1))return true;
        long no=reach(u,bit(u),0)|bit(u);
        long cand=(bit(Math.min(limit-1,n+1))-1)&~no&(-1L<<from);
        while(cand!=0){
            int a=idx(cand);cand&=cand-1;
            if(twin(a,u,n))continue;
            int nn=Math.max(n,a+1);
            long second=(bit(Math.min(limit,nn+1))-1)&~no&(-1L<<(a+1));
            if((second&(bit(n)-1))!=0)second&=~reach(a,bit(a),0);
            while(second!=0){
                int c=idx(second);second&=second-1;
                if(twin(c,u,n))continue;
                if(a>=n)depth[a]=depth[u]+2;
                if(c>=n)depth[c]=depth[u]+2;
                link(u,m);link(a,m);link(c,m);
                if(build(u,Math.max(nn,c+1),m+1,a+1,left))return true;
                undo(c,m);undo(a,m);undo(u,m);
            }
        }
        return false;
    }
    boolean run() {
        if(radius==6){
            link(0,0);link(1,0);link(2,0);
            link(0,1);link(3,1);link(4,1);
            for(int i=1;i<=4;i++)depth[i]=2;
            return build(1,5,2,0,2);
        }
        link(0,0);link(1,0);
        depth[0]=depth[1]=1;
        return build(0,2,1,0,radius==5?0:2);
    }
    public static void main(String[] args) {
        boolean prune=!Arrays.asList(args).contains("--all");
        for(var record:new int[][]{{21,5,0},{22,5,1},{16,6,0},{32,9,0}}) {
            var search=new r24dualBalls(record[0],record[1],prune);
            boolean found=search.run();
            System.out.printf("radius=%d bound=%d calls=%d found=%b%n",record[1],record[0],search.nodes,found);
            if(found!=(record[2]==1))throw new AssertionError();
        }
    }
}
