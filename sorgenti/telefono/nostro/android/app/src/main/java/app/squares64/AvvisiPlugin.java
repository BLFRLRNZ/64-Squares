package app.squares64;

import android.Manifest;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.os.Build;
import android.provider.Settings;
import android.util.Log;
import android.webkit.JavascriptInterface;
import androidx.core.app.NotificationManagerCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import com.google.firebase.messaging.FirebaseMessaging;

/** Il ponte fra avvisi.js e le notifiche di Android: il permesso, l'indirizzo di questo telefono, e dove portare chi ne tocca una */
@CapacitorPlugin(name = "Avvisi", permissions = @Permission(alias = "avvisi", strings = { Manifest.permission.POST_NOTIFICATIONS }))
public class AvvisiPlugin extends Plugin {

    /** l'app, finché è davanti a chi gioca */
    static volatile AvvisiPlugin davanti;

    // dove andare appena la pagina è pronta, e se la pagina l'ha già chiesto
    private String vai = "";
    private boolean chiesto;

    @Override
    public void load() {
        vai = posto(getActivity().getIntent());
        // la pagina lo chiede subito, prima di cominciare: così chi arriva da una notifica non aspetta l'apertura (prepara.mjs)
        getBridge().getWebView().addJavascriptInterface(
            new Object() {
                @JavascriptInterface
                public String vai() {
                    return chiede();
                }
            },
            "AvvisoN"
        );
    }

    private synchronized String chiede() {
        String u = vai;
        vai = "";
        chiesto = true;
        return u;
    }

    // dove porta la notifica toccata: solo i posti dell'app. Chi la riapre dalle app recenti non ci torna un'altra volta
    private static String posto(Intent i) {
        try {
            String u = i == null || (i.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0 ? null : i.getStringExtra("vai");
            return u != null && u.matches("#[a-z]+(-[0-9a-f-]{36})?") ? u : "";
        } catch (RuntimeException e) {
            return "";
        }
    }

    @Override
    protected void handleOnNewIntent(Intent i) {
        super.handleOnNewIntent(i);
        String u = posto(i);
        if (u.isEmpty()) return;
        // se l'app era stata chiusa dal telefono, Android la riapre com'era e poi dice della notifica: la pagina non è ancora partita, e lo chiederà lei
        synchronized (this) {
            if (!chiesto) {
                vai = u;
                return;
            }
        }
        JSObject x = new JSObject();
        x.put("u", u);
        notifyListeners("vai", x, true);
    }

    @Override
    protected void handleOnResume() {
        davanti = this;
        NotificationManagerCompat.from(getContext()).cancelAll();
    }

    @Override
    protected void handleOnPause() {
        davanti = null;
    }

    void arrivata() {
        notifyListeners("arrivata", new JSObject());
    }

    private boolean permesso() {
        return NotificationManagerCompat.from(getContext()).areNotificationsEnabled();
    }

    @PluginMethod
    public void stato(PluginCall c) {
        String g = Avvisi.cassetto(getContext()).getString("gettone", "");
        JSObject r = new JSObject();
        r.put("permesso", permesso());
        r.put("indirizzo", g.isEmpty() ? "" : "fcm:" + g);
        c.resolve(r);
    }

    /** riceve i numeri di Firebase, risponde con l'indirizzo e le chiavi da dare al server. Se non si può dice perché: no (stavolta ha detto di no), permesso (le ha spente), google (non ci sono i suoi servizi), telefono */
    @PluginMethod
    public void accendi(PluginCall c) {
        if (Build.VERSION.SDK_INT >= 33 && getPermissionState("avvisi") != PermissionState.GRANTED) requestPermissionForAlias("avvisi", c, "risposta");
        else iscrivi(c);
    }

    @PermissionCallback
    private void risposta(PluginCall c) {
        iscrivi(c);
    }

    private void iscrivi(PluginCall c) {
        Context x = getContext();
        if (!permesso()) {
            String no = Build.VERSION.SDK_INT >= 33 && getPermissionState("avvisi") == PermissionState.PROMPT_WITH_RATIONALE ? "no" : "permesso";
            c.reject(no, no);
            return;
        }
        try {
            // ogni versione dell'app ha un numero suo; quella delle foto usa quello di prova
            JSObject app = c.getObject("app", new JSObject());
            String id = app.getString(x.getPackageName(), app.getString("app.squares64.prova", ""));
            Avvisi.cassetto(x).edit().putString("progetto", c.getString("progetto", "")).putString("numero", c.getString("numero", "")).putString("chiave", c.getString("chiave", "")).putString("id", id).apply();
            Avvisi.prepara(x);
            Busta b = Avvisi.busta(x);
            FirebaseMessaging.getInstance()
                .getToken()
                .addOnCompleteListener((t) -> {
                    if (!t.isSuccessful() || t.getResult() == null) {
                        String guasto = String.valueOf(t.getException());
                        Log.w("64Squares", "niente indirizzo: " + guasto);
                        c.reject(guasto, guasto.contains("MISSING_INSTANCEID_SERVICE") ? "google" : "telefono");
                        return;
                    }
                    Avvisi.cassetto(x).edit().putString("gettone", t.getResult()).apply();
                    JSObject r = new JSObject();
                    r.put("indirizzo", "fcm:" + t.getResult());
                    r.put("p", Avvisi.a64(b.pubblica));
                    r.put("a", Avvisi.a64(b.segno));
                    c.resolve(r);
                });
        } catch (Exception e) {
            Log.w("64Squares", "notifiche", e);
            c.reject(String.valueOf(e), "telefono");
        }
    }

    /** spente: l'indirizzo non vale più, e le chiavi si buttano */
    @PluginMethod
    public void spegni(PluginCall c) {
        Context x = getContext();
        NotificationManagerCompat.from(x).cancelAll();
        try {
            if (Avvisi.prepara(x)) FirebaseMessaging.getInstance().deleteToken();
        } catch (RuntimeException e) {
            Log.w("64Squares", "notifiche", e);
        }
        Avvisi.cassetto(x).edit().remove("gettone").remove("privata").remove("pubblica").remove("segno").apply();
        c.resolve();
    }

    @PluginMethod
    public void impostazioni(PluginCall c) {
        getActivity().startActivity(new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getContext().getPackageName()));
        c.resolve();
    }

    /** solo per le prove, e solo nella versione che le fa (giro.js): dà le chiavi pubbliche, e con una busta fa come se fosse arrivata */
    @PluginMethod
    public void finta(PluginCall c) {
        if ((getContext().getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) == 0) {
            c.reject("no", "no");
            return;
        }
        try {
            Busta b = Avvisi.busta(getContext());
            if (c.getString("c") != null) Avvisi.mostra(getContext(), c.getString("c"));
            JSObject r = new JSObject();
            r.put("p", Avvisi.a64(b.pubblica));
            r.put("a", Avvisi.a64(b.segno));
            c.resolve(r);
        } catch (Exception e) {
            c.reject(String.valueOf(e), "telefono");
        }
    }
}
