#!/bin/bash
# le foto e le prove sull'iPhone simulato (su un Mac, dopo xcodebuild)
cd "$(dirname "$0")" && mkdir -p foto
UDID=$(xcrun simctl list devices available -j | python3 -c "
import json,sys
d=json.load(sys.stdin)['devices'];c=[x for k,v in d.items() if 'iOS' in k for x in v if x['name'].startswith('iPhone')]
c.sort(key=lambda x:('Pro Max' not in x['name'],x['name']));print(c[0]['udid']);print(c[0]['name'],file=sys.stderr)")
xcrun simctl boot "$UDID"; xcrun simctl bootstatus "$UDID" -b >/dev/null
xcrun simctl status_bar booted override --time 9:41 --batteryState charged --batteryLevel 100 --cellularBars 4 --wifiBars 3
APP=$(find build -name App.app -path '*iphonesimulator*' | head -1); xcrun simctl install booted "$APP" && node foto.mjs iphone app.squares64 foto
xcrun simctl terminate booted app.squares64; sleep 2; xcrun simctl io booted screenshot foto/91-schermata-home.png
