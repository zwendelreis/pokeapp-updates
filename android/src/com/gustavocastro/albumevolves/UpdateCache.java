package com.gustavocastro.albumevolves.beta;

import java.io.File;

final class UpdateCache {
    static void clean(File folder,long installed,long now){
        File[] files=folder.listFiles();
        if(files==null)return;
        for(File file:files){
            if(!file.getName().matches("update-[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}[.]apk") || !file.isFile())continue;
            long time=file.lastModified();
            if(time>0 && (time<=installed || now-time>86400000L))file.delete();
        }
    }
}
