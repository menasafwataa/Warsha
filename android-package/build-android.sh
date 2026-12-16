#!/bin/bash
# بناء APK للورشة من ملفات الويب الحالية. يتشغل من جذر المستودع.
# $1 = مسار مشروع الحزمة (افتراضي: /tmp/warsha-apk)
set -e
SRC="$(cd "$(dirname "$0")/.." && pwd)"
PKG="${1:-/tmp/warsha-apk}"
export JAVA_HOME="${JAVA_HOME:-/tmp/and/jdk17}"
export ANDROID_HOME="${ANDROID_HOME:-/tmp/and/sdk}"
export PATH="$JAVA_HOME/bin:$ANDROID_HOME/build-tools/34.0.0:$PATH"
mkdir -p "$PKG/www"
cp -t "$PKG/www" "$SRC"/*.js "$SRC"/*.html "$SRC"/*.css "$SRC"/*.png "$SRC"/*.webmanifest
cp -r "$SRC"/fonts "$SRC"/vendor "$PKG/www/"
cd "$PKG"
[ -d android ] || npx cap add android
npx cap sync android
cd android
[ -f local.properties ] || echo "sdk.dir=$ANDROID_HOME" > local.properties
./gradlew --no-daemon assembleDebug
ls -l app/build/outputs/apk/debug/app-debug.apk
