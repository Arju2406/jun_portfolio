#!/bin/sh
set -e

# Render injects PORT at runtime (Render's own default is 10000)
PORT="${PORT:-8080}"

# Apache must listen on Render's port, on all interfaces
printf 'Listen 0.0.0.0:%s\n' "$PORT" > /etc/apache2/ports.conf
sed "s/__PORT__/${PORT}/g" /etc/apache2/sites-available/000-default.conf.template \
    > /etc/apache2/sites-available/000-default.conf

# Laravel writes logs, compiled views, cache and the SQLite file here
chown -R www-data:www-data storage bootstrap/cache database

exec "$@"
