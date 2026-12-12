#!/usr/bin/env bash
# Applies supabase/migrations/*.sql to the local dev database container, in order.
set -euo pipefail
cd "$(dirname "$0")/.."
for f in supabase/migrations/*.sql; do
  echo "applying $f"
  docker compose -f dev/docker-compose.yml exec -T db psql -v ON_ERROR_STOP=1 -U postgres -d postgres < "$f"
done
