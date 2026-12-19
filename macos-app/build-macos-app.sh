#!/bin/bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
MACOS_DIR="$ROOT_DIR/macos-app"
NOTES_DIR="$ROOT_DIR/Notes"
APP_BUNDLE="$ROOT_DIR/HaruOs.app"
BUILD_TMP="$MACOS_DIR/.build"

echo "==> 1. Building HaruOs web production bundle..."
npm --prefix "$NOTES_DIR" exec vite -- build "$NOTES_DIR"

echo "==> 2. Preparing HaruOs.app bundle structure..."
rm -rf "$APP_BUNDLE" "$BUILD_TMP"
mkdir -p "$APP_BUNDLE/Contents/MacOS"
mkdir -p "$APP_BUNDLE/Contents/Resources/web"
mkdir -p "$BUILD_TMP/AppIcon.iconset"

echo "==> 3. Copying compiled web assets into app bundle..."
cp -R "$NOTES_DIR/dist/"* "$APP_BUNDLE/Contents/Resources/web/"
cp "$MACOS_DIR/Info.plist" "$APP_BUNDLE/Contents/Info.plist"

echo "==> 4. Generating custom terracotta HaruOs macOS icon (.icns)..."
swift "$MACOS_DIR/generate-icon.swift" "$BUILD_TMP/AppIcon.iconset"
iconutil -c icns "$BUILD_TMP/AppIcon.iconset" -o "$APP_BUNDLE/Contents/Resources/AppIcon.icns"

echo "==> 5. Compiling Universal macOS Swift binary (Apple Silicon arm64 + Intel x86_64)..."
swiftc -O \
  -target arm64-apple-macos13.0 \
  -framework Cocoa \
  -framework WebKit \
  "$MACOS_DIR/HaruOsApp.swift" \
  -o "$BUILD_TMP/HaruOs-arm64"

swiftc -O \
  -target x86_64-apple-macos13.0 \
  -framework Cocoa \
  -framework WebKit \
  "$MACOS_DIR/HaruOsApp.swift" \
  -o "$BUILD_TMP/HaruOs-x86_64"

lipo -create \
  "$BUILD_TMP/HaruOs-arm64" \
  "$BUILD_TMP/HaruOs-x86_64" \
  -output "$APP_BUNDLE/Contents/MacOS/HaruOs"

chmod +x "$APP_BUNDLE/Contents/MacOS/HaruOs"

echo "==> 6. Verifying Universal Mach-O architectures..."
lipo -info "$APP_BUNDLE/Contents/MacOS/HaruOs"

echo "==> 7. Ad-hoc signing HaruOs.app..."
codesign --force --deep --sign - "$APP_BUNDLE" >/dev/null 2>&1 || true

rm -rf "$BUILD_TMP"

echo ""
echo "✓ Built Universal native app (arm64 + x86_64): $APP_BUNDLE"
echo "✓ Local data saves automatically to: $HOME/Documents/HaruOsData"
