#!/bin/sh
# Renders store art layers with headless Edge into store/raw (needs the preview server on :8766).
EDGE="/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PROF="$(mktemp -d)"
for s in play word danger ice shop win about menu; do
  "$EDGE" --headless=new --disable-gpu --hide-scrollbars --user-data-dir="$PROF" --window-size=480,980 --force-device-scale-factor=2.25 \
    --virtual-time-budget=4000 --screenshot="$(cygpath -w "$ROOT/store/raw/$s.png")" "http://localhost:8766/#shot=$s" 2>/dev/null
done
for s in icon_bg icon_fg; do
  "$EDGE" --headless=new --disable-gpu --hide-scrollbars --user-data-dir="$PROF" --window-size=512,512 --force-device-scale-factor=2 --default-background-color=00000000 \
    --virtual-time-budget=3000 --screenshot="$(cygpath -w "$ROOT/store/raw/$s.png")" "http://localhost:8766/#shot=$s" 2>/dev/null
done
rm -rf "$PROF"
ls -la "$ROOT/store/raw"
