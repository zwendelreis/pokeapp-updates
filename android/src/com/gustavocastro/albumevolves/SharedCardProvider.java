package com.gustavocastro.albumevolves.beta;
import android.content.ContentProvider;
import android.content.ContentValues;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.File;
import java.io.FileNotFoundException;

public final class SharedCardProvider extends ContentProvider {
    static final String AUTHORITY="com.gustavocastro.albumevolves.beta.sharedcards";
    @Override public boolean onCreate(){return true;}
    private File resolve(Uri uri)throws FileNotFoundException{
        String name=uri.getLastPathSegment();
        if(AUTHORITY.equals(uri.getAuthority()) && uri.getPathSegments().size()==1 && name!=null && name.matches("update-[a-f0-9-]{36}[.]apk")){
            File apk=new File(getContext().getCacheDir(),name);
            if(apk.isFile())return apk;
        }
        if(!AUTHORITY.equals(uri.getAuthority())||uri.getPathSegments().size()!=1||name==null||!name.matches("carta-[a-f0-9-]{36}\\.jpg"))throw new FileNotFoundException();
        File file=new File(new File(getContext().getCacheDir(),"shared-cards"),name);
        if(!file.isFile())throw new FileNotFoundException();
        return file;
    }
    @Override public String getType(Uri uri){return uri.getPath().endsWith(".apk")?"application/vnd.android.package-archive":"image/jpeg";}
    @Override public ParcelFileDescriptor openFile(Uri uri,String mode)throws FileNotFoundException{
        if(!"r".equals(mode))throw new FileNotFoundException();
        return ParcelFileDescriptor.open(resolve(uri),ParcelFileDescriptor.MODE_READ_ONLY);
    }
    @Override public Cursor query(Uri uri,String[] projection,String selection,String[] args,String order){
        String[] cols=projection==null?new String[]{OpenableColumns.DISPLAY_NAME,OpenableColumns.SIZE}:projection;
        MatrixCursor result=new MatrixCursor(cols);
        try{
            File file=resolve(uri);
            MatrixCursor.RowBuilder row=result.newRow();
            for(String col:cols){
                if(OpenableColumns.DISPLAY_NAME.equals(col))row.add(file.getName().endsWith(".apk")?"Pokeapp.apk":"Carta-Pokemon.jpg");
                else if(OpenableColumns.SIZE.equals(col))row.add(file.length());
                else row.add((Object)null);
            }
        }catch(FileNotFoundException ignored){}
        return result;
    }
    @Override public Uri insert(Uri uri,ContentValues values){throw new UnsupportedOperationException();}
    @Override public int update(Uri uri,ContentValues values,String selection,String[] args){throw new UnsupportedOperationException();}
    @Override public int delete(Uri uri,String selection,String[] args){throw new UnsupportedOperationException();}
}
