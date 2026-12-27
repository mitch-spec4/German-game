package de.gleisb1.app;

import android.content.Context;
import android.content.res.AssetManager;
import android.media.AudioFormat;
import android.media.AudioRecord;
import android.media.MediaRecorder;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;
import org.vosk.Model;
import org.vosk.Recognizer;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.util.concurrent.atomic.AtomicBoolean;

/**
 * Listens to the learner with a speech model that lies inside the APK. Audio never leaves the phone.
 * A free recognizer writes down what it understood while the learner speaks. Afterwards one that only
 * knows the expected sentence listens again and tells whether a word was at least close.
 */
class SpeechEngine {
    interface Listener { void onSpeech(JSONObject event); }

    private static final String ASSET = "model-de";
    private static final int RATE = 16000, MAX_SECONDS = 300;

    private final Context ctx;
    private final Listener out;
    private Model model;
    private boolean loading, closed;
    private AtomicBoolean on = new AtomicBoolean();
    private Thread worker;
    private volatile byte[] pcm = new byte[0];

    SpeechEngine(Context c, Listener l) {
        ctx = c.getApplicationContext();
        out = l;
    }

    private void send(Object... kv) {
        JSONObject o = new JSONObject();
        try {
            for (int i = 0; i < kv.length; i += 2) o.put((String) kv[i], kv[i + 1]);
        } catch (JSONException e) {
            return;
        }
        out.onSpeech(o);
    }

    synchronized void prepare() {
        if (model != null) { send("t", "ready"); return; }
        if (loading) return;
        loading = true;
        new Thread(() -> {
            Model m = null;
            String why = "";
            try {
                m = new Model(unpack().getAbsolutePath());
            } catch (IOException | RuntimeException | LinkageError e) {
                why = String.valueOf(e);
            }
            synchronized (this) {
                loading = false;
                if (closed) { if (m != null) m.close(); return; }
                model = m;
            }
            if (m != null) send("t", "ready"); else send("t", "fail", "why", why);
        }, "speech-model").start();
    }

    /** The native library needs real files, so the model is copied out of the APK once. */
    private File unpack() throws IOException {
        File dir = new File(ctx.getNoBackupFilesDir(), ASSET), done = new File(dir, "ok-1");
        if (done.exists()) return dir;
        copy(ctx.getAssets(), ASSET, dir);
        if (!done.createNewFile()) throw new IOException("marker");
        return dir;
    }

    private static void copy(AssetManager am, String from, File to) throws IOException {
        String[] kids = am.list(from);
        if (kids != null && kids.length > 0) {
            if (!to.isDirectory() && !to.mkdirs()) throw new IOException("mkdir " + to);
            for (String k : kids) copy(am, from + "/" + k, new File(to, k));
            return;
        }
        try (InputStream in = am.open(from); OutputStream o = new FileOutputStream(to)) {
            byte[] buf = new byte[1 << 16];
            for (int n; (n = in.read(buf)) > 0; ) o.write(buf, 0, n);
        }
    }

    /** expected: JSON list of sentences, or "" for free talking. Every event carries the id. */
    synchronized void start(String expected, int id) {
        if (model == null) { send("t", "error", "id", id, "why", "no model"); return; }
        on.set(false);
        AtomicBoolean mine = on = new AtomicBoolean(true);
        Thread before = worker;
        worker = new Thread(() -> {
            try {
                if (before != null) before.join();
            } catch (InterruptedException e) {
                return;
            }
            listen(expected, id, mine);
        }, "speech-listen");
        worker.start();
    }

    synchronized void stop() { on.set(false); }

    synchronized void close() {
        closed = true;
        on.set(false);
        // A running thread still uses the model; it is then freed with the process.
        if (model != null && (worker == null || !worker.isAlive())) model.close();
        model = null;
    }

    private void listen(String expected, int id, AtomicBoolean go) {
        Model m;
        synchronized (this) { m = model; }
        if (m == null) return;
        AudioRecord mic = null;
        Recognizer free = null, strict = null;
        ByteArrayOutputStream all = new ByteArrayOutputStream();
        JSONArray words = new JSONArray(), near = new JSONArray();
        boolean sentence = !expected.isEmpty();
        String error = null;
        try {
            free = new Recognizer(m, RATE);
            free.setWords(true);
            int min = AudioRecord.getMinBufferSize(RATE, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT);
            // ten seconds of buffer, so that a slow phone loses nothing
            mic = new AudioRecord(MediaRecorder.AudioSource.VOICE_RECOGNITION, RATE, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT, Math.max(min, RATE * 20));
            if (mic.getState() != AudioRecord.STATE_INITIALIZED) throw new IOException("microphone busy");
            mic.startRecording();
            send("t", "start", "id", id);
            byte[] buf = new byte[RATE / 10 * 2];
            StringBuilder text = new StringBuilder();
            String last = "";
            int changed = 0;
            while (go.get() && all.size() < MAX_SECONDS * RATE * 2) {
                int n = mic.read(buf, 0, buf.length);
                if (n < 0) throw new IOException("read " + n);
                if (n == 0) continue;
                all.write(buf, 0, n);
                String part = "";
                if (free.acceptWaveForm(buf, n)) text.append(add(words, free.getResult())).append(' ');
                else part = new JSONObject(free.getPartialResult()).optString("partial");
                String now = (text + part).trim();
                if (!now.equals(last)) { last = now; changed = all.size(); }
                send("t", "part", "id", id, "text", now, "level", level(buf, n));
                // one sentence ends by itself: 2.2 s after the last word, or after 9 s of nothing
                if (sentence && all.size() - changed > RATE * 2 * (last.isEmpty() ? 9 : 2.2)) break;
            }
            mic.stop();
            add(words, free.getFinalResult());
            pcm = all.toByteArray();
            if (sentence) {
                strict = new Recognizer(m, RATE, expected);
                strict.setWords(true);
                for (int i = 0; i < pcm.length; i += buf.length) {
                    int n = Math.min(buf.length, pcm.length - i);
                    System.arraycopy(pcm, i, buf, 0, n);
                    if (strict.acceptWaveForm(buf, n)) add(near, strict.getResult());
                }
                add(near, strict.getFinalResult());
            }
        } catch (IOException | JSONException | RuntimeException e) {
            error = String.valueOf(e);
        } finally {
            if (mic != null) mic.release();
            if (free != null) free.close();
            if (strict != null) strict.close();
        }
        if (error != null) send("t", "error", "id", id, "why", error);
        else send("t", "final", "id", id, "words", words, "near", near, "ms", all.size() / (RATE * 2 / 1000));
    }

    private static String add(JSONArray to, String json) throws JSONException {
        JSONObject o = new JSONObject(json);
        JSONArray r = o.optJSONArray("result");
        for (int i = 0; r != null && i < r.length(); i++) to.put(r.getJSONObject(i).getString("word"));
        return o.optString("text");
    }

    private static double level(byte[] b, int n) {
        double sum = 0;
        for (int i = 0; i + 1 < n; i += 2) {
            int v = (short) ((b[i] & 0xff) | b[i + 1] << 8);
            sum += (double) v * v;
        }
        return Math.min(1, Math.sqrt(sum / Math.max(1, n / 2)) / 4000);
    }

    /** The last recording as a WAV file, so the learner can hear it. */
    byte[] wav() {
        byte[] d = pcm;
        ByteBuffer h = ByteBuffer.allocate(44 + d.length).order(ByteOrder.LITTLE_ENDIAN);
        h.put(new byte[]{'R', 'I', 'F', 'F'}).putInt(36 + d.length).put(new byte[]{'W', 'A', 'V', 'E', 'f', 'm', 't', ' '});
        h.putInt(16).putShort((short) 1).putShort((short) 1).putInt(RATE).putInt(RATE * 2).putShort((short) 2).putShort((short) 16);
        return h.put(new byte[]{'d', 'a', 't', 'a'}).putInt(d.length).put(d).array();
    }
}
