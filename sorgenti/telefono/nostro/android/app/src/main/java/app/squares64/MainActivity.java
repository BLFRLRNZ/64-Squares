package app.squares64;

import android.os.Bundle;
import android.webkit.WebSettings;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(AvvisiPlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
    }

    // chi ha ingrandito i caratteri del telefono li trova più grandi anche qui, ma solo finché le pagine restano intere
    @Override
    public void onResume() {
        super.onResume();
        WebSettings s = getBridge().getWebView().getSettings();
        if (s.getTextZoom() > 115) s.setTextZoom(115);
    }
}
