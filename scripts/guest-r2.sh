#!/usr/bin/env bash
# CI only: needs CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID.
# The mininet-guest bucket is served publicly at https://storage.mininet.mingjun.dev.
set -euo pipefail
cd "$(dirname "$0")/.."

bucket=mininet-guest
key=$(node scripts/guest-key.mjs)

content_type() {
  case "$1" in
    *.json) echo application/json ;;
    *.txt | *.config) echo 'text/plain; charset=utf-8' ;;
    *) echo application/octet-stream ;;
  esac
}

put() {
  local file=$1 name
  name=$(basename "$file")
  pnpm exec wrangler r2 object put "$bucket/$key/$name" --file "$file" \
    --content-type "$(content_type "$name")" \
    --cache-control 'public, max-age=31536000, immutable' --remote
}

case "${1:-}" in
  exists)
    pnpm exec wrangler r2 object get "$bucket/$key/guest.json" --remote --pipe \
      >/dev/null 2>&1
    ;;
  upload)
    dir=${2:?usage: guest-r2.sh upload <dir>}
    for file in "$dir"/*; do
      [ "$(basename "$file")" = guest.json ] || put "$file"
    done
    # Last, because `exists` checks guest.json: its presence means a complete upload.
    put "$dir/guest.json"
    ;;
  *)
    echo 'usage: guest-r2.sh exists | upload <dir>' >&2
    exit 2
    ;;
esac
