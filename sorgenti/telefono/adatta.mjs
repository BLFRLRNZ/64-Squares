// 64 Squares sul telefono: dopo «npx cap add android» o «npx cap add ios» mette nei progetti quello che è nostro: icone, nome, permessi, versione, firma.   node adatta.mjs
// I progetti non stanno nel repository: nascono ogni volta dal modello di Capacitor, e qui sta tutto quello che cambiamo. I file interi sono in nostro/
import { cpSync, rmSync, readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const qui = dirname(fileURLToPath(import.meta.url)), casa = join(qui, '../..');
const numero = /NUMERO,DATA='([\d.]+)'/.exec(readFileSync(join(casa, 'sorgenti/monta.py'), 'utf8'))[1], [a, b = 0] = numero.split('.').map(Number), codice = a * 1000 + b; // 3.46 → 3046: negli store può solo crescere
function cambia(f, L) { let t = readFileSync(f, 'utf8'); for (const [x, y] of L) { const k = typeof x === 'string' ? t.split(x).length - 1 : (t.match(new RegExp(x.source, x.flags.replace('g', '') + 'g')) || []).length; if (!k) throw Error(`${f}: non trovo ${x}. Il modello di Capacitor è cambiato?`); t = t.replace(x, y); } writeFileSync(f, t); }

if (existsSync(join(qui, 'android'))) {
  const A = join(qui, 'android/app'), R = join(A, 'src/main/res');
  for (const f of readdirSync(R)) if (/^drawable/.test(f)) rmSync(join(R, f), { recursive: true }); // le immagini d'apertura del modello: qui si comincia dal nero
  cpSync(join(qui, 'nostro/android'), join(qui, 'android'), { recursive: true });
  cambia(join(A, 'src/main/AndroidManifest.xml'), [
    ['<manifest xmlns:android="http://schemas.android.com/apk/res/android">', '<manifest xmlns:android="http://schemas.android.com/apk/res/android" xmlns:tools="http://schemas.android.com/tools">'],
    ['android:allowBackup="true"', 'android:name=".Casa"\n        android:allowBackup="true"\n        android:dataExtractionRules="@xml/copia"\n        android:fullBackupContent="@xml/copia_vecchia"'],
    ['<uses-permission android:name="android.permission.INTERNET" />', ['INTERNET', 'RECORD_AUDIO', 'MODIFY_AUDIO_SETTINGS', 'VIBRATE', 'POST_NOTIFICATIONS'].map(p => `<uses-permission android:name="android.permission.${p}" />`).join('\n    ') + '\n    <uses-feature android:name="android.hardware.microphone" android:required="false" />'],
    // le notifiche: le riceve Avvisi.java. Firebase lo accende Casa.java coi numeri che dà il server, quindi il suo avvio automatico si toglie; e finché nessuno accende le notifiche non chiede niente a Google
    ['    </application>', `
        <service android:name=".Avvisi" android:exported="false">
            <intent-filter><action android:name="com.google.firebase.MESSAGING_EVENT" /></intent-filter>
        </service>
        <meta-data android:name="firebase_messaging_auto_init_enabled" android:value="false" />
        <provider android:name="com.google.firebase.provider.FirebaseInitProvider" android:authorities="\${applicationId}.firebaseinitprovider" tools:node="remove" />
    </application>`],
  ]);
  cambia(join(A, 'build.gradle'), [
    [/versionCode \d+/, `versionCode ${codice}`], [/versionName "[^"]*"/, `versionName "${numero}"`],
    ["implementation project(':capacitor-android')", "implementation project(':capacitor-android')\n    implementation 'com.google.firebase:firebase-messaging:25.0.1'"], // la versione con cui Capacitor prova le sue notifiche
    ['aaptOptions {', "aaptOptions {\n             noCompress 'wasm', 'webp', 'woff2', 'jpg'"],
    // la versione da provare ha un nome e una firma suoi: convive con quella dello store, e la si può aggiornare da qualunque computer. La sua chiave è pubblica, e non vale per nient'altro
    ['    buildTypes {', `    signingConfigs {
        prova {
            storeFile file('../../prova.keystore')
            storePassword 'provaprova'
            keyAlias 'prova'
            keyPassword 'provaprova'
        }
    }
    buildTypes {
        prova {
            initWith release
            minifyEnabled false
            applicationIdSuffix '.prova'
            signingConfig signingConfigs.prova
            matchingFallbacks = ['release']
        }
        debug {
            applicationIdSuffix '.giro'
            signingConfig signingConfigs.prova
        }`],
  ]);
  console.log('android', numero, codice);
}
if (existsSync(join(qui, 'ios'))) {
  const I = join(qui, 'ios/App');
  cpSync(join(qui, 'nostro/ios'), join(qui, 'ios'), { recursive: true });
  cambia(join(I, 'App/Info.plist'), [
    [/(<key>CFBundleDevelopmentRegion<\/key>\s*<string>)[^<]*/, '$1it'],
    [/<\/dict>\s*<\/plist>\s*$/, `	<key>ITSAppUsesNonExemptEncryption</key>
	<false/>
	<key>NSMicrophoneUsageDescription</key>
	<string>Serve a registrare i messaggi vocali per i tuoi amici, e si accende solo mentre registri.</string>
	<key>NSCameraUsageDescription</key>
	<string>Serve se vuoi scattare una foto per il tuo profilo.</string>
	<key>NSPhotoLibraryUsageDescription</key>
	<string>Serve se vuoi scegliere una foto per il tuo profilo.</string>
</dict>
</plist>
`],
  ]);
  cambia(join(I, 'App.xcodeproj/project.pbxproj'), [[/MARKETING_VERSION = [^;]+;/g, `MARKETING_VERSION = ${numero};`], [/CURRENT_PROJECT_VERSION = [^;]+;/g, `CURRENT_PROJECT_VERSION = ${codice};`]]);
  console.log('ios', numero, codice);
}
