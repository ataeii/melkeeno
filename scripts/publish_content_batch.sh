#!/bin/bash
# Publishes the pending article seed scripts to production. Safe to re-run: every script upserts by slug.
# Run from anywhere with the VPN OFF:  bash scripts/publish_content_batch.sh
set -e
cd "$(dirname "$0")/.."

echo "== 1. server reachable?"
ssh -o ConnectTimeout=20 melkeeno-prod 'echo up'

echo "== 2. backup before touching the DB"
ssh melkeeno-prod '/var/www/melkeeno/scripts/backup_khanedade.sh' | tail -3

echo "== 3. copy seed scripts"
rsync -az scripts/_guide_common.js scripts/seed_*.js scripts/add_guide_photos.js melkeeno-prod:/var/www/melkeeno/scripts/

echo "== 4. run seeds in order"
SEEDS="seed_open_kitchen_iran.js"
for i in 3 4 5 6 7 8 9 10 11 12; do SEEDS="$SEEDS seed_neighborhood_guides_batch$i.js"; done
SEEDS="$SEEDS seed_region_guides_1_11.js"
[ -f scripts/seed_region_guides_12_22.js ] && SEEDS="$SEEDS seed_region_guides_12_22.js"
# photos go last: they only touch articles that already exist
[ -f scripts/add_guide_photos.js ] && SEEDS="$SEEDS add_guide_photos.js"
for f in $SEEDS; do
  echo "-- $f"
  ssh melkeeno-prod "cd /var/www/melkeeno && export MONGODB_URI=\"\$(grep '^MONGODB_URI=' .env.production | cut -d= -f2- | tr -d '\"')\" && node scripts/$f"
done

echo "== 5. spot-check live pages (HTTP status)"
for s in ashpazkhane-open-khanevade-irani mahalle-pasdaran-tehran mahalle-narmak-tehran mantaghe-1-tehran mantaghe-6-tehran; do
  printf '%s ' "$s"; curl -s -o /dev/null -w '%{http_code}\n' "https://khanedade.ir/articles/$s"
done
echo "DONE"
