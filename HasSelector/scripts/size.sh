#!/bin/sh
# Вага JS тієї самої форми на React Hook Form і чистого React; esbuild --minify, gzip -9.
set -e
mkdir -p dist
echo 'import{createRoot}from"react-dom/client";import{useState}from"react";function A(){const[s]=useState(0);return s}createRoot(document.body).render(A());' > dist/react-only.jsx
npx esbuild dist/react-only.jsx --bundle --minify --jsx=automatic --define:process.env.NODE_ENV='"production"' --outfile=dist/react.js --log-level=warning
npx esbuild src/rhf.jsx --bundle --minify --jsx=automatic --define:process.env.NODE_ENV='"production"' --outfile=dist/rhf.js --log-level=warning
for f in dist/react.js dist/rhf.js public/style.css; do printf "%-18s %8d B  gzip %7d B\n" "$f" "$(wc -c <"$f")" "$(gzip -9c "$f" | wc -c)"; done
