#!/usr/bin/env bash
set -e
echo "=== Smart Era: Сборка Desktop (Setup / Portable) ==="
npm install
npm run build
npx electron-builder --config electron-builder.json
node scripts/organize-builds.mjs
echo "Готово! Файлы сборки находятся в папке release/Setup и release/Portable"
