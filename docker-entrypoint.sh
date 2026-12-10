#!/bin/sh
set -e
cd /app

if [ ! -f .env ]; then
  tr -d '\r' < .env.example > .env
fi

exec "$@"