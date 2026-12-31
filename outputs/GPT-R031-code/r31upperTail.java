class r31upperTail extends r31upper16 {
    public static void main(String[] args) {
        limit=40000000;
        for(int d=0;d<=31;d++)for(int t=1;t<=31-d;t++) {
           fw[d][t]=fw[d][t-1];bw[d][t]=bw[d][t-1];
           if(d+t==3||d+t==7||d+t==15||d+t==31) {
               fw[d][t]|=1L<<t; bw[d][t]|=1L<<(-t);
           }
        }
        java.util.Arrays.fill(pair,-1);init();clock=System.nanoTime();
        int branch=0;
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
                gen(2,2,2,1,0);
                pair[1]=pair[b]=-1;tied^=2L|1L<<b;
            }
            pair[0]=pair[a]=-1;tied=0;
        }
        System.out.println("branches="+branch);
        stats();
        System.out.println("none");
    }
}
