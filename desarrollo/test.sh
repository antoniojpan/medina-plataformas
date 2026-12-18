#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
node_modules/.bin/esbuild pruebas.js --bundle --platform=node --format=cjs --outfile=verify.cjs --log-level=warning
node verify.cjs
