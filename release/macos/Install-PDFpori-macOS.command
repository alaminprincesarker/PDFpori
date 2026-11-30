#!/bin/bash
set -e
echo "======================================================"
echo "  PDFpori 1.4.0 - Native Rust macOS Installer"
echo "======================================================"
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
APP_BUNDLE="$SCRIPT_DIR/PDFpori.app"
ENTITLEMENTS="$SCRIPT_DIR/entitlements.plist"

if [ -f "$PROJECT_ROOT/Cargo.toml" ] && command -v cargo >/dev/null 2>&1; then
    echo "[1/4] Compiling native macOS Rust binary (cargo build --release)..."
    cd "$PROJECT_ROOT"
    cargo build --release
    cp "target/release/PDFpori-Rust" "$APP_BUNDLE/Contents/MacOS/PDFpori-bin"
    chmod +x "$APP_BUNDLE/Contents/MacOS/PDFpori-bin"
fi

chmod +x "$APP_BUNDLE/Contents/MacOS/PDFpori"
if [ -f "$APP_BUNDLE/Contents/MacOS/PDFpori-bin" ]; then
    chmod +x "$APP_BUNDLE/Contents/MacOS/PDFpori-bin"
fi

echo "[2/4] Clearing macOS Gatekeeper quarantine attributes..."
xattr -cr "$APP_BUNDLE" 2>/dev/null || true

SIGN_ID="${APPLE_SIGNING_IDENTITY:-}"
if [ -z "$SIGN_ID" ]; then
    SIGN_ID=$(security find-identity -v -p codesigning 2>/dev/null | awk -F'"' '/Developer ID Application/ {print $2; exit}')
fi

echo "[3/4] Signing PDFpori.app bundle (Hardened Runtime + Entitlements)..."
if [ -n "$SIGN_ID" ]; then
    echo "      Using identity: $SIGN_ID"
    if [ -f "$ENTITLEMENTS" ]; then
        codesign --force --deep --options runtime --timestamp --entitlements "$ENTITLEMENTS" --sign "$SIGN_ID" "$APP_BUNDLE"
    else
        codesign --force --deep --options runtime --timestamp --sign "$SIGN_ID" "$APP_BUNDLE"
    fi
else
    echo "      No Developer ID certificate found; applying Apple Silicon compatible ad-hoc signature..."
    if [ -f "$ENTITLEMENTS" ]; then
        codesign --force --deep --options runtime --entitlements "$ENTITLEMENTS" --sign - "$APP_BUNDLE"
    else
        codesign --force --deep --options runtime --sign - "$APP_BUNDLE"
    fi
fi

echo "[4/4] Installing PDFpori.app to /Applications & registering LaunchServices..."
rm -rf "/Applications/PDFpori.app"
cp -R "$APP_BUNDLE" "/Applications/PDFpori.app"
xattr -cr "/Applications/PDFpori.app" 2>/dev/null || true
codesign --verify --deep --strict "/Applications/PDFpori.app" || true
/System/Library/Frameworks/CoreServices.framework/Frameworks/LaunchServices.framework/Support/lsregister -f "/Applications/PDFpori.app" || true

echo "Done! PDFpori is installed in /Applications/PDFpori.app"
open -a "/Applications/PDFpori.app"
