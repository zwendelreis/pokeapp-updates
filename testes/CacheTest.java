package com.gustavocastro.albumevolves.beta;
import java.io.*;
import java.util.UUID;
import java.nio.file.Files;
class CacheTest {
    static File make(File dir,long time)throws Exception{
        File f=new File(dir,"update-"+UUID.randomUUID()+".apk");
        if(!f.createNewFile()||!f.setLastModified(time))throw new IOException();
        return f;
    }
    public static void main(String[] args)throws Exception{
        File dir=Files.createTempDirectory("apk").toFile();
        long now=System.currentTimeMillis();
        File old=make(dir,now-90000000),download=make(dir,now-5000),other=new File(dir,"album.apk");
        other.createNewFile();
        UpdateCache.clean(dir,now-10000,now);
        assert !old.exists() && download.exists() && other.exists();
        File newer=make(dir,now);
        UpdateCache.clean(dir,now-2000,now);
        assert !download.exists() && newer.exists() && other.exists();
        UpdateCache.clean(dir,now,now);
        assert !newer.exists() && other.exists();
        other.delete();dir.delete();
        System.out.println("OK");
    }
}
