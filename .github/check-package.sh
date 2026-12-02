#!/usr/bin/env bash
set -euo pipefail

consumer=$(mktemp -d)
trap 'rm -rf "$consumer"' EXIT
(cd Modules/Spline && npm pack --pack-destination "$consumer")
tar -tzf "$consumer"/*.tgz > "$consumer/files"
for path in README.md LICENSE Package.swift ios/HybridSpline.swift android/build.gradle \
  android/src/main/java/com/margelo/nitro/app/spline/HybridSpline.kt \
  nitro.json src/index.ts nitrogen/generated/hybrid-classes.json; do
  grep -Fxq "package/$path" "$consumer/files"
done

cd "$consumer"
echo '{"name":"consumer","private":true}' > package.json
echo '{"name":"Consumer"}' > app.json
mkdir -p ios/NitroUI.xcodeproj android
bun add ./nitro-ui-spline-*.tgz nitro-ui-cli@0.3.0 react@19.3.0
bun run nitro-ui prepare
test -f .nitro/native/app-spline/Package.swift
grep -q Spline .nitro/android/packages.json
