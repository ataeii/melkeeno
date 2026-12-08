#!/usr/bin/env bash
# Off-server copy: makes a fresh backup on melkeeno-prod, pulls the newest one to
# this Mac, then pushes it to the German (Hetzner) host. Keeps the last 14 there.
# Needs the VPN OFF (melkeeno-prod unreachable otherwise). Usage: bash scripts/backup_offsite.sh
set -euo pipefail
SRC=melkeeno-prod
DST=${1:-hetzner-ai2qatar}
DEST_DIR=/var/backups/khanedade-offsite
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT

ssh -o ConnectTimeout=20 "$SRC" 'echo source up' && ssh -o ConnectTimeout=20 "$DST" 'echo dest up'
ssh "$SRC" '/var/www/melkeeno/scripts/backup_khanedade.sh' | tail -2
LATEST=$(ssh "$SRC" 'ls -1 /var/backups/khanedade | grep -E "^[0-9]{8}-[0-9]{4}$" | tail -1')
test -n "$LATEST"
echo "latest: $LATEST"
rsync -az "$SRC:/var/backups/khanedade/$LATEST/" "$TMP/$LATEST/"
test -f "$TMP/$LATEST/DONE"
ssh "$DST" "mkdir -p $DEST_DIR && chmod 700 $DEST_DIR"
rsync -az "$TMP/$LATEST" "$DST:$DEST_DIR/"
ssh "$DST" "cd $DEST_DIR && ls -1d 2*/ | head -n -14 | xargs -r rm -rf; du -sh $DEST_DIR/*; ls $DEST_DIR/$LATEST"
echo "OFFSITE_OK $LATEST"
