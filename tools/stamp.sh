#!/bin/sh
# Run before publishing. Puts a new version on every script and style link so browsers fetch the update at once.
cd "$(dirname "$0")/.." && V=$(date +%Y%m%d%H%M%S)
sed -i -E "s/(style\.css|js\/(hub|play)\.js)(\?v=[0-9]+)?\"/\1?v=$V\"/" index.html play.html
sed -i -E "s/(common|star-hints)\.js(\?v=[0-9]+)?'/\1.js?v=$V'/; s/(import\(\`\.\/\\$\{g\}\.js)(\?v=[0-9]+)?\`/\1?v=$V\`/" js/*.js
echo "version $V"
