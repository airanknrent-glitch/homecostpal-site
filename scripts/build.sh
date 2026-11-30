#!/usr/bin/env bash
# Build content.json + minified hcp.js into dist/. Fails if any post check fails.
set -euo pipefail
cd "$(dirname "$0")/.."
node build.js
# PHP plugin + theme into dist (same layout as wp-content)
cp php/mu-plugins/hcp-core.php dist/mu-plugins/
rm -rf dist/mu-plugins/hcp-core/inc && cp -r php/mu-plugins/hcp-core/inc dist/mu-plugins/hcp-core/
mkdir -p dist/themes && rm -rf dist/themes/homecostpal && cp -r php/theme/homecostpal dist/themes/
SRC=dist/mu-plugins/hcp-core/assets/hcp.src.js
OUT=dist/mu-plugins/hcp-core/assets/hcp.js
if [ -x /opt/npm-tools/node_modules/esbuild/bin/esbuild ]; then ES=/opt/npm-tools/node_modules/esbuild/bin/esbuild; else ES="npx -y esbuild@0.24.0"; fi
$ES "$SRC" --minify --target=es2015 --outfile="$OUT" --log-level=warning
rm -f "$SRC"
# Pinterest pins: schedule new ones (plan/pins_schedule.json) and render images not yet live
python3 scripts/make_pins.py
node -e "require('./engine.js')" && echo "BUILD OK: $(ls -la $OUT | awk '{print $5}') bytes hcp.js"
