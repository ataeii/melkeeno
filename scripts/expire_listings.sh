#!/bin/bash
# Daily: retire user listings past their 30 days. Reads the shared secret from the app env.
set -a; . /var/www/melkeeno/.env.production; set +a
curl -s -m 60 -X POST -H "x-internal-secret: $USER_LISTING_SECRET" http://127.0.0.1:3000/api/internal/expire-listings
echo
