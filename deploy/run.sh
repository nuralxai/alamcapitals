#!/usr/bin/env bash
# Starts the Next.js standalone server with env from /var/www/alam/shared/.env
set -a; [ -f /var/www/alam/shared/.env ] && . /var/www/alam/shared/.env; set +a
export PORT="${PORT:-3010}" HOSTNAME="${HOSTNAME_BIND:-127.0.0.1}" DATA_DIR="${DATA_DIR:-/var/www/alam/shared/data}" NODE_ENV=production
cd /var/www/alam/current && exec node server.js
