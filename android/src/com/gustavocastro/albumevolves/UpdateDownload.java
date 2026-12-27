package com.gustavocastro.albumevolves.beta;

import android.content.Context;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import java.io.*;
import java.net.*;
import java.security.MessageDigest;
import java.util.Arrays;

final class UpdateDownload {
    interface Progress { void report(int percent) throws IOException; }

    static boolean trusted(URL url) {
        String h=url.getHost();
        return "https".equals(url.getProtocol()) && url.getUserInfo()==null &&
            (url.getPort()==-1||url.getPort()==443) &&
            ("github.com".equals(h)||"release-assets.githubusercontent.com".equals(h)
             ||"objects.githubusercontent.com".equals(h)||"github-releases.githubusercontent.com".equals(h));
    }

    static void transfer(URL url,File file,long expected,String hash,Progress progress)throws Exception{
        if(expected<=0||expected>536870912L)throw new IOException();
        for(int hop=0;hop<6&&trusted(url);hop++){
            HttpURLConnection c=(HttpURLConnection)url.openConnection();
            try{
                c.setUseCaches(false);c.setInstanceFollowRedirects(false);
                c.setConnectTimeout(12000);c.setReadTimeout(30000);
                c.setRequestProperty("User-Agent","Pokeapp-Android");
                c.setRequestProperty("Accept-Encoding","identity");
                int code=c.getResponseCode();
                if(code==301||code==302||code==303||code==307||code==308){
                    url=new URL(url,c.getHeaderField("Location"));continue;
                }
                if(code!=200)throw new IOException();
                MessageDigest digest=MessageDigest.getInstance("SHA-256");
                long total=0;int previous=-1;
                try(InputStream in=c.getInputStream();OutputStream out=new FileOutputStream(file)){
                    byte[] bytes=new byte[65536];int n;
                    while((n=in.read(bytes))!=-1){
                        total+=n;if(total>expected)throw new IOException();
                        out.write(bytes,0,n);digest.update(bytes,0,n);
                        int percent=(int)(total*100/expected);
                        if(percent!=previous){progress.report(percent);previous=percent;}
                    }
                }
                if(total!=expected)throw new IOException();
                StringBuilder actual=new StringBuilder("sha256:");
                for(byte b:digest.digest())actual.append(String.format(java.util.Locale.US,"%02x",b&255));
                if(!hash.isEmpty()&&!hash.equalsIgnoreCase(actual.toString()))throw new SecurityException();
                return;
            }finally{c.disconnect();}
        }
        throw new IOException();
    }

    static void verify(Context app,File file,String version)throws Exception{
        PackageManager pm=app.getPackageManager();
        PackageInfo here=pm.getPackageInfo(app.getPackageName(),PackageManager.GET_SIGNATURES);
        PackageInfo next=pm.getPackageArchiveInfo(file.getAbsolutePath(),PackageManager.GET_SIGNATURES);
        if(next==null||!app.getPackageName().equals(next.packageName)||!version.equals(next.versionName)
            ||next.versionCode<=here.versionCode||here.signatures==null||here.signatures.length==0
            ||!Arrays.equals(here.signatures,next.signatures))throw new SecurityException();
    }
}
