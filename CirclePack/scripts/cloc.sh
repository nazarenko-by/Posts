#!/bin/sh
# Рядки коду NBY Shop по кожному файлу (запускати в корені ShopProject) → src/cloc.json
npx cloc app components context hooks lib store prisma --by-file --json --quiet > "$(dirname "$0")/../src/cloc.json"
