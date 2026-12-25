#!/bin/sh
# Pasang gateway ke Cloudflare. Untuk database KOSONG. Jalankan di folder gerbang/ setelah `npx wrangler login`.
set -e
for p in "DB_AUTH skema-auth" "DB_AUTH daftar-shop" "DB_LEARN skema-akademi" "DB_SHOP skema-shop"; do
  set -- $p
  npx wrangler d1 execute "$1" --remote --file="sql/$2.sql"
done
npx wrangler deploy
npx wrangler secret put SETUP_KEY
