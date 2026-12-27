package de.gleisb1.app;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.Locale;

/** Shows the game from the APK's own assets. Nothing is ever loaded from the network. */
public class MainActivity extends Activity {
    // A secure origin is needed for the microphone. Every request to it is answered from assets.
    private static final String HOST = "gleisb1.app.local";
    private static final int MIC = 1, NOTIFY = 2, SAVE = 3, LOAD = 4, SPEAK = 5;

    private WebView web;
    private TextToSpeech tts;
    private boolean ttsReady;
    private PermissionRequest micRequest;
    private SpeechEngine speech;
    private String expected = "";
    private int expectedId;
    private String backup;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        if (state != null) backup = state.getString("backup");
        speech = new SpeechEngine(this, e -> runOnUiThread(() -> {
            if (!isDestroyed()) web.evaluateJavascript("window.onSR && onSR(" + e + ")", null);
        }));
        web = new WebView(this);
        web.setBackgroundColor(0xff0a2c3b);
        web.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(100);
        web.addJavascriptInterface(new Bridge(), "Android");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                return serve(r.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                return !HOST.equals(r.getUrl().getHost());
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(PermissionRequest r) {
                if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) {
                    r.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
                } else {
                    micRequest = r;
                    requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, MIC);
                }
            }
        });
        setContentView(web);
        web.loadUrl("https://" + HOST + "/index.html");
        tts = new TextToSpeech(this, st -> {
            if (st == TextToSpeech.SUCCESS) ttsReady = tts.setLanguage(Locale.GERMANY) >= TextToSpeech.LANG_AVAILABLE;
        });
    }

    private WebResourceResponse serve(Uri u) {
        String path = u.getPath();
        if (HOST.equals(u.getHost()) && "/rec.wav".equals(path))
            return new WebResourceResponse("audio/wav", null, 200, "OK", Collections.singletonMap("Cache-Control", "no-store"), new ByteArrayInputStream(speech.wav()));
        if (HOST.equals(u.getHost()) && path != null) {
            try {
                InputStream in = getAssets().open("www" + path);
                return new WebResourceResponse(mime(path), "utf-8", 200, "OK", Collections.singletonMap("Cache-Control", "no-cache"), in);
            } catch (IOException e) {
                // falls through to 404
            }
        }
        return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", Collections.<String, String>emptyMap(), new ByteArrayInputStream(new byte[0]));
    }

    private static String mime(String p) {
        if (p.endsWith(".html")) return "text/html";
        if (p.endsWith(".js")) return "text/javascript";
        if (p.endsWith(".css")) return "text/css";
        if (p.endsWith(".woff2")) return "font/woff2";
        if (p.endsWith(".ogg")) return "audio/ogg";
        return "application/octet-stream";
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] perms, int[] res) {
        boolean ok = res.length > 0 && res[0] == PackageManager.PERMISSION_GRANTED;
        if (code == MIC && micRequest != null) {
            if (ok) micRequest.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
            else micRequest.deny();
            micRequest = null;
        } else if (code == SPEAK) {
            if (ok) speech.start(expected, expectedId);
            else web.evaluateJavascript("window.onSR && onSR({t:'denied'})", null);
        } else if (code == NOTIFY && !ok) {
            Toast.makeText(this, "Allow notifications in the phone settings to get reminders.", Toast.LENGTH_LONG).show();
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        out.putString("backup", backup);
    }

    @Override
    protected void onActivityResult(int code, int result, Intent data) {
        if (result != RESULT_OK || data == null || data.getData() == null) return;
        try {
            if (code == SAVE && backup != null) {
                try (OutputStream o = getContentResolver().openOutputStream(data.getData(), "wt")) {
                    o.write(backup.getBytes(StandardCharsets.UTF_8));
                }
                Toast.makeText(this, "Backup saved", Toast.LENGTH_SHORT).show();
            } else if (code == LOAD) {
                ByteArrayOutputStream b = new ByteArrayOutputStream();
                try (InputStream in = getContentResolver().openInputStream(data.getData())) {
                    byte[] buf = new byte[8192];
                    for (int n; (n = in.read(buf)) > 0 && b.size() < 5_000_000; ) b.write(buf, 0, n);
                }
                web.evaluateJavascript("onBackup(" + JSONObject.quote(b.toString("UTF-8")) + ")", null);
            }
        } catch (IOException | RuntimeException e) {
            Toast.makeText(this, "The file could not be opened.", Toast.LENGTH_LONG).show();
        }
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("window.onBack ? onBack() : false", v -> {
            if (!"true".equals(v)) finish();
        });
    }

    @Override
    protected void onPause() {
        super.onPause();
        speech.stop();
        web.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
    }

    @Override
    protected void onDestroy() {
        tts.shutdown();
        speech.close();
        web.destroy();
        super.onDestroy();
    }

    /** Called from JavaScript, on a background thread. */
    private class Bridge {
        @JavascriptInterface
        public void speak(String text, float rate, boolean english) {
            if (!ttsReady) return;
            tts.setLanguage(english ? Locale.US : Locale.GERMANY);
            tts.setSpeechRate(rate);
            tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "b1");
        }

        @JavascriptInterface
        public void stopSpeaking() {
            if (ttsReady) tts.stop();
        }

        /** Loads the offline speech model. Answers through onSR({t: "ready" | "fail"}). */
        @JavascriptInterface
        public void srPrepare() {
            speech.prepare();
        }

        /** expected: JSON list of sentences the learner should say, or "" for free talking. */
        @JavascriptInterface
        public void srStart(String json, int id) {
            runOnUiThread(() -> {
                expected = json;
                expectedId = id;
                if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) speech.start(json, id);
                else requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, SPEAK);
            });
        }

        @JavascriptInterface
        public void srStop() {
            speech.stop();
        }

        @JavascriptInterface
        public void keepAwake(boolean on) {
            runOnUiThread(() -> {
                if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            });
        }

        @JavascriptInterface
        public void setReminder(boolean on, int hour, int minute) {
            ReminderReceiver.save(MainActivity.this, on, hour, minute);
            if (on && Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED)
                runOnUiThread(() -> requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, NOTIFY));
        }

        @JavascriptInterface
        public void saveBackup(String json) {
            runOnUiThread(() -> {
                backup = json;
                open(new Intent(Intent.ACTION_CREATE_DOCUMENT).setType("application/json").putExtra(Intent.EXTRA_TITLE, "gleis-b1-backup.json"), SAVE);
            });
        }

        @JavascriptInterface
        public void loadBackup() {
            runOnUiThread(() -> open(new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("*/*"), LOAD));
        }

        private void open(Intent i, int code) {
            try {
                startActivityForResult(i.addCategory(Intent.CATEGORY_OPENABLE), code);
            } catch (RuntimeException e) {
                Toast.makeText(MainActivity.this, "No file app found on this phone.", Toast.LENGTH_LONG).show();
            }
        }
    }
}
