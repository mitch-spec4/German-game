#!/bin/sh
# Downloads the small German Vosk model (Apache 2.0, 46 MB) into the app's assets.
set -e
cd "$(dirname "$0")/.."
SUM=b7e53c90b1f0a38456f4cd62b366ecd58803cd97cd42b06438e2c131713d5e43
OUT=app/src/main/assets/model-de
ZIP=${1:-$(mktemp)}
[ -s "$ZIP" ] || curl -fL --retry 4 -C - -o "$ZIP" https://alphacephei.com/vosk/models/vosk-model-small-de-0.15.zip
echo "$SUM  $ZIP" | sha256sum -c -
TMP=$(mktemp -d)
unzip -q "$ZIP" -d "$TMP"
rm -rf "$OUT"
mv "$TMP/vosk-model-small-de-0.15" "$OUT"
rmdir "$TMP"
