#!/bin/sh
set -eu
docker run --rm \
  -v /opt/wheel-of-life/certbot/conf:/etc/letsencrypt \
  -v /opt/wheel-of-life/certbot/www:/var/www/certbot \
  certbot/certbot:latest renew --webroot -w /var/www/certbot --quiet
cd /opt/wheel-of-life
docker compose exec -T proxy nginx -s reload
