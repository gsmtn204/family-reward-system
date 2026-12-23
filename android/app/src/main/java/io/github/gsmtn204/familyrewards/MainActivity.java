package io.github.gsmtn204.familyrewards;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.print.PrintAttributes;
import android.print.PrintManager;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.JsResult;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import java.io.File;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;

/** Shows the web app from the APK and supplies what a WebView lacks: file pickers, saving and printing. */
public class MainActivity extends Activity {
    private static final String HOME = "file:///android_asset/index.html";
    private static final int PICK = 1;
    private static final int SAVE = 2;
    /** Closes the topmost open dialog or menu; answers whether there was one. */
    private static final String CLOSE_TOP =
        "(() => { const d = document.querySelector('dialog[open], details[open]');"
            + " if (!d) return false; if (d.close) d.close(); else d.open = false; return true; })()";

    private final long started = SystemClock.elapsedRealtime();
    private WebView web;
    private ValueCallback<Uri[]> picked;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.desk));
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.addJavascriptInterface(new Bridge(), "AndroidApp");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return !HOME.equals(request.getUrl().toString());
            }

            @Override
            public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                // Android may stop the page's process when memory is short; start again from the saved data.
                // If it stops right after starting, close instead of trying forever.
                if (SystemClock.elapsedRealtime() - started > 60_000) recreate();
                else finish();
                return true;
            }
        });
        web.setWebChromeClient(new Chrome());

        FrameLayout root = new FrameLayout(this);
        root.addView(web);
        if (Build.VERSION.SDK_INT >= 35) {
            // From Android 15 apps draw behind the system bars, so keep the page clear of them.
            root.setOnApplyWindowInsetsListener((v, insets) -> {
                android.graphics.Insets i = insets.getInsets(
                    WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(i.left, i.top, i.right, i.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        setContentView(root);
        web.loadUrl(HOME);
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        web.evaluateJavascript(CLOSE_TOP, closed -> { if (!"true".equals(closed)) moveTaskToBack(true); });
    }

    @Override
    protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }

    private boolean start(Intent intent, int code) {
        try {
            startActivityForResult(intent, code);
            return true;
        } catch (ActivityNotFoundException e) {
            toast(R.string.no_app);
            return false;
        }
    }

    private void toast(int text) {
        Toast.makeText(this, text, Toast.LENGTH_SHORT).show();
    }

    /** The file being saved waits on disk, because Android may stop the app while the picker is open. */
    private File pending() {
        return new File(getCacheDir(), "pending");
    }

    @Override
    protected void onActivityResult(int code, int result, Intent data) {
        Uri uri = result == RESULT_OK && data != null ? data.getData() : null;
        if (code == PICK && picked != null) {
            picked.onReceiveValue(uri == null ? null : new Uri[] {uri});
            picked = null;
        } else if (code == SAVE) {
            if (uri != null) {
                try (OutputStream out = getContentResolver().openOutputStream(uri, "wt")) {
                    Files.copy(pending().toPath(), out);
                    toast(R.string.saved);
                } catch (IOException | RuntimeException e) {
                    toast(R.string.not_saved);
                }
            }
            pending().delete();
        }
    }

    private class Chrome extends WebChromeClient {
        @Override
        public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
            if (picked != null) picked.onReceiveValue(null);
            picked = callback;
            String[] accept = params.getAcceptTypes();
            boolean image = accept.length > 0 && accept[0].startsWith("image/");
            // File managers often do not know the JSON type, so backups are chosen from all files.
            Intent intent = new Intent(image ? Intent.ACTION_GET_CONTENT : Intent.ACTION_OPEN_DOCUMENT)
                .addCategory(Intent.CATEGORY_OPENABLE).setType(image ? "image/*" : "*/*");
            if (!start(intent, PICK)) {
                picked = null;
                return false;
            }
            return true;
        }

        @Override
        public boolean onJsConfirm(WebView view, String url, String message, JsResult result) {
            // Same as the default dialog, without "The page at file:// says".
            new AlertDialog.Builder(MainActivity.this)
                .setMessage(message)
                .setPositiveButton(android.R.string.ok, (d, w) -> result.confirm())
                .setNegativeButton(android.R.string.cancel, (d, w) -> result.cancel())
                .setOnCancelListener(d -> result.cancel())
                .show();
            return true;
        }
    }

    /** Called by app.js. Only the pages inside the APK can load here, so nothing else can reach it. */
    private class Bridge {
        @JavascriptInterface
        public void save(String name, String type, String text) {
            try {
                Files.write(pending().toPath(), text.getBytes(StandardCharsets.UTF_8));
            } catch (IOException e) {
                runOnUiThread(() -> toast(R.string.not_saved));
                return;
            }
            Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT)
                .addCategory(Intent.CATEGORY_OPENABLE).setType(type).putExtra(Intent.EXTRA_TITLE, name);
            runOnUiThread(() -> start(intent, SAVE));
        }

        @JavascriptInterface
        public void print() {
            runOnUiThread(() -> {
                String name = getString(R.string.app_name);
                ((PrintManager) getSystemService(Context.PRINT_SERVICE))
                    .print(name, web.createPrintDocumentAdapter(name), new PrintAttributes.Builder().build());
            });
        }
    }
}
