#!/usr/bin/env bash
set -euo pipefail

# Never use an external PostgreSQL connection or expose the fixture admin URL.
[[ ${TESTERLAB_CI_DB_CONTAINER:-} =~ ^supabase_db_testerlab-ci-[a-z0-9]{8}$ ]] || exit 1
exec docker exec --user postgres -i "$TESTERLAB_CI_DB_CONTAINER" \
  psql -XAtq -v ON_ERROR_STOP=1 -h /var/run/postgresql -U supabase_admin -d postgres -f - < "$1"
