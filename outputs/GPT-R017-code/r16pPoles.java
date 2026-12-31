// java r16pPoles.java whiteBound h|b [symmetry=1] [last=16] [relaxed=0]
// Bipartite minimum degree three apart from at most two white degree-two
// poles. Their black neighbours must be cubic and pairwise distinct.
// h has a high white vertex. b assumes all white degrees are at most three,
// and starts at a black vertex of degree at least four.
public final class r16pPoles {
    static int M, sym, depth, maxB, maxW;
    static boolean h, relax;
    static final long[] W = new long[64], B = new long[64];
    static final int[] parent = new int[64], end = new int[64];
    static long calls, scans, closed, forbid, free;
    static long bit(int i) { return 1L << i; }
    static long low(int i) { return (1L << i) - 1; }
    static int idx(long s) { return Long.numberOfTrailingZeros(s); }
    static int pop(long s) { return Long.bitCount(s); }
    // White-to-white lengths 2,6,14; white-to-black lengths 1,3,7,15.
    static void walk(int p, long wp, long bp, int len) {
        long avail = W[p] & ~bp;
        if (len == 0 || len == 1 || len == 3) {
            forbid |= bit(p);
            free &= ~avail;
        }
        for (long t = avail; t != 0; t &= t - 1) {
            int j = idx(t);
            long next = B[j] & ~wp;
            long bb = bp | bit(j);
            if (len + 1 == depth) {
                forbid |= next;
                for (; next != 0 && free != 0; next &= next - 1)
                    free &= ~(W[idx(next)] & ~bb);
            } else {
                for (; next != 0; next &= next - 1)
                    walk(idx(next), wp | (next & -next), bb, len + 1);
            }
        }
    }
    static void scan(int p, long old) {
        scans++;
        forbid = 0; free = old;
        walk(p, bit(p), 0, 0);
    }
    static long reps(long candidates, int u, int n) {
        if ((sym & 1) == 0) return candidates;
        int last = -1, origin = -1, first = -10;
        long remaining = candidates & low(n) & ~low(u+1);
        while (remaining != 0) {
            int a = idx(remaining); remaining &= remaining-1;
            if (pop(W[a]) != 1) continue;
            int j = idx(W[a]);
            if (j == last) { candidates &= ~bit(a); continue; }
            last = j;
            if ((sym & 2) != 0 && a+1 < n && (remaining & bit(a+1)) != 0
                    && W[a] == W[a+1] && pop(B[j]) == 3) {
                if (first == a-2 && origin == parent[j]) candidates &= ~bit(a);
                first = a; origin = parent[j];
            }
        }
        return candidates;
    }
    static void link(int i, int j) { W[i] |= bit(j); B[j] |= bit(i); }
    static void undo(int i, int j) { W[i] ^= bit(j); B[j] ^= bit(i); }
    static void run(int u, int n, int b, int from, int floor, long highW,
                    long highB, long noGrow, long locked, int left) {
        calls++;
        maxB = Math.max(maxB, b); maxW = Math.max(maxW, n);
        while (u < n && pop(W[u]) >= (h && u==0 ? 4 : 3)) {
            u++; from=0; floor=0;
        }
        if (u == n) {
            System.out.println("witness W="+n+" B="+b+" left="+left+" calls="+calls);
            for (int i=0;i<b;i++) System.out.print(Long.toUnsignedString(B[i])+" ");
            System.out.println();
            System.exit(0);
        }
        if (left>0 && pop(W[u])==2 && !(h && u==0)
                && (relax || (W[u] & (locked|highB)) == 0)) {
            closed++;
            run(u+1,n,b,0,0,highW,highB,noGrow|bit(u),relax?0:locked|W[u],left-1);
        }
        long old=0;
        for (int j=from;j<b;j++)
            if (end[j]<u && (locked&bit(j))==0 && (B[j]&highW)==0)
                old |= bit(j);
        long usable=low(M)&~low(floor)&~noGrow;
        if (old==0 && pop(usable)<2) return;
        scan(u,old);
        long avail=usable&~forbid;
        old=free;
        for (;old!=0;old&=old-1) {
            int j=idx(old);
            link(u,j);
            long ban=noGrow;
            for (long q=B[j];q!=0;q&=q-1)
                if (pop(W[idx(q)])>=3) ban |= q&-q;
            run(u,n,b,j+1,floor,highW,highB|bit(j),ban,locked,left);
            undo(u,j);
        }
        if (pop(avail)<2) return;
        long xs=reps(avail & low(Math.min(n+1,M-1)),u,n);
        for (;xs!=0;xs&=xs-1) {
            int x=idx(xs), nn=Math.max(n,x+1);
            long ys=avail & low(Math.min(nn+1,M)) & ~low(x+1);
            if ((ys & low(n))!=0) {scan(x,0); ys &= ~forbid;}
            ys=reps(ys,u,nn);
            for (;ys!=0;ys&=ys-1) {
                int y=idx(ys);
                if (b>=62) throw new AssertionError("black mask overflow");
                link(u,b);link(x,b);link(y,b);end[b]=y;parent[b]=u;
                long high=highW,ban=noGrow;
                for (long q=B[b];q!=0;q&=q-1) {
                    int a=idx(q);
                    if (pop(W[a])>3) high |= bit(a);
                    if (pop(W[a])>=3 && (!h || (W[a]&highB)!=0)) ban |= bit(a);
                }
                run(u,Math.max(nn,y+1),b+1,b+1,x+1,high,highB,ban,locked,left);
                undo(u,b);undo(x,b);undo(y,b);
            }
        }
    }
    public static void main(String[] args) {
        M=Integer.parseInt(args[0]); h=args[1].equals("h");
        sym=args.length>2?Integer.parseInt(args[2]):1;
        int lim=args.length>3?Integer.parseInt(args[3]):16;
        relax=args.length>4 && Integer.parseInt(args[4])==1;
        if (M>61 || M<4 || !h && !args[1].equals("b") || lim!=8 && lim!=16)
            throw new IllegalArgumentException();
        depth=lim/2-1;
        long start=System.nanoTime();
        if (h) run(0,1,0,0,0,0,0,0,0,2);
        else {
            for (int a=0;a<4;a++) link(a,0);
            end[0]=3;parent[0]=-1;
            run(0,4,1,0,0,0,1,0,0,2);
        }
        System.out.printf("none M=%d branch=%s sym=%d lim=%d relax=%b calls=%d scans=%d closed=%d maxW=%d maxB=%d time=%.3f%n",
                M,args[1],sym,lim,relax,calls,scans,closed,maxW,maxB,(System.nanoTime()-start)/1e9);
    }
}
