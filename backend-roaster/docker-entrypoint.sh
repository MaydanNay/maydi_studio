#!/bin/sh
set -e

mkdir -p /app/data/uploads

# Named/bind volumes often mount as root — fix ownership then drop privileges
if [ "$(id -u)" = "0" ]; then
  chown -R appuser:appuser /app/data
  exec gosu appuser "$@"
fi

exec "$@"
