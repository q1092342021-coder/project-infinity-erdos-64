// Two-sided queue search. Every old edge is an individual decision.
import java.util.Arrays;
public final class QueueSplit {
    final int cap,minG,last;
    final int[] d,first,part,order,lane;
    final long[] adj;
    final int[] card={0,0};
    final int[][] ids;
    final long[] hist;
    long calls,checks,leaves;
    final boolean easy;
    static int branch;
    QueueSplit(int n,int g,int max,boolean relax){
        if(n<4 || n>84 || (g!=6 && g!=10) ||(max!=8 && max!=16))throw new IllegalArgumentException();
        cap=n;minG=g;last=max-1;easy=relax;
        d=new int[n];first=new int[n];part=new int[n];order=new int[n];lane=new int[n];
        ids=new int[2][64];adj=new long[n];hist=new long[n+1];
    }
    static long bit(int x){return 1L<<x;}
    void label(int i,int color){
        part[i]=color;
        int pos=card[color]++;
        lane[i]=pos; ids[color][pos]=i;
        first[i]=0;
    }
    void link(int x,int y){
        d[x]++;d[y]++;adj[x]|=bit(lane[y]);adj[y]|=bit(lane[x]);
    }
    void pop(int x,int y){
        d[x]--;d[y]--;adj[x]^=bit(lane[y]);adj[y]^=bit(lane[x]);
    }
    // At even depth from the root, block endpoints of a 1,3,7,15-step path.
    // For the girth-ten branch additionally forbid a 5-step path.
    long bad(int u, long same, long other, int step, long want){
        long nbr=adj[u]&~other;
        long hit=(step==0||step==2||step==6||step==14||(step==4&&minG==10))?nbr&want:0L;
        if(step==last-1 || hit==want)return hit;
        int[] odd=ids[1-part[u]],even=ids[part[u]];
        while(nbr!=0){
            long b=nbr&-nbr;nbr^=b;
            long next=adj[odd[Long.numberOfTrailingZeros(b)]]&~same;
            while(next!=0){
                long c=next&-next;next^=c;
                hit|=bad(even[Long.numberOfTrailingZeros(c)],same|c,other|b,step+2,want&~hit);
                if(hit==want)return hit;
            }
        }
        return hit;
    }
    boolean canRaise(int v){
        if(branch==0 && d[v]>=3)return false;
        if(d[v]!=3 || easy)return true;
        for(long a=adj[v];a!=0;a&=a-1)if(d[ids[1-part[v]][Long.numberOfTrailingZeros(a)]]>3)return false;
        return true;
    }
    boolean search(int u,int n,int lo){
        calls++;
        while(u<n&&d[u]>=3){first[u++]=lo;lo=0;}
        if(u==n){leaves++;printGraph(n);return true;}
        hist[n]++;
        int side=1-part[u];int[] dest=ids[side];long opt=0L;
        int k=card[side];
        for(int j=0;j<k;j++){
            int v=dest[j];
            if(v<lo || (adj[u]&bit(j))!=0)continue;
            if(!easy && v<u && u<first[v])continue;
            if(!canRaise(v))continue;
            if(!easy && v>u && j>0 && dest[j-1]>u && d[v]==1 && adj[v]==adj[dest[j-1]])continue;
            opt|=bit(j);
        }
        if(opt!=0){checks++;opt&=~bad(u,bit(lane[u]),0,0,opt);}
        if(n==cap && opt==0)return false;
        while(opt!=0){
            int v=dest[Long.numberOfTrailingZeros(opt)];opt&=opt-1;
            link(u,v);
            if(search(u,n,v+1))return true;
            pop(u,v);
        }
        if(n<cap && card[side]<63){
            label(n,side);link(u,n);
            if(search(u,n+1,n+1))return true;
            pop(u,n);card[side]--;
        }
        return false;
    }
    void printGraph(int n){
        System.out.print("[");
        for(int i=0;i<n;i++){
            System.out.print(i==0?"[":",[");
            int x=0;
            for(long a=adj[i];a!=0;a&=a-1){
                System.out.print((x++==0?"":",")+ids[1-part[i]][Long.numberOfTrailingZeros(a)]);
            }
            System.out.print("]");
        }
        System.out.println("]");
    }
    void go(){
        boolean yes=false;
        if(branch==1){label(0,0);for(int j=1;j<=4;j++){label(j,1);link(0,j);}yes=search(1,5,0);}else if(minG==6){
            if(cap>=6){
                for(int i=0;i<6;i++)label(i,i%2);
                for(int i=0;i<6;i++)link(i,(i+1)%6);
                yes=search(0,6,0);
            }
        }else{
            label(0,0);yes=search(0,1,0);
        }
        System.out.printf("{\"n\":%d,\"g\":%d,\"limit\":%d,\"relaxed\":%b,\"calls\":%d,\"checks\":%d,\"found\":%b}%n",cap,minG,last+1,easy,calls,checks,yes);
    }
    public static void main(String[] args){
        branch=Integer.parseInt(args[3]); new QueueSplit(Integer.parseInt(args[0]),Integer.parseInt(args[1]),Integer.parseInt(args[2]),args.length>4).go();
    }
}
