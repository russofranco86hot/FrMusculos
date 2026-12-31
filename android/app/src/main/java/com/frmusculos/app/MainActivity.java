package com.frmusculos.app;

import android.Manifest;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.Locale;

/** Muestra la aplicación web incluida en el APK. No tiene permiso de Internet: todo sale de los assets. */
public class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final int ELEGIR = 1, CREAR = 2;
    private WebView web;
    private TextToSpeech voz;
    private boolean vozLista;
    private String pendiente;
    private ValueCallback<Uri[]> archivos;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        FrameLayout raiz = new FrameLayout(this);
        raiz.setBackgroundColor(0xff14161a);
        web = new WebView(this);
        web.setBackgroundColor(0xff14161a);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        raiz.addView(web, new FrameLayout.LayoutParams(-1, -1));
        setContentView(raiz);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            raiz.setOnApplyWindowInsetsListener((v, w) -> {
                Insets i = w.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(i.left, i.top, i.right, i.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(100);
        web.addJavascriptInterface(new Nativo(), "Nativo");
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { return servir(r.getUrl()); }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return !HOST.equals(r.getUrl().getHost()); }
            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { recreate(); return true; }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (archivos != null) archivos.onReceiveValue(null);
                archivos = cb;
                String[] t = p.getAcceptTypes();
                String m = t != null && t.length > 0 && t[0].matches("(image|audio)/\\*") ? t[0] : "*/*";
                return lanzar(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(m)
                    .putExtra(Intent.EXTRA_ALLOW_MULTIPLE, p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE), ELEGIR);
            }
        });
        voz = new TextToSpeech(this, st -> {
            if (st != TextToSpeech.SUCCESS || voz == null) return;
            Locale l = Locale.getDefault().getLanguage().equals("es") ? Locale.getDefault() : new Locale("es", "ES");
            int r = voz.setLanguage(l);
            if (r < 0) r = voz.setLanguage(new Locale("es"));
            vozLista = r >= 0;
        });
        web.loadUrl("https://" + HOST + "/index.html");
    }

    private WebResourceResponse servir(Uri u) {
        String ruta = u.getPath();
        if (HOST.equals(u.getHost()) && ruta != null && !ruta.contains("..")) {
            try {
                WebResourceResponse r = new WebResourceResponse(tipo(ruta), null, getAssets().open("www" + ruta));
                r.setResponseHeaders(Collections.singletonMap("Cache-Control", "no-cache"));
                return r;
            } catch (IOException e) { /* no existe: 404 */ }
        }
        return new WebResourceResponse("text/plain", "utf-8", 404, "No encontrado", null, new ByteArrayInputStream(new byte[0]));
    }

    private static String tipo(String r) {
        switch (r.substring(r.lastIndexOf('.') + 1)) {
            case "html": return "text/html";
            case "js": return "text/javascript";
            case "css": return "text/css";
            case "json": return "application/json";
            case "png": return "image/png";
            case "ogg": return "audio/ogg";
            case "webp": return "image/webp";
            case "woff2": return "font/woff2";
            default: return "application/octet-stream";
        }
    }

    private boolean lanzar(Intent i, int cod) {
        try { startActivityForResult(i, cod); return true; } catch (ActivityNotFoundException e) {
            Toast.makeText(this, "No hay un gestor de archivos disponible", Toast.LENGTH_LONG).show();
            if (cod == ELEGIR) archivos = null;
            return false;
        }
    }

    @Override protected void onActivityResult(int cod, int res, Intent d) {
        Uri u = res == RESULT_OK && d != null ? d.getData() : null;
        if (cod == ELEGIR && archivos != null) {
            Uri[] l = u == null ? null : new Uri[] {u};
            if (res == RESULT_OK && d != null && d.getClipData() != null) {
                l = new Uri[d.getClipData().getItemCount()];
                for (int i = 0; i < l.length; i++) l[i] = d.getClipData().getItemAt(i).getUri();
            }
            archivos.onReceiveValue(l); archivos = null;
        }
        if (cod == CREAR && u != null && pendiente != null) {
            String m = "Copia guardada";
            try (OutputStream o = getContentResolver().openOutputStream(u, "wt")) { o.write(pendiente.getBytes(StandardCharsets.UTF_8)); }
            catch (Exception e) { m = "No se pudo guardar la copia"; }
            Toast.makeText(this, m, Toast.LENGTH_LONG).show();
        }
        if (cod == CREAR) pendiente = null;
    }

    @SuppressWarnings("deprecation")
    @Override public void onBackPressed() {
        web.evaluateJavascript("window.frmAtras?frmAtras():false", r -> { if ("false".equals(r)) moveTaskToBack(true); });
    }

    @Override protected void onPause() { super.onPause(); if (vozLista) voz.stop(); web.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); }
    @Override protected void onDestroy() {
        if (voz != null) voz.shutdown();
        voz = null; vozLista = false; web.destroy();
        super.onDestroy();
    }

    /** Funciones que usa la web (window.Nativo). */
    private class Nativo {
        @JavascriptInterface public String version() {
            try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionName; } catch (PackageManager.NameNotFoundException e) { return ""; }
        }
        @JavascriptInterface public void hablar(String t) { runOnUiThread(() -> { if (vozLista) voz.speak(t, TextToSpeech.QUEUE_FLUSH, null, "f"); }); }
        @JavascriptInterface public void copiar(String t) {
            runOnUiThread(() -> ((android.content.ClipboardManager) getSystemService(CLIPBOARD_SERVICE)).setPrimaryClip(android.content.ClipData.newPlainText("FrMúsculos", t)));
        }
        @JavascriptInterface public void tema(String color) {
            int c;
            try { c = android.graphics.Color.parseColor(color); } catch (IllegalArgumentException e) { return; }
            runOnUiThread(() -> { ((View) web.getParent()).setBackgroundColor(c); web.setBackgroundColor(c); });
        }
        @JavascriptInterface public void callar() { runOnUiThread(() -> { if (vozLista) voz.stop(); }); }
        @JavascriptInterface public void despierta(boolean si) {
            runOnUiThread(() -> { if (si) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); });
        }
        @JavascriptInterface public void avisos(boolean si, String dias, String de, String a, String libre) {
            Recordatorio.guardar(MainActivity.this, si, dias, de, a, libre);
        }
        @JavascriptInterface public void permisoAvisos() {
            runOnUiThread(() -> {
                if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED)
                    requestPermissions(new String[] {Manifest.permission.POST_NOTIFICATIONS}, 3);
            });
        }
        @JavascriptInterface public void exportar(String nombre, String texto) {
            runOnUiThread(() -> { pendiente = texto; lanzar(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json").putExtra(Intent.EXTRA_TITLE, nombre), CREAR); });
        }
    }

    @Override public void onRequestPermissionsResult(int c, String[] p, int[] r) {
        if (c == 3 && (r.length == 0 || r[0] != PackageManager.PERMISSION_GRANTED))
            Toast.makeText(this, "Sin permiso de notificaciones no podremos avisarte. Actívalo en los ajustes del móvil.", Toast.LENGTH_LONG).show();
    }
}
