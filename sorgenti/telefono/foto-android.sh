#!/bin/bash
# le foto e le prove sul telefono Android simulato (lo accende app.yml)
cd "$(dirname "$0")" && mkdir -p foto
adb shell settings put secure immersive_mode_confirmations confirmed; adb shell settings put global stylus_handwriting_enabled 0
adb install -r giro.apk && node foto.mjs android app.squares64.giro foto
# e quella che si dà da provare: si apre?
adb install -r 64-squares-prova.apk && adb shell am start -n app.squares64.prova/app.squares64.MainActivity && sleep 14 && adb exec-out screencap -p > foto/90-app-di-prova.png
adb shell dumpsys package com.google.android.webview | grep -m1 versionName | tee -a foto/esito.txt; adb shell pidof app.squares64.prova >/dev/null && echo "OK l'app di prova è aperta" | tee -a foto/esito.txt || echo "NO l'app di prova si è chiusa" | tee -a foto/esito.txt
adb shell input keyevent 3; sleep 2; adb shell input swipe 540 2000 540 600 300; sleep 3; adb exec-out screencap -p > foto/91-fra-le-app.png
