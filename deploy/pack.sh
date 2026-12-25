#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
grep -qE '^WHATSAPP_NUMBER=[0-9]{8,15}$' .env || { echo "Set WHATSAPP_NUMBER in .env, then build again (see .env.example)." >&2; exit 1; }
rm -rf .pack && mkdir .pack
cp -r .next/standalone/. .pack/
rm -rf .pack/.next/static && cp -r .next/static .pack/.next/static
[ -d public ] && cp -r public .pack/public
rm -rf .pack/data .pack/alam-release.tar.gz; mkdir -p .pack/deploy; cp deploy/* .pack/deploy/
tar -czf alam-release.tar.gz -C .pack . && rm -rf .pack
ls -lh alam-release.tar.gz
