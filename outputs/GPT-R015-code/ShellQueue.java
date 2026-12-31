// Two-sided queue search. Every old edge is an individual decision.
import java.util.*;
public final class ShellQueue {
    final int cap,minG,last;
    final int[] d,first,part,order,lane;
    final long[] adj;
    final int[] card={0,0};
    final int[][] ids;
    final long[] hist;
    long calls,checks,leaves;
    final boolean easy;
    static int branch;
    ShellQueue(int n,int g,int max,boolean relax){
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
            // All blocks meeting at least two shell points were fixed.
            if(part[u]==1 && v>=5 && v<=12 && (adj[u]&510L)!=0)continue;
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
    final HashSet<String> seen=new HashSet<>();
    int raw,classes; 
    int[] perm=new int[8];
    void orbit(int k, int taken, int n){
        if(k==4){
            int[] sets=new int[n-13];
            for(int t=13;t<n;t++)for(int i=0;i<8;i++)if((adj[t]&bit(i+1))!=0)sets[t-13]|=1<<perm[i];
            Arrays.sort(sets);seen.add(Arrays.toString(sets));return;
        }
        for(int i=0;i<4;i++)if((taken&1<<i)==0)for(int f=0;f<=1;f++){
            perm[2*k]=2*i+f;perm[2*k+1]=2*i+1-f;
            orbit(k+1,taken|1<<i,n);
        }
    }
    boolean seed(int p,int n,int lo){
        if(p==13){
            raw++;
            int[] sets=new int[n-13];
            for(int t=13;t<n;t++)sets[t-13]=(int)(adj[t]>>1);
            Arrays.sort(sets);
            if(seen.contains(Arrays.toString(sets)))return false;
            orbit(0,0,n); classes++;
            for(int a=0;a<n;a++)first[a]=0;
            long before=calls;
            boolean yes=search(13,n,0);
            System.out.println(Arrays.toString(sets)+" count="+(calls-before));
            return yes;
        }
        if(d[p]==3)return seed(p+1,n,13);
        for(int b=lo;b<n;b++){
            if((adj[p]&bit(lane[b]))!=0)continue;
            if(b>lo && adj[b]==adj[b-1])continue;
            if(bad(p,bit(lane[p]),0,0,bit(lane[b]))!=0)continue;
            link(p,b);
            if(seed(p,n,b+1))return true;
            pop(p,b);
        }
        if(n<cap){
            label(n,1);link(p,n);
            if(seed(p,n+1,n+1))return true;
            pop(p,n);card[1]--;
        }
        return false;
    }
    void go(){
        if(cap<13)throw new IllegalArgumentException();
        label(0,0);
        for(int j=1;j<=4;j++){label(j,1);link(0,j);}
        for(int j=5;j<=12;j++){label(j,0);link(1+(j-5)/2,j);}
        boolean yes=seed(5,13,13);
        System.out.printf("raw=%d classes=%d images=%d cap=%d lim=%d calls=%d checks=%d found=%b%n",raw,classes,seen.size(),cap,last+1,calls,checks,yes);
    }
    public static void main(String[] args){
        branch=1;new ShellQueue(Integer.parseInt(args[0]),6,Integer.parseInt(args[1]),args.length>2).go();
    }
}
