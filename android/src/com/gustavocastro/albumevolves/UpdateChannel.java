package com.gustavocastro.albumevolves.beta;

final class UpdateChannel {
    static final String REPO = "zwendelreis/pokeapp-updates";
    static final String WEB = "https://github.com/"+REPO+"/releases";
    static final String API = "https://api.github.com/repos/"+REPO+"/releases/latest";
    static boolean newer(String remote,String local){
        String pattern="(0|[1-9][0-9]{0,6})([.](0|[1-9][0-9]{0,6})){2}";
        if(!remote.matches(pattern)||!local.matches(pattern))return false;
        String[] a=remote.split("[.]"), b=local.split("[.]");
        for(int i=0;i<3;i++){
            int cmp=Integer.compare(Integer.parseInt(a[i]),Integer.parseInt(b[i]));
            if(cmp!=0)return cmp>0;
        }
        return false;
    }
}
