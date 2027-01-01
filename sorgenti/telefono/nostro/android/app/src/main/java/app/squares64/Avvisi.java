package app.squares64;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.util.Log;
import androidx.annotation.NonNull;
import androidx.core.app.NotificationCompat;
import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;
import com.google.firebase.messaging.FirebaseMessagingService;
import com.google.firebase.messaging.RemoteMessage;
import java.security.GeneralSecurityException;
import java.util.Base64;
import org.json.JSONObject;

/** Le notifiche che arrivano con l'app chiusa. Le porta Firebase, ma dentro c'è una busta che si apre solo qui (Busta.java). Si accendono e si spengono da AvvisiPlugin.java, e ne parla avvisi.js */
public class Avvisi extends FirebaseMessagingService {

    // le chiavi di questo telefono e i numeri di Firebase. Nel backup non vanno (xml/copia.xml): su un altro telefono non servirebbero
    static SharedPreferences cassetto(Context x) {
        return x.getSharedPreferences("avvisi", Context.MODE_PRIVATE);
    }

    /** i numeri del progetto Firebase li dà il server, la prima volta che si accendono le notifiche, e restano qui: così Firebase parte anche quando l'app è chiusa e arriva un avviso (Casa.java) */
    static boolean prepara(Context x) {
        SharedPreferences s = cassetto(x);
        String id = s.getString("id", "");
        if (id.isEmpty()) return false;
        if (!FirebaseApp.getApps(x).isEmpty()) {
            if (id.equals(FirebaseApp.getInstance().getOptions().getApplicationId())) return true;
            FirebaseApp.getInstance().delete();
        }
        FirebaseApp.initializeApp(
            x,
            new FirebaseOptions.Builder()
                .setProjectId(s.getString("progetto", ""))
                .setGcmSenderId(s.getString("numero", ""))
                .setApiKey(s.getString("chiave", ""))
                .setApplicationId(id)
                .build()
        );
        return true;
    }

    /** le chiavi di questo telefono: nascono la prima volta che servono */
    static synchronized Busta busta(Context x) throws GeneralSecurityException {
        SharedPreferences s = cassetto(x);
        if (s.contains("privata")) return new Busta(da64(s.getString("privata", "")), da64(s.getString("pubblica", "")), da64(s.getString("segno", "")));
        Busta b = Busta.nuova();
        s.edit().putString("privata", a64(b.privata)).putString("pubblica", a64(b.pubblica)).putString("segno", a64(b.segno)).apply();
        return b;
    }

    static String a64(byte[] b) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(b);
    }

    static byte[] da64(String t) {
        return Base64.getUrlDecoder().decode(t);
    }

    @Override
    public void onMessageReceived(@NonNull RemoteMessage m) {
        String c = m.getData().get("c");
        if (c == null) return;
        // con l'app davanti la notifica non serve: la pagina va a vedere che cosa c'è di nuovo, e lo dice lei
        AvvisiPlugin p = AvvisiPlugin.davanti;
        if (p != null) p.arrivata();
        else mostra(this, c);
    }

    // l'indirizzo di questo telefono è cambiato: al server lo dice la pagina, la prima volta che si apre (controllaA)
    @Override
    public void onNewToken(@NonNull String gettone) {
        cassetto(this).edit().putString("gettone", gettone).apply();
    }

    static void mostra(Context x, String c) {
        try {
            JSONObject d = new JSONObject(busta(x).apri(da64(c)));
            String tag = d.optString("tag", "scacchi"), testo = d.optString("x");
            boolean chat = tag.startsWith("m-");
            NotificationManager nm = x.getSystemService(NotificationManager.class);
            NotificationChannel canale = new NotificationChannel(chat ? "messaggi" : "partite", chat ? "Messaggi" : "Partite e sfide", NotificationManager.IMPORTANCE_HIGH);
            nm.createNotificationChannel(canale);
            Intent i = new Intent(x, MainActivity.class).putExtra("vai", d.optString("u")).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
            nm.notify(
                tag,
                0,
                new NotificationCompat.Builder(x, canale.getId())
                    .setSmallIcon(R.drawable.avviso)
                    .setColor(x.getColor(R.color.oro))
                    .setContentTitle(d.optString("t", "64 Squares"))
                    .setContentText(testo)
                    .setStyle(new NotificationCompat.BigTextStyle().bigText(testo))
                    .setCategory(chat ? NotificationCompat.CATEGORY_MESSAGE : NotificationCompat.CATEGORY_SOCIAL)
                    .setContentIntent(PendingIntent.getActivity(x, tag.hashCode(), i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE))
                    .setAutoCancel(true)
                    .build()
            );
        } catch (Exception e) {
            Log.w("64Squares", "un avviso che non si apre", e);
        }
    }
}
