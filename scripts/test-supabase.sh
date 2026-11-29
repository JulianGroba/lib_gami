#!/usr/bin/env bash
# PostgreSQL 16 en Docker + stub + migración + seed + smoke test.
# Uso: bash scripts/test-supabase.sh
set -euo pipefail

container="gami-pg-ci"
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

cleanup() {
  docker rm -f "$container" >/dev/null 2>&1 || true
}
trap cleanup EXIT
cleanup

docker run --name "$container" -e POSTGRES_PASSWORD=gami -d postgres:16 >/dev/null

for _ in $(seq 1 40); do
  if docker exec "$container" pg_isready -U postgres 2>&1 | grep -q "accepting connections"; then
    break
  fi
  sleep 2
done

docker cp "$root/supabase/test/stub-local.sql" "$container:/tmp/stub.sql" >/dev/null
docker cp "$root/supabase/migrations/20261129000100_init.sql" "$container:/tmp/init.sql" >/dev/null
docker cp "$root/supabase/seed.sql" "$container:/tmp/seed.sql" >/dev/null
docker cp "$root/supabase/test/smoke.sql" "$container:/tmp/smoke.sql" >/dev/null

docker exec -e PGPASSWORD=gami "$container" psql -U postgres -d postgres -v ON_ERROR_STOP=1 \
  -f /tmp/stub.sql -f /tmp/init.sql -f /tmp/seed.sql -f /tmp/smoke.sql

echo "Validación de Supabase OK"
