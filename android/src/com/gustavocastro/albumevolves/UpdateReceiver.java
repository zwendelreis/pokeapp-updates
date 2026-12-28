package com.gustavocastro.albumevolves.beta;

import android.content.*;

public final class UpdateReceiver extends BroadcastReceiver {
    @Override public void onReceive(Context context,Intent intent){
        if(Intent.ACTION_MY_PACKAGE_REPLACED.equals(intent.getAction()))cleanup(context);
    }
    static void cleanup(Context context){
        long installed=0;
        try{
            installed=context.getPackageManager().getPackageInfo(context.getPackageName(),0).lastUpdateTime;
        }catch(android.content.pm.PackageManager.NameNotFoundException ignored){}
        UpdateCache.clean(context.getCacheDir(),installed,System.currentTimeMillis());
    }
}
