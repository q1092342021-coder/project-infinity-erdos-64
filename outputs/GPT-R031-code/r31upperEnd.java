class r31upperEnd extends r31upper16 {
    public static void main(String[] args) {
        limit=40000000;
        for(int d=0;d<=31;d++)for(int t=1;t<=31-d;t++) {
           fw[d][t]=fw[d][t-1];bw[d][t]=bw[d][t-1];
           if(d+t==3||d+t==7||d+t==15||d+t==31) {
               fw[d][t]|=1L<<t; bw[d][t]|=1L<<(-t);
           }
        }
        java.util.Arrays.fill(pair,-1);init();clock=System.nanoTime();
        int branch=0,seq=0;
        mask=0xaaaaaaaaaaaaaaaaL&~(2L|1L<<63);
        walk(0,0,1L);
        for(long z=mask;z!=0;z&=z-1){
            int a=Long.numberOfTrailingZeros(z);
            pair[0]=a;pair[a]=0;tied=1L|1L<<a;
            mask=0x5555555555555555L&~5L;
            walk(1,0,2L);
            for(long u=mask;u!=0;u&=u-1){
                int b=Long.numberOfTrailingZeros(u);
                if(++branch<360)continue;
                System.out.println(branch+" "+a+" "+b);
                pair[1]=b;pair[b]=1;tied|=2L|1L<<b;
                mask=0xaaaaaaaaaaaaaaaaL&~tied&~10L;
                walk(2,0,4L);
                for(long t=mask;t!=0;t&=t-1){
                    int c=Long.numberOfTrailingZeros(t);
                    if(++seq<32)continue;
                    System.out.println("sub="+seq+" end="+c);
                    pair[2]=c;pair[c]=2;tied|=4L|1L<<c;
                    gen(3,3,3,2,0);
                    pair[2]=pair[c]=-1;tied^=4L|1L<<c;
                }
                if(++seq>=32){
                    System.out.println("sub="+seq+" skip");
                    gen(3,2,2,2,0);
                }
                pair[1]=pair[b]=-1;tied^=2L|1L<<b;
            }
            pair[0]=pair[a]=-1;tied=0;
        }
        System.out.println("branches="+branch);
        stats();
        System.out.println("none");
    }
}
