#!/bin/bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
MACOS_DIR="$ROOT_DIR/macos-app"
APP_BUNDLE="$ROOT_DIR/HaruOs.app"
DMG_TMP="$MACOS_DIR/.dmg-stage"

VERSION=$(/usr/libexec/PlistBuddy -c "Print :CFBundleShortVersionString" "$MACOS_DIR/Info.plist")
DMG_NAME="HaruOs-${VERSION}-universal.dmg"
DMG_OUT="$ROOT_DIR/$DMG_NAME"

# 1. Build the Universal HaruOs.app (Apple Silicon arm64 + Intel x86_64)
bash "$MACOS_DIR/build-macos-app.sh"

echo ""
echo "==> 8. Preparing drag-to-Applications DMG staging folder..."
rm -rf "$DMG_TMP" "$DMG_OUT"
mkdir -p "$DMG_TMP"
ditto "$APP_BUNDLE" "$DMG_TMP/HaruOs.app"
ln -s /Applications "$DMG_TMP/Applications"

echo "==> 9. Creating compressed Universal DMG ($DMG_NAME)..."
hdiutil create \
  -volname "HaruOs" \
  -srcfolder "$DMG_TMP" \
  -ov \
  -format UDZO \
  -imagekey zlib-level=9 \
  "$DMG_OUT"

rm -rf "$DMG_TMP"

echo ""
echo "✓ Universal macOS DMG ready: $DMG_OUT"
ls -lh "$DMG_OUT"
echo "✓ SHA-256:"
shasum -a 256 "$DMG_OUT"
