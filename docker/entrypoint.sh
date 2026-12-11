#!/bin/sh
set -eu

lockfile=/app/package-lock.json
stamp=/app/node_modules/.package-lock.sha256

if [ -f "$lockfile" ]; then
    current_hash=$(sha256sum "$lockfile" | cut -d " " -f 1)

    if [ ! -f "$stamp" ] || [ "$(cat "$stamp")" != "$current_hash" ]; then
        echo "package-lock.json changed, installing dependencies..."
        npm ci
        printf "%s\n" "$current_hash" > "$stamp"
    fi
fi

exec "$@"