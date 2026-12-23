package org.trustlens.localshare;

import android.app.Activity;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Matrix;
import android.media.ExifInterface;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.util.Base64;
import android.view.WindowInsets;
import android.view.PixelCopy;
import android.speech.tts.*;
import org.json.JSONArray;
import android.webkit.*;
import android.widget.Toast;
import android.widget.FrameLayout;
import java.io.*;
import org.json.JSONObject;

public final class ShareActivity extends Activity {
    private WebView view;
    private static final int SOURCE=40*1024*1024, SIDE=3000;
    private static final String[] TYPES={"image/png","image/jpeg","image/webp","image/heic","image/heif","image/avif"};
    private static final String PAGE="file:///android_asset/check.html#check";
    private static final int LIMIT=8*1024*1024;

    @Override public void onCreate(Bundle state){
        super.onCreate(state);
        initSpeech();
        accept(getIntent());
    }

    private int generation;
    private boolean pageReady;
    private String[] pendingShare;
    @Override protected void onNewIntent(Intent incoming){
        super.onNewIntent(incoming);
        if(!Intent.ACTION_MAIN.equals(incoming.getAction()))accept(incoming);
    }
    private int resetShare(){
        pendingShare=null;
        if(pageReady&&!PAGE.equals(view.getUrl())){
            pageReady=false;
            setContentView(new FrameLayout(this));
            view.destroy();view=null;
        }
        if(pageReady)view.evaluateJavascript("document.getElementById('photo')?.dispatchEvent(new Event('share-reset'))",null);
        return ++generation;
    }
    private void accept(Intent incoming){
        final int request=resetShare();
        final Intent input=Intent.ACTION_PROCESS_TEXT.equals(incoming.getAction())
            ? new Intent(Intent.ACTION_SEND).setType("text/plain")
                .putExtra(Intent.EXTRA_TEXT,incoming.getCharSequenceExtra(Intent.EXTRA_PROCESS_TEXT))
            : incoming;
        setIntent(new Intent());
        boolean share=Intent.ACTION_SEND.equals(input.getAction());
        if(!share&&!Intent.ACTION_MAIN.equals(input.getAction())){finish();return;}
        new Thread(()->{
            try{
                String[] received=share?read(input,mime(input)):new String[2];
                String script;
                try(InputStream in=getAssets().open("receive.js")){
                    script=new String(bounded(in,16384),"UTF-8");
                }
                runOnUiThread(()->{
                    if(request!=generation||isDestroyed()||isFinishing())return;
                    pendingShare=received;
                    if(view==null)display(script);
                    else if(pageReady)flushShare();
                });
            }catch(Exception|OutOfMemoryError e){runOnUiThread(()->{if(request==generation)reject();});}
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

    @SuppressWarnings("deprecation")
    private Uri stream(Intent intent)throws IOException{
        Uri uri=android.os.Build.VERSION.SDK_INT>=33
            ? intent.getParcelableExtra(Intent.EXTRA_STREAM,Uri.class)
            : intent.getParcelableExtra(Intent.EXTRA_STREAM);
        if(uri==null&&intent.getClipData()!=null)uri=intent.getClipData().getItemAt(0).getUri();
        checkUri(intent,uri);
        return uri;
    }
    private void checkUri(Intent intent,Uri uri)throws IOException{
        if(uri==null||!"content".equals(uri.getScheme())||
           (intent.getFlags()&Intent.FLAG_GRANT_READ_URI_PERMISSION)==0)throw new IOException();
    }
    private String mime(Intent intent)throws IOException{
        String type=intent.getType();
        return "image/*".equals(type)?getContentResolver().getType(stream(intent)):type;
    }
    private String[] read(Intent intent,String type)throws IOException{
        if("text/plain".equals(type)){
            CharSequence text=intent.getCharSequenceExtra(Intent.EXTRA_TEXT);
            if(text==null&&intent.getClipData()!=null)text=intent.getClipData().getItemAt(0).getText();
            if(text==null||text.length()>50000||text.toString().trim().isEmpty())throw new IOException();
            return new String[]{type,text.toString()};
        }
        if(!java.util.Arrays.asList(TYPES).contains(type))throw new IOException();
        String[] photo=picture(stream(intent));
        return photo;
    }

    private String[] picture(Uri uri)throws IOException{
        byte[] bytes;
        try(InputStream in=getContentResolver().openInputStream(uri)){
            if(in==null)throw new IOException();
            bytes=bounded(in,SOURCE);
        }
        BitmapFactory.Options bounds=new BitmapFactory.Options();
        bounds.inJustDecodeBounds=true;
        BitmapFactory.decodeByteArray(bytes,0,bytes.length,bounds);
        if(Math.min(bounds.outWidth,bounds.outHeight)<24||(long)bounds.outWidth*bounds.outHeight>120000000L)throw new IOException();
        String mime=bounds.outMimeType==null?"":bounds.outMimeType;
        if(!java.util.Arrays.asList(TYPES).contains(mime))throw new IOException();
        boolean web="image/png".equals(mime)||"image/jpeg".equals(mime)||"image/webp".equals(mime);
        if(web&&bytes.length<=LIMIT&&(long)bounds.outWidth*bounds.outHeight<=16000000L&&bounds.outHeight<=12000)
            return new String[]{mime,Base64.encodeToString(bytes,Base64.NO_WRAP)};
        int orientation=ExifInterface.ORIENTATION_NORMAL;
        try{
            orientation=new ExifInterface(new ByteArrayInputStream(bytes))
                .getAttributeInt(ExifInterface.TAG_ORIENTATION,ExifInterface.ORIENTATION_NORMAL);
        }catch(IOException|RuntimeException unknown){/* Keep the stored orientation. */}
        BitmapFactory.Options decode=new BitmapFactory.Options();
        decode.inSampleSize=1;
        while(Math.max(bounds.outWidth,bounds.outHeight)/decode.inSampleSize>SIDE)decode.inSampleSize*=2;
        Bitmap source=BitmapFactory.decodeByteArray(bytes,0,bytes.length,decode);
        bytes=null;
        if(source==null)throw new IOException();
        float scale=Math.min(1f,(float)SIDE/Math.max(source.getWidth(),source.getHeight()));
        Matrix m=new Matrix();
        m.postScale(scale,scale);
        switch(orientation){
            case ExifInterface.ORIENTATION_FLIP_HORIZONTAL: m.postScale(-1,1); break;
            case ExifInterface.ORIENTATION_ROTATE_180: m.postRotate(180); break;
            case ExifInterface.ORIENTATION_FLIP_VERTICAL: m.postScale(1,-1); break;
            case ExifInterface.ORIENTATION_TRANSPOSE: m.postRotate(90); m.postScale(-1,1); break;
            case ExifInterface.ORIENTATION_ROTATE_90: m.postRotate(90); break;
            case ExifInterface.ORIENTATION_TRANSVERSE: m.postRotate(270); m.postScale(-1,1); break;
            case ExifInterface.ORIENTATION_ROTATE_270: m.postRotate(270); break;
            default: break;
        }
        Bitmap upright=Bitmap.createBitmap(source,0,0,source.getWidth(),source.getHeight(),m,true);
        if(upright!=source)source.recycle();
        ByteArrayOutputStream jpeg=new ByteArrayOutputStream();
        try{
            if(!upright.compress(Bitmap.CompressFormat.JPEG,92,jpeg)||jpeg.size()>LIMIT)throw new IOException();
        }finally{upright.recycle();}
        return new String[]{"image/jpeg",Base64.encodeToString(jpeg.toByteArray(),Base64.NO_WRAP)};
    }

    private void display(String script){
        if(isFinishing()||isDestroyed())return;
        view=new WebView(this);
        view.setSaveEnabled(false);
        view.setImportantForAutofill(WebView.IMPORTANT_FOR_AUTOFILL_NO_EXCLUDE_DESCENDANTS);
        // WebView scrolls content under its own padding. Reserve the insets on its parent.
        FrameLayout frame=new FrameLayout(this);
        frame.addView(view);
        if(android.os.Build.VERSION.SDK_INT>=35)frame.setOnApplyWindowInsetsListener((v,insets)->{
            android.graphics.Insets bars=insets.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
            v.setPadding(bars.left,bars.top,bars.right,bars.bottom);
            return WindowInsets.CONSUMED;
        });
        setContentView(frame);
        WebSettings settings=view.getSettings();
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setBlockNetworkLoads(true);
        settings.setCacheMode(WebSettings.LOAD_NO_CACHE);
        settings.setJavaScriptEnabled(true);
        installClients(script);
    }
    private static boolean local(String url){
        return url!=null && "file:///android_asset/check.html".equals(url.split("#",2)[0]);
    }

    private TextToSpeech speech;
    private boolean ready;
    private void refresh(){
        if(view!=null&&!isDestroyed()&&local(view.getUrl()))
            view.evaluateJavascript("window.TrustLensAccess?.listVoices()",null);
    }
    private void initSpeech(){
        speech=new TextToSpeech(this,status->getWindow().getDecorView().post(()->{
            if(isDestroyed()||status!=TextToSpeech.SUCCESS)return;
            ready=true;
            speech.setOnUtteranceProgressListener(new UtteranceProgressListener(){
                public void onStart(String id){progress(id,-1,0);}
                @Override public void onRangeStart(String id,int start,int end,int frame){
                    progress(id,start,end);
                }
                private void progress(String id,int start,int end){
                    runOnUiThread(()->{
                        if(!isDestroyed()&&view!=null&&local(view.getUrl()))
                            view.evaluateJavascript("window.TrustLensNative?.progress("+JSONObject.quote(id)+","+start+","+end+")",null);
                    });
                }
                public void onDone(String id){complete(id,true);}
                public void onError(String id){complete(id,false);}
                private void complete(String id,boolean ok){
                    runOnUiThread(()->{
                        if(!isDestroyed()&&view!=null&&local(view.getUrl()))
                            view.evaluateJavascript("window.TrustLensNative?.finish("+JSONObject.quote(id)+","+ok+")",null);
                    });
                }
            });
            refresh();
        }));
    }
    private Bitmap capture;
    private void clearCapture(){
        if(capture!=null)capture.recycle();
        capture=null;
    }
    private void screenshotError(){
        clearCapture();
        if(!isDestroyed())Toast.makeText(this,"Could not save screenshot.",Toast.LENGTH_LONG).show();
    }
    private void screenshot(){
        if(capture!=null||isDestroyed()||!local(view.getUrl()))return;
        int[] pos=new int[2];view.getLocationInWindow(pos);
        int w=view.getWidth(),h=view.getHeight();
        try{
            if((long)w*h>12000000L)throw new IllegalArgumentException();
            capture=Bitmap.createBitmap(w,h,Bitmap.Config.ARGB_8888);
            android.graphics.Rect rect=new android.graphics.Rect(pos[0],pos[1],pos[0]+w,pos[1]+h);
            PixelCopy.request(getWindow(),rect,capture,result->{
                if(isDestroyed()||isFinishing()){clearCapture();return;}
                if(result!=PixelCopy.SUCCESS){screenshotError();return;}
                Intent save=new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType("image/png").putExtra(Intent.EXTRA_LOCAL_ONLY,true)
                    .putExtra(Intent.EXTRA_TITLE,"TrustLens-"+System.currentTimeMillis()+".png");
                try{startActivityForResult(save,2);}catch(RuntimeException e){screenshotError();}
            },view.getHandler());
        }catch(RuntimeException|OutOfMemoryError e){screenshotError();}
    }
    private String command(String op,String payload)throws Exception{
        if("trustlens.screenshot".equals(op)){view.post(this::screenshot);return "ok";}
        if("trustlens.print".equals(op)){
            view.post(()->{
                if(isDestroyed()||!local(view.getUrl()))return;
                android.print.PrintManager printer=(android.print.PrintManager)getSystemService(PRINT_SERVICE);
                if(printer!=null)printer.print("TrustLens summary",view.createPrintDocumentAdapter("TrustLens summary"),null);
            });
            return "ok";
        }
        if("trustlens.install".equals(op)){
            try{startActivity(new Intent(TextToSpeech.Engine.ACTION_INSTALL_TTS_DATA));}
            catch(android.content.ActivityNotFoundException e){
                startActivity(new Intent(android.provider.Settings.ACTION_ACCESSIBILITY_SETTINGS));
            }
            return "ok";
        }
        if("trustlens.stop".equals(op)){if(ready)speech.stop();return "ok";}
        if(!ready)return "";
        boolean list="trustlens.voices".equals(op);
        if(!list&&!"trustlens.speak".equals(op))return "";
        JSONObject req=list?null:new JSONObject(payload);
        JSONArray voices=new JSONArray();
        for(Voice v:speech.getVoices()){
            if(v.isNetworkConnectionRequired()||v.getFeatures().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED))continue;
            if(list){
                voices.put(new JSONObject().put("name",v.getName()).put("lang",v.getLocale().toLanguageTag()).put("localService",true));
            }else if(v.getName().equals(req.getString("name"))){
                if(speech.setVoice(v)!=TextToSpeech.SUCCESS)return "";
                speech.setSpeechRate((float)req.getDouble("rate"));
                return speech.speak(req.getString("text"),TextToSpeech.QUEUE_FLUSH,null,req.getString("id"))==TextToSpeech.SUCCESS?"ok":"";
            }
        }
        return list?voices.toString():"";
    }
    @Override public void onBackPressed(){
        if(view!=null&&view.canGoBack()){view.goBack();return;}
        super.onBackPressed();
    }
    @Override protected void onResume(){super.onResume();refresh();}

    private void installClients(String script){
        view.setWebChromeClient(new WebChromeClient(){
            @Override public boolean onJsPrompt(WebView v,String url,String op,String value,JsPromptResult result){
                String reply="";
                if(local(url)&&local(v.getUrl())){
                    try{reply=command(op,value);}catch(Exception ignored){}
                }
                result.confirm(reply);
                return true;
            }
            @Override public boolean onShowFileChooser(WebView v,ValueCallback<Uri[]> callback,FileChooserParams params){
                // Keep content:// access disabled in WebView. Reuse the bounded share reader.
                callback.onReceiveValue(null);
                if(local(v.getUrl())){
                    Intent pick=new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                        .setType("image/*").putExtra(Intent.EXTRA_MIME_TYPES,TYPES).putExtra(Intent.EXTRA_LOCAL_ONLY,true);
                    try{startActivityForResult(pick,1);}catch(android.content.ActivityNotFoundException e){reject();}
                }
                return true;
            }
        });
        view.setWebViewClient(new WebViewClient(){
            boolean loaded;
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r){return !local(r.getUrl().toString());}
            @Override public void onPageFinished(WebView v,String url){
                if(v!=view||loaded||!local(v.getUrl()))return;
                loaded=true;
                v.evaluateJavascript(script,null);
                pageReady=true;flushShare();
            }
        });
        view.loadUrl(PAGE);
    }

    private void flushShare(){
        String[] next=pendingShare;
        pendingShare=null;
        if(next!=null&&next[1]!=null)deliver(next[0],next[1]);
    }

    private void deliver(String type,String data){
        final int request=generation;
        if(isDestroyed()||isFinishing()||!local(view.getUrl()))return;
        view.evaluateJavascript("window.sharedParts=[];",null);
        for(int i=0;i<data.length();i+=32768){
            String part=data.substring(i,Math.min(data.length(),i+32768));
            view.evaluateJavascript("sharedParts.push("+JSONObject.quote(part)+")",null);
        }
        view.evaluateJavascript("(()=>{try{receiveShare("+JSONObject.quote(type)+",sharedParts.join(''));return true;}finally{delete window.sharedParts}})()",
            ok->{if(request==generation&&!"true".equals(ok))reject();});
    }
    @Override protected void onActivityResult(int request,int result,Intent picked){
        super.onActivityResult(request,result,picked);
        if(request==2){
            if(result!=RESULT_OK){clearCapture();return;}
            Uri uri=picked==null?null:picked.getData();
            if(capture==null||uri==null||!"content".equals(uri.getScheme())){screenshotError();return;}
            Bitmap image=capture;capture=null;
            new Thread(()->{
                boolean saved=false;
                try(OutputStream out=getContentResolver().openOutputStream(uri,"wt")){
                    saved=out!=null&&image.compress(Bitmap.CompressFormat.PNG,100,out);
                }catch(IOException|RuntimeException|OutOfMemoryError e){saved=false;}
                finally{image.recycle();}
                String message=saved?"Screenshot saved.":"Could not save screenshot.";
                runOnUiThread(()->{if(!isDestroyed())Toast.makeText(this,message,Toast.LENGTH_SHORT).show();});
            }).start();
            return;
        }
        if(request!=1||result!=RESULT_OK||picked==null)return;
        final int selected=resetShare();
        new Thread(()->{
            try{
                Uri uri=picked.getData();
                checkUri(picked,uri);
                String[] photo=picture(uri);
                runOnUiThread(()->{if(selected==generation)deliver(photo[0],photo[1]);});
            }catch(Exception|OutOfMemoryError e){runOnUiThread(()->{if(selected==generation)reject();});}
        }).start();
    }
    private void reject(){
        if(isDestroyed())return;
        Toast.makeText(this,"Could not open share. Try short text or a screenshot or supported photo up to 40 MiB.",Toast.LENGTH_LONG).show();
        if(view==null)finish();
    }
    @Override protected void onDestroy(){
        if(speech!=null){speech.stop();speech.shutdown();}
        if(view!=null){view.stopLoading();view.destroy();}
        super.onDestroy();
    }
}
