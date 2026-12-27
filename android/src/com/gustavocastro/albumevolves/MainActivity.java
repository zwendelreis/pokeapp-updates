package com.gustavocastro.albumevolves.beta;

import android.app.Activity;
import android.hardware.*;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.util.Base64;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.*;
import android.widget.FrameLayout;
import android.widget.Toast;
import java.io.*;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.UUID;

public final class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final String HOME = "https://" + HOST + "/index.html";
    private static final int PICK = 1201, SAVE = 1202, IMAGE_LIMIT = 5_000_000;
    private WebView web;
    private FrameLayout root;
    private ValueCallback<Uri[]> picker;
    private String backup;
    private volatile File readyPdf;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        File[] stale=getCacheDir().listFiles();
        if(stale!=null)for(File old:stale)if(old.getName().matches("update-[a-f0-9-]{36}[.]apk")&&System.currentTimeMillis()-old.lastModified()>86400000L)old.delete();
        root = new FrameLayout(this);
        root.setBackgroundColor(Color.rgb(11,11,19));
        web = new WebView(this);
        root.addView(web, new FrameLayout.LayoutParams(-1,-1));
        setContentView(root);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            root.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
                public WindowInsets onApplyWindowInsets(View view, WindowInsets insets) {
                    android.graphics.Insets bars=insets.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
                    view.setPadding(bars.left,bars.top,bars.right,bars.bottom);
                    return insets;
                }
            });
        }
        WebSettings settings=web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(true);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setSupportMultipleWindows(false);
        web.addJavascriptInterface(new Bridge(),"AndroidAlbum");
        web.setWebViewClient(new Client());
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (!localPage()) return false;
                if (picker!=null) picker.onReceiveValue(null);
                picker=callback;
                Intent intent=new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
                try { startActivityForResult(intent,PICK); }
                catch (ActivityNotFoundException e) {picker=null;callback.onReceiveValue(null);alert("Seletor de arquivos indisponível.");}
                return true;
            }
        });
        if (state==null || web.restoreState(state)==null) openAlbum(getIntent());
    }
    @Override protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        openAlbum(intent);
    }
    private void openAlbum(Intent intent) {
        Uri uri=intent.getData();
        if (uri!=null && "albumevolves".equals(uri.getScheme()) && "card".equals(uri.getHost())
            && uri.getPathSegments().size()==2 && "eeveelutions".equals(uri.getPathSegments().get(0))
            && uri.getPathSegments().get(1).matches("[0-9]{1,6}")) {
            web.loadUrl(HOME+"?compartilhar="+uri.getPathSegments().get(1));
        } else web.loadUrl(HOME);
    }
    private static boolean local(Uri uri) {
        return uri!=null && "https".equals(uri.getScheme()) && HOST.equals(uri.getHost()) && uri.getPort()==-1;
    }
    private boolean localPage() { return web.getUrl()!=null && local(Uri.parse(web.getUrl())); }
    private final class Client extends WebViewClient {
        @Override public WebResourceResponse shouldInterceptRequest(WebView view,WebResourceRequest request) {
            Uri url=request.getUrl();
            if(!local(url)||!"GET".equals(request.getMethod())) return missing();
            String path=url.getPath();
            if("/credits33".equals(path))return credits33(url.getQueryParameter("type"),url.getQueryParameter("key"));
            if("/jp-image".equals(path))return japaneseImage(url.getQueryParameter("set"),url.getQueryParameter("num"));
            if("/catalog-image".equals(path)) return catalogImage(url.getQueryParameter("url"),"1".equals(url.getQueryParameter("save")));
            if(path==null||path.contains("..")||!path.matches("/[a-zA-Z0-9_/.-]*")) return missing();
            String file="/".equals(path)?"index.html":path.substring(1);
            String mime=file.endsWith(".html")?"text/html":file.endsWith(".js")?"application/javascript":
                file.endsWith(".css")?"text/css":file.endsWith(".webp")?"image/webp":file.endsWith(".woff2")?"font/woff2":file.endsWith(".ttf")?"font/ttf":
                file.endsWith(".png")?"image/png":file.endsWith(".svg")?"image/svg+xml":"text/plain";
            try {
                return new WebResourceResponse(mime,mime.startsWith("text/")||mime.equals("application/javascript")?"UTF-8":null,
                    200,"OK",Collections.singletonMap("Content-Security-Policy",
                    "default-src 'self'; img-src 'self' blob:; object-src 'none'; frame-src 'none'; base-uri 'none'"),getAssets().open("www/"+file));
            } catch(IOException e){return missing();}
        }
        @Override public boolean shouldOverrideUrlLoading(WebView view,WebResourceRequest request) {
            Uri url=request.getUrl();
            if(local(url))return false;
            if(request.isForMainFrame()&&request.hasGesture()&&"https".equals(url.getScheme()))external(url);
            return true;
        }
    }
    private WebResourceResponse credits33(String type,String key){
        if(key==null||key.length()>100||key.trim().isEmpty())return missing();
        boolean card="cards".equals(type);
        if(!card&&!"illustrators".equals(type))return missing();
        if(card&&!key.matches("[a-zA-Z0-9_.-]{2,70}"))return missing();
        if(".".equals(key)||"..".equals(key))return missing();
        HttpURLConnection conn=null;
        try{
            URL url=new URL("https://api.tcgdex.net/v2/en/"+type+"/"+Uri.encode(key));
            conn=(HttpURLConnection)url.openConnection();
            conn.setConnectTimeout(4000);conn.setReadTimeout(6500);conn.setInstanceFollowRedirects(false);
            if(conn.getResponseCode()!=200)return missing();
            try(InputStream in=conn.getInputStream();ByteArrayOutputStream out=new ByteArrayOutputStream()){
                byte[] buf=new byte[8192];int n;
                while((n=in.read(buf))!=-1){if(out.size()+n>2097152)return missing();out.write(buf,0,n);}
                return new WebResourceResponse("application/json","UTF-8",new ByteArrayInputStream(out.toByteArray()));
            }
        }catch(IOException e){return missing();}finally{if(conn!=null)conn.disconnect();}
    }
    private WebResourceResponse japaneseImage(String set,String num){
        if(set==null||num==null||!set.matches("[a-zA-Z0-9_-]{1,32}")||!num.matches("[a-zA-Z0-9_-]{1,24}"))return missing();
        android.content.SharedPreferences cache=getSharedPreferences("jp23",MODE_PRIVATE);
        String id=set+"/"+num;
        String found=cache.getString(id,null);
        if(found!=null)return catalogImage(found,true);
        if(cache.getLong("retry"+id,0)>System.currentTimeMillis())return missing();
        HttpURLConnection conn=null;
        try{
            conn=(HttpURLConnection)new URL("https://api.tcgdex.net/v2/ja/sets/"+id).openConnection();
            conn.setConnectTimeout(3500);conn.setReadTimeout(5000);conn.setInstanceFollowRedirects(false);
            if(conn.getResponseCode()!=200)return missing();
            org.json.JSONObject data;
            try(InputStream in=conn.getInputStream();ByteArrayOutputStream out=new ByteArrayOutputStream()){
                byte[] buf=new byte[4096];int n;
                while((n=in.read(buf))!=-1){if(out.size()+n>262144)return missing();out.write(buf,0,n);}
                data=new org.json.JSONObject(out.toString("UTF-8"));
            }
            if(!num.equals(data.optString("localId"))||!set.equals(data.getJSONObject("set").optString("id")))return missing();
            String image=data.optString("image","");
            if(!image.startsWith("https://assets.tcgdex.net/ja/")||!image.endsWith("/"+id)){
                cache.edit().putLong("retry"+id,System.currentTimeMillis()+86400000L).apply();return missing();
            }
            String asset=image+"/high.webp";
            WebResourceResponse result=catalogImage(asset,true);
            if(result.getStatusCode()!=404)cache.edit().putString(id,asset).apply();
            return result;
        }catch(Exception e){return missing();}finally{if(conn!=null)conn.disconnect();}
    }
    private WebResourceResponse catalogImage(String address,boolean save) {
        if(address==null||address.length()>1500)return missing();
        Uri uri=Uri.parse(address);
        if(!"https".equals(uri.getScheme())||uri.getUserInfo()!=null||uri.getPort()!=-1||
            !("assets.tcgdex.net".equals(uri.getHost())||"images.pokemontcg.io".equals(uri.getHost())))return missing();
        String path=uri.getPath();
        if(path==null||!path.matches("/[a-zA-Z0-9_/.-]+")||path.contains("..")||uri.getQuery()!=null||uri.getFragment()!=null)return missing();
        String type=path.endsWith(".webp")?"image/webp":path.endsWith(".png")?"image/png":
            (path.endsWith(".jpg")||path.endsWith(".jpeg"))?"image/jpeg":null;
        if(type==null)return missing();
        HttpURLConnection conn=null;
        try {
            File folder=new File(getFilesDir(),"catalog-images");
            String key=UUID.nameUUIDFromBytes(address.getBytes(StandardCharsets.UTF_8)).toString();
            File cached=new File(folder,key);
            android.graphics.BitmapFactory.Options bounds=new android.graphics.BitmapFactory.Options();
            bounds.inJustDecodeBounds=true;
            if(cached.isFile()){
                android.graphics.BitmapFactory.decodeFile(cached.getAbsolutePath(),bounds);
                if(bounds.outWidth>0 && bounds.outHeight>0)return new WebResourceResponse(type,null,new FileInputStream(cached));
                cached.delete();
            }
            conn=(HttpURLConnection)new URL(address).openConnection();
            conn.setConnectTimeout(7000);conn.setReadTimeout(9000);conn.setInstanceFollowRedirects(false);
            if(conn.getResponseCode()!=200||conn.getContentType()==null||!conn.getContentType().startsWith("image/")||
                conn.getContentLengthLong()>IMAGE_LIMIT)return missing();
            byte[] image;
            try(InputStream in=conn.getInputStream();ByteArrayOutputStream out=new ByteArrayOutputStream()){
                byte[] buffer=new byte[8192];int len;
                while((len=in.read(buffer))!=-1){
                    if(out.size()+len>IMAGE_LIMIT)return missing();
                    out.write(buffer,0,len);
                }
                image=out.toByteArray();
            }
            android.graphics.BitmapFactory.decodeByteArray(image,0,image.length,bounds);
            if(bounds.outWidth<=0 || bounds.outHeight<=0)return missing();
            if(save && (folder.isDirectory()||folder.mkdirs())){
                File temporary=File.createTempFile("img-",".part",folder);
                try{
                    try(FileOutputStream output=new FileOutputStream(temporary)){output.write(image);}
                    temporary.renameTo(cached);
                } finally {temporary.delete();}
            }
            return new WebResourceResponse(type,null,new ByteArrayInputStream(image));
        } catch(IOException|RuntimeException e){return missing();}
        finally{if(conn!=null)conn.disconnect();}
    }
    private static WebResourceResponse missing() {
        return new WebResourceResponse("text/plain","UTF-8",404,"Not Found",Collections.emptyMap(),new ByteArrayInputStream(new byte[0]));
    }
    private void external(Uri uri){
        try{startActivity(new Intent(Intent.ACTION_VIEW,uri).addCategory(Intent.CATEGORY_BROWSABLE));}
        catch(ActivityNotFoundException e){alert("Nenhum navegador disponível.");}
    }
    private boolean foilWanted, foreground;
    private float originX,originY;
    private long sampleTime;
    private final SensorEventListener tilt=new SensorEventListener(){
        public void onAccuracyChanged(Sensor s,int accuracy){}
        public void onSensorChanged(SensorEvent event){
            if(!foilWanted||!foreground||event.timestamp-sampleTime<50000000L)return;
            if(sampleTime==0){originX=event.values[0];originY=event.values[1];}
            sampleTime=event.timestamp;
            float x=(event.values[0]-originX)/8f,y=(event.values[1]-originY)/8f;
            web.evaluateJavascript("window.cardTilt && window.cardTilt("+x+","+y+")",null);
        }
    };
    private void refreshTilt(){
        SensorManager m=(SensorManager)getSystemService(SENSOR_SERVICE);
        if(m==null)return;
        m.unregisterListener(tilt);sampleTime=0;
        if(foreground&&foilWanted){
            Sensor sensor=m.getDefaultSensor(Sensor.TYPE_GRAVITY);
            if(sensor==null)sensor=m.getDefaultSensor(Sensor.TYPE_ACCELEROMETER);
            if(sensor!=null)m.registerListener(tilt,sensor,SensorManager.SENSOR_DELAY_UI);
        }
    }
    @Override protected void onResume(){super.onResume();foreground=true;refreshTilt();if(ready67!=null){install67();return;}if(!automatic63){automatic63=true;updates63(false);}}
    @Override protected void onPause(){foreground=false;refreshTilt();super.onPause();}
    private boolean checking63, automatic63;
    private void updates63(final boolean manual) {
        if(checking63){if(manual)alert("Consulta em andamento.");return;}
        checking63=true;
        if(manual)alert("Procurando atualizações…");
        new Thread(new Runnable(){public void run(){
            HttpURLConnection c=null;
            String status="Não foi possível consultar o GitHub. Tente novamente mais tarde.";
            String next=null,notes="",digest="";long length=0;
            try {
                String here=getPackageManager().getPackageInfo(getPackageName(),0).versionName;
                c=(HttpURLConnection)new URL(UpdateChannel.API).openConnection();
                c.setInstanceFollowRedirects(false);c.setUseCaches(false);
                c.setConnectTimeout(6000);c.setReadTimeout(8000);
                c.setRequestProperty("Accept","application/vnd.github+json");
                c.setRequestProperty("User-Agent","Pokeapp-Android/"+here);
                int code=c.getResponseCode();
                if(code==404)status="Canal indisponível ou ainda sem versão publicada.";
                if(code==200){
                    ByteArrayOutputStream buffer=new ByteArrayOutputStream();
                    try(InputStream in=c.getInputStream()){
                        byte[] chunk=new byte[4096];int n;
                        while((n=in.read(chunk))!=-1){
                            if(buffer.size()+n>524288)throw new IOException();
                            buffer.write(chunk,0,n);
                        }
                    }
                    org.json.JSONObject data=new org.json.JSONObject(buffer.toString("UTF-8"));
                    String tag=data.getString("tag_name");
                    if(!data.getBoolean("draft")&&!data.getBoolean("prerelease")&&tag.startsWith("v")){
                        String v=tag.substring(1);
                        if(UpdateChannel.newer(v,here)){
                            String file="Pokeapp_"+v+".apk";
                            String expected=UpdateChannel.WEB+"/download/"+tag+"/"+file;
                            org.json.JSONArray assets=data.getJSONArray("assets");
                            status="A nova versão ainda não tem um APK disponível.";
                            for(int j=0;j<assets.length();j++){
                                org.json.JSONObject asset=assets.getJSONObject(j);
                                if(file.equals(asset.optString("name"))&&expected.equals(asset.optString("browser_download_url"))&&asset.optLong("size")>0&&"uploaded".equals(asset.optString("state"))){
                                    String body=data.optString("body","").trim();
                                    notes=body.length()>900?body.substring(0,900)+"…":body;
                                    length=asset.optLong("size");digest=asset.optString("digest","");if("null".equals(digest))digest="";next=v;break;
                                }
                            }
                        }else if(here.equals(v)||UpdateChannel.newer(here,v))status="Você está usando a versão "+here+". Não há atualização disponível.";
                    }
                }
            }catch(Exception ignored){}finally{if(c!=null)c.disconnect();}
            final long size=length;final String hash=digest;final String version=next,message=status,changes=notes;
            runOnUiThread(new Runnable(){public void run(){
                checking63=false;
                if(isFinishing()||isDestroyed()||!foreground)return;
                if(version==null){if(manual)alert(message);return;}
                new android.app.AlertDialog.Builder(MainActivity.this,android.R.style.Theme_Material_Dialog_Alert)
                    .setTitle("Pokeapp "+version+" disponível")
                    .setMessage((changes.isEmpty()?"":changes+"\n\n")+"O Pokeapp fará o download aqui. Confirme a instalação quando o Android pedir.")
                    .setNegativeButton("Mais tarde",null)
                    .setPositiveButton("Atualizar",new android.content.DialogInterface.OnClickListener(){
                        public void onClick(android.content.DialogInterface d,int which){
                            download67(version,size,hash);
                        }
                    }).show();
            }});
        }},"PokeappUpdates").start();
    }

    private volatile boolean cancelled67;
    private android.app.ProgressDialog progress67;
    private File ready67;
    private boolean permission67;
    private void download67(final String version,final long size,final String hash){
        if(progress67!=null)return;
        cancelled67=false;
        final android.app.ProgressDialog dialog=new android.app.ProgressDialog(this,android.R.style.Theme_Material_Dialog_Alert);
        progress67=dialog;
        dialog.setTitle("Pokeapp "+version);
        dialog.setMessage("Baixando atualização…");
        dialog.setProgressStyle(android.app.ProgressDialog.STYLE_HORIZONTAL);
        dialog.setMax(100);dialog.setCancelable(false);
        dialog.setButton(-2,"Cancelar",new android.content.DialogInterface.OnClickListener(){public void onClick(android.content.DialogInterface d,int w){cancelled67=true;}});
        dialog.show();
        new Thread(new Runnable(){public void run(){
            File part=null;
            String error="Não foi possível baixar a atualização. Confira a conexão e o espaço livre.";
            try{
                part=new File(getCacheDir(),"update-"+UUID.randomUUID()+".apk");
                URL url=new URL(UpdateChannel.WEB+"/download/v"+version+"/Pokeapp_"+version+".apk");
                UpdateDownload.transfer(url,part,size,hash,new UpdateDownload.Progress(){public void report(int percent)throws IOException{
                    if(cancelled67)throw new InterruptedIOException();
                    runOnUiThread(new Runnable(){public void run(){if(dialog.isShowing()){
                        dialog.setProgress(percent);if(percent==100)dialog.setMessage("Verificando assinatura…");
                    }}});
                }});
                UpdateDownload.verify(MainActivity.this,part,version);
                error=null;
            }catch(SecurityException e){error="A verificação do APK falhou. A instalação foi bloqueada.";}
            catch(Exception ignored){}
            final File file=part;
            final String message=error;
            runOnUiThread(new Runnable(){public void run(){
                progress67=null;
                if(dialog.isShowing())dialog.dismiss();
                if(cancelled67||isFinishing()||isDestroyed()||message!=null){
                    if(file!=null)file.delete();
                    if(!cancelled67&&message!=null&&!isDestroyed())alert(message);
                    return;
                }
                ready67=file;
                if(foreground)install67();
            }});
        }},"PokeappDownload").start();
    }
    private void install67(){
        if(ready67==null||permission67)return;
        try{
            if(!getPackageManager().canRequestPackageInstalls()){
                permission67=true;
                new android.app.AlertDialog.Builder(this,android.R.style.Theme_Material_Dialog_Alert)
                    .setTitle("Permitir a atualização")
                    .setMessage("O Android precisa da sua autorização para instalar pelo Pokeapp. Ative a permissão e volte para confirmar a instalação.")
                    .setCancelable(false)
                    .setNegativeButton("Cancelar",new android.content.DialogInterface.OnClickListener(){public void onClick(android.content.DialogInterface d,int w){discard67();}})
                    .setPositiveButton("Abrir ajustes",new android.content.DialogInterface.OnClickListener(){public void onClick(android.content.DialogInterface d,int w){
                        try{startActivityForResult(new Intent(android.provider.Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,Uri.parse("package:"+getPackageName())),1267);}
                        catch(RuntimeException e){discard67();alert("Abra as permissões de instalação nos ajustes do Android.");}
                    }}).show();
                return;
            }
            Uri apk=Uri.parse("content://"+SharedCardProvider.AUTHORITY+"/"+ready67.getName());
            Intent intent=new Intent(Intent.ACTION_VIEW).setDataAndType(apk,"application/vnd.android.package-archive");
            intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            startActivity(intent);
            ready67=null;
        }catch(RuntimeException e){discard67();alert("Não foi possível abrir o instalador do Android.");}
    }
    private void discard67(){
        permission67=false;
        if(ready67!=null)ready67.delete();
        ready67=null;
    }
    @Override protected void onDestroy(){
        cancelled67=true;
        if(progress67!=null)progress67.dismiss();
        super.onDestroy();
    }
    private boolean darkNative=true,oledNative;
    private void applyNativeTheme(boolean dark,boolean oled){
        int color=dark?(oled?Color.BLACK:Color.rgb(11,11,19)):Color.rgb(246,247,250);
        root.setBackgroundColor(color);web.setBackgroundColor(color);
        if(Build.VERSION.SDK_INT>=30){
            android.view.WindowInsetsController bars=getWindow().getInsetsController();
            int flags=android.view.WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS|android.view.WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
            if(bars!=null)bars.setSystemBarsAppearance(dark?0:flags,flags);
        }else{
            View v=getWindow().getDecorView();
            int flags=View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR|View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
            v.setSystemUiVisibility((v.getSystemUiVisibility()&~flags)|(dark?0:flags));
        }
        if(Build.VERSION.SDK_INT<35){
            getWindow().setStatusBarColor(color);getWindow().setNavigationBarColor(color);
        }
    }
    private final class Bridge {
        @JavascriptInterface public void checkUpdates63(){
            runOnUiThread(new Runnable(){public void run(){updates63(true);}});
        }
        @JavascriptInterface public void releases63(){
            runOnUiThread(new Runnable(){public void run(){external(Uri.parse(UpdateChannel.WEB));}});
        }

        @JavascriptInterface public void oledMode(final boolean on){
            runOnUiThread(new Runnable(){public void run(){
                if(!localPage())return;
                oledNative=on;applyNativeTheme(darkNative,oledNative);
            }});
        }
        @JavascriptInterface public String imageUsage(){
            long n=0,total=0;
            File[] files=new File(getFilesDir(),"catalog-images").listFiles();
            if(files!=null)for(File f:files)if(f.isFile()&&!f.getName().endsWith(".part")){n++;total+=f.length();}
            return n+","+total;
        }
        @JavascriptInterface public void clearImages(){
            File[] files=new File(getFilesDir(),"catalog-images").listFiles();
            if(files!=null)for(File f:files)if(f.isFile()&&f.getName().matches("[a-f0-9-]{36}"))f.delete();
        }
        private File tempPdf;
        private OutputStream pdf;
        @JavascriptInterface public synchronized boolean pdfStart(){
            if(pdf!=null||readyPdf!=null)return false;
            try{
                tempPdf=File.createTempFile("album-", ".pdf",getCacheDir());
                pdf=new BufferedOutputStream(new FileOutputStream(tempPdf));
                return true;
            }catch(IOException e){pdfAbort();return false;}
        }
        @JavascriptInterface public synchronized boolean pdfChunk(String s){
            if(pdf==null||s==null||s.length()>170000)return false;
            try{pdf.write(Base64.decode(s,Base64.NO_WRAP));return true;}
            catch(IOException|IllegalArgumentException e){pdfAbort();return false;}
        }
        @JavascriptInterface public synchronized void pdfAbort(){
            try{if(pdf!=null)pdf.close();}catch(IOException ignored){}
            if(tempPdf!=null)tempPdf.delete();tempPdf=null;pdf=null;
        }
        @JavascriptInterface public synchronized void pdfFinish(){
            if(pdf==null)return;
            try{pdf.close();}catch(IOException e){pdfAbort();runOnUiThread(new Runnable(){public void run(){alert("Falha ao concluir PDF.");}});return;}
            readyPdf=tempPdf;tempPdf=null;pdf=null;
            runOnUiThread(new Runnable(){public void run(){
                if(!localPage()){readyPdf.delete();readyPdf=null;return;}
                try{startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                  .setType("application/pdf").putExtra(Intent.EXTRA_TITLE,"Pokeapp.pdf"),1203);}
                catch(ActivityNotFoundException e){readyPdf.delete();readyPdf=null;alert("Seletor indisponível.");}
            }});
        }
        @JavascriptInterface public int noticeDuration(int base, boolean actionable){
            android.view.accessibility.AccessibilityManager manager =
                (android.view.accessibility.AccessibilityManager)getSystemService(ACCESSIBILITY_SERVICE);
            if(manager==null)return base;
            if(Build.VERSION.SDK_INT>=29){
                int flags=android.view.accessibility.AccessibilityManager.FLAG_CONTENT_TEXT;
                if(actionable)flags|=android.view.accessibility.AccessibilityManager.FLAG_CONTENT_CONTROLS;
                return manager.getRecommendedTimeoutMillis(base,flags);
            }
            return actionable&&manager.isTouchExplorationEnabled()?10000:base;
        }
        @JavascriptInterface public void touchFeedback(){
            runOnUiThread(new Runnable(){public void run(){
                if(localPage())web.performHapticFeedback(android.view.HapticFeedbackConstants.VIRTUAL_KEY);
            }});
        }
        @JavascriptInterface public void systemTheme(final boolean dark){
            runOnUiThread(new Runnable(){public void run(){
                if(!localPage())return;
                darkNative=dark;applyNativeTheme(darkNative,oledNative);
            }});
        }
        private final String[] ICONS={"Lilac","Dex","Eevee","Rose","Blue","Classic","Ultra","Luna","Espeon","Sylveon","Pikachu"};
        @JavascriptInterface public String currentIcon(){
            android.content.pm.PackageManager pm=getPackageManager();
            for(String key:ICONS){
                android.content.ComponentName c=new android.content.ComponentName(MainActivity.this,getPackageName()+".Icon"+key);
                if(pm.getComponentEnabledSetting(c)==android.content.pm.PackageManager.COMPONENT_ENABLED_STATE_ENABLED)return key;
            }
            return "Lilac";
        }
        @JavascriptInterface public void changeIcon(final String icon){
            if(!java.util.Arrays.asList(ICONS).contains(icon))return;
            runOnUiThread(new Runnable(){public void run(){
                if(!localPage())return;
                android.content.pm.PackageManager pm=getPackageManager();
                try{
                    pm.setComponentEnabledSetting(new android.content.ComponentName(MainActivity.this,getPackageName()+".Icon"+icon),1,1);
                    for(String other:ICONS)if(!icon.equals(other))
                       pm.setComponentEnabledSetting(new android.content.ComponentName(MainActivity.this,getPackageName()+".Icon"+other),2,1);
                    web.evaluateJavascript("window.syncIcon31?.()", null);alert("Ícone atualizado. A tela inicial pode levar alguns segundos.");
                }catch(RuntimeException e){alert("Não foi possível trocar o ícone.");}
            }});
        }
        @JavascriptInterface public void foilMode(final boolean enabled){
            runOnUiThread(new Runnable(){public void run(){foilWanted=enabled&&localPage();refreshTilt();}});
        }
        @JavascriptInterface public void openLink(final String url){
            if(url==null||url.length()>3000)return;
            final Uri uri=Uri.parse(url);
            if(!"https".equals(uri.getScheme())||uri.getHost()==null)return;
            runOnUiThread(new Runnable(){public void run(){if(localPage())external(uri);}});
        }
        @JavascriptInterface public void saveBackup(final String name,final String text){
            if(!"album-eevee-backup.json".equals(name)&&!"meus-albuns-backup.json".equals(name))return;
            if(text==null||text.length()>8_000_000)return;
            runOnUiThread(new Runnable(){public void run(){
                if(!localPage()||backup!=null)return;
                backup=text;
                try{startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType("application/json").putExtra(Intent.EXTRA_TITLE,name),SAVE);}
                catch(ActivityNotFoundException e){backup=null;alert("Seletor de arquivos indisponível.");}
            }});
        }
        @JavascriptInterface public void shareCard(final String encoded,final String caption){
            if(encoded==null||encoded.length()>6_000_000||caption==null||caption.length()>1000)return;
            runOnUiThread(new Runnable(){public void run(){
                if(!localPage())return;
                try{
                    byte[] bytes=Base64.decode(encoded,Base64.DEFAULT);
                    if(bytes.length<4||(bytes[0]&255)!=255||(bytes[1]&255)!=216)throw new IOException();
                    File directory=new File(getCacheDir(),"shared-cards");
                    if(!directory.isDirectory()&&!directory.mkdirs())throw new IOException();
                    File[] files=directory.listFiles();
                    if(files!=null)for(File old:files)if(System.currentTimeMillis()-old.lastModified()>86400000L)old.delete();
                    File file=new File(directory,"carta-"+UUID.randomUUID()+".jpg");
                    try(OutputStream out=new FileOutputStream(file)){out.write(bytes);}
                    Uri uri=new Uri.Builder().scheme("content").authority(SharedCardProvider.AUTHORITY).appendPath(file.getName()).build();
                    Intent send=new Intent(Intent.ACTION_SEND).setType("image/jpeg").putExtra(Intent.EXTRA_STREAM,uri)
                        .putExtra(Intent.EXTRA_TEXT,caption).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    send.setClipData(ClipData.newRawUri("Carta Pokémon",uri));
                    startActivity(Intent.createChooser(send,"Compartilhar carta"));
                }catch(IOException|IllegalArgumentException|ActivityNotFoundException e){alert("Não foi possível compartilhar a foto.");}
            }});
        }
    }
    @Override protected void onActivityResult(int request,int result,Intent data){
        super.onActivityResult(request,result,data);
        if(request==1267){
            permission67=false;
            if(!getPackageManager().canRequestPackageInstalls()){discard67();alert("Instalação não autorizada.");}
            else if(foreground)install67();
            return;
        }
        Uri uri=result==RESULT_OK&&data!=null?data.getData():null;
        if(request==1203){
            File f=readyPdf;readyPdf=null;
            if(f==null)return;
            if(uri==null){f.delete();return;}
            new Thread(new Runnable(){public void run(){
                try(InputStream in=new FileInputStream(f);OutputStream out=getContentResolver().openOutputStream(uri,"wt")){
                    if(out==null)throw new IOException();
                    byte[] buf=new byte[65536];int n;
                    while((n=in.read(buf))!=-1)out.write(buf,0,n);
                }catch(Exception e){runOnUiThread(new Runnable(){public void run(){alert("Não foi possível salvar o PDF.");}});return;}
                finally{f.delete();}
                runOnUiThread(new Runnable(){public void run(){alert("PDF salvo.");}});
            }}).start();
            return;
        }
        if(request==PICK&&picker!=null){
            ValueCallback<Uri[]> callback=picker;picker=null;
            callback.onReceiveValue(uri==null?null:new Uri[]{uri});
        } else if(request==SAVE){
            String text=backup;backup=null;
            if(uri==null||text==null)return;
            try(OutputStream output=getContentResolver().openOutputStream(uri,"wt")){
                if(output==null)throw new IOException();
                output.write(text.getBytes(StandardCharsets.UTF_8));
            }catch(IOException|SecurityException e){alert("Não foi possível salvar o backup.");return;}
            if(localPage())web.evaluateJavascript("window.saved32?.()",null);
            alert("Backup salvo.");
        }
    }
    private void alert(String text){Toast.makeText(this,text,Toast.LENGTH_SHORT).show();}
    @Override public void onBackPressed(){
        web.evaluateJavascript("(function(){if(window.flowBack&&window.flowBack())return true;var ds=document.querySelectorAll('dialog[open]');if(!ds.length){if(document.querySelector('.sheet:not([hidden])')&&typeof closeSheet==='function'){closeSheet();return true}return false;}ds[ds.length-1].close();return true})()",new android.webkit.ValueCallback<String>(){
            public void onReceiveValue(String closed){if(!"true".equals(closed))navigateBack();}
        });
    }
    private void navigateBack(){if(web.canGoBack())web.goBack();else super.onBackPressed();}
    @Override protected void onSaveInstanceState(Bundle state){web.saveState(state);super.onSaveInstanceState(state);}
}
