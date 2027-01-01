package app.squares64;

import android.app.Application;
import android.util.Log;

/** Parte prima di tutto il resto, anche quando l'app è chiusa e arriva una notifica: Firebase dev'essere già pronto. Chi non ha acceso le notifiche non ha i suoi numeri, e Firebase non parte nemmeno */
public class Casa extends Application {

    @Override
    public void onCreate() {
        super.onCreate();
        try {
            Avvisi.prepara(this);
        } catch (RuntimeException e) {
            Log.w("64Squares", "Firebase", e);
        }
    }
}
