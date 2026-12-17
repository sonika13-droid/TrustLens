package org.trustlens.localshare;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.util.Base64;
import android.view.WindowManager;
import android.webkit.*;
import android.widget.Toast;
import java.io.*;
import org.json.JSONObject;

public final class ShareActivity extends Activity {
    private WebView view;
    private static final String PAGE="file:///android_asset/check.html#check";
    private static final int LIMIT=8*1024*1024;

    @Override public void onCreate(Bundle state){
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
        Intent input=getIntent();
        setIntent(new Intent());
        if(!Intent.ACTION_SEND.equals(input.getAction())){finish();return;}
        new Thread(()->{
            try{
                String type=input.getType();
                String payload=read(input,type);
                String script;
                try(InputStream in=getAssets().open("receive.js")){
                    script=new String(bounded(in,16384),"UTF-8");
                }
                runOnUiThread(()->display(script,type,payload));
            }catch(Exception e){runOnUiThread(this::reject);}
        }).start();
    }

    private static byte[] bounded(InputStream in,int limit)throws IOException{
        ByteArrayOutputStream out=new ByteArrayOutputStream();
        byte[] block=new byte[16384];
        int n;
        while((n=in.read(block))!=-1){
            if(n>limit-out.size())throw new IOException();
            out.write(block,0,n);
        }
        if(out.size()==0)throw new IOException();
        return out.toByteArray();
    }

    @SuppressWarnings("deprecation") // API 26–32 need the single-argument parcelable getter.
    private String read(Intent intent,String type)throws IOException{
        if("text/plain".equals(type)){
            CharSequence text=intent.getCharSequenceExtra(Intent.EXTRA_TEXT);
            if(text==null||text.length()>50000||text.toString().trim().isEmpty())throw new IOException();
            return text.toString();
        }
        if(!("image/png".equals(type)||"image/jpeg".equals(type)||"image/webp".equals(type)))throw new IOException();
        Uri uri=android.os.Build.VERSION.SDK_INT>=33
            ? intent.getParcelableExtra(Intent.EXTRA_STREAM,Uri.class)
            : intent.getParcelableExtra(Intent.EXTRA_STREAM);
        if(uri==null||!"content".equals(uri.getScheme())||
           (intent.getFlags()&Intent.FLAG_GRANT_READ_URI_PERMISSION)==0)throw new IOException();
        try(InputStream in=getContentResolver().openInputStream(uri)){
            return Base64.encodeToString(bounded(in,LIMIT),Base64.NO_WRAP);
        }
    }

    private void display(String script,String type,String data){
        if(isFinishing()||isDestroyed())return;
        view=new WebView(this);
        view.setSaveEnabled(false);
        view.setImportantForAutofill(WebView.IMPORTANT_FOR_AUTOFILL_NO_EXCLUDE_DESCENDANTS);
        setContentView(view);
        WebSettings settings=view.getSettings();
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setBlockNetworkLoads(true);
        settings.setCacheMode(WebSettings.LOAD_NO_CACHE);
        settings.setJavaScriptEnabled(true);
        view.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r){return true;}
            @Override public void onPageFinished(WebView v,String url){
                if(!PAGE.equals(v.getUrl()))return;
                v.setWebViewClient(new WebViewClient(){
                    @Override public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest r){return true;}
                });
                v.evaluateJavascript(script+"\nwindow.sharedParts=[];",null);
                for(int i=0;i<data.length();i+=32768){
                    String part=data.substring(i,Math.min(data.length(),i+32768));
                    v.evaluateJavascript("sharedParts.push("+JSONObject.quote(part)+")",null);
                }
                v.evaluateJavascript("(()=>{try{receiveShare("+JSONObject.quote(type)+",sharedParts.join(''));return true;}finally{delete window.sharedParts}})()",
                    ok->{if(!"true".equals(ok))reject();});
            }
        });
        view.loadUrl(PAGE);
    }

    private void reject(){
        if(isDestroyed())return;
        Toast.makeText(this,"Could not open share. Try short text or a PNG, JPEG or WebP up to 8 MiB.",Toast.LENGTH_LONG).show();
        finish();
    }
    @Override protected void onDestroy(){
        if(view!=null){view.stopLoading();view.destroy();}
        super.onDestroy();
    }
}
