#!/bin/bash
# Rebuilds design-system/components/bundle.js and bundle.css from components-src/.
# Run from anywhere: bash design-system/source/build.sh  (needs: npm install in this folder first)
set -e
HERE="$(cd "$(dirname "$0")" && pwd)"
OUT="$HERE/../components"
cd "$HERE/components-src"
"$HERE/node_modules/.bin/esbuild" index.jsx --bundle --format=iife --jsx-factory=React.createElement --jsx-fragment=React.Fragment --target=es2019 --minify-syntax --minify-whitespace --legal-comments=none --outfile=/tmp/pb.js --log-level=warning
NAMES=$(cat "$HERE/generators/catalog.json")
{ echo "/* @ds-bundle: {\"format\":4,\"namespace\":\"Pidols\",\"components\":$NAMES} */"; cat /tmp/pb.js; } > "$OUT/bundle.js"
cp bundle.css "$OUT/bundle.css"
if grep -q '</script\|<!--' "$OUT/bundle.js"; then echo "Bundle contains </script or <!--: fix before publishing"; exit 1; fi
wc -c "$OUT/bundle.js" "$OUT/bundle.css"
