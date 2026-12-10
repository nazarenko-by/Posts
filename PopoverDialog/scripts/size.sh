#!/bin/sh
# Вага JS: Radix Dialog без React (react/react-dom зовнішні) і вся сторінка radix.html з React; esbuild --minify, gzip -9.
set -e
npx esbuild src/only-radix.js --bundle --minify --format=esm --external:react --external:react-dom --external:react/jsx-runtime \
  --define:process.env.NODE_ENV='"production"' --outfile=dist/radix-only.js --log-level=warning
npx esbuild src/radix.jsx --bundle --minify --jsx=automatic --define:process.env.NODE_ENV='"production"' --outfile=public/radix.js --log-level=warning
for f in dist/radix-only.js public/radix.js; do printf "%-22s %8d B  gzip %7d B\n" "$f" "$(wc -c <"$f")" "$(gzip -9c "$f" | wc -c)"; done
