#!/usr/bin/env bash
# Unpacks a release tarball into /var/www/alam/releases/<ts>, points "current" at it and reloads pm2.
# Usage: sudo bash install.sh /tmp/alam-release.tar.gz   (run as a user that owns /var/www/alam)
set -euo pipefail
TARBALL="$1"; BASE=/var/www/alam; TS=$(date +%Y%m%d%H%M%S)
mkdir -p "$BASE/releases/$TS" "$BASE/shared/data"; chmod 700 "$BASE/shared/data"
tar -xzf "$TARBALL" -C "$BASE/releases/$TS"
cp "$BASE/releases/$TS/deploy/run.sh" "$BASE/run.sh"; chmod +x "$BASE/run.sh"
[ -f "$BASE/shared/.env" ] || { cp "$BASE/releases/$TS/deploy/env.example" "$BASE/shared/.env"; chmod 600 "$BASE/shared/.env"; }
ln -sfn "$BASE/releases/$TS" "$BASE/current"
if pm2 describe alam-website >/dev/null 2>&1; then pm2 reload alam-website --update-env; else pm2 start "$BASE/releases/$TS/deploy/ecosystem.config.js"; fi
pm2 save
# keep last 5 releases
ls -1dt "$BASE"/releases/* | tail -n +6 | xargs -r rm -rf
echo "Deployed release $TS"
