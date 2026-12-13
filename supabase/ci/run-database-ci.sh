#!/usr/bin/env bash
set -euo pipefail

cd -- "$(git -C "$(dirname -- "${BASH_SOURCE[0]}")" rev-parse --show-toplevel)"
fixture_dir=$PWD/supabase/ci
export LC_ALL=C
export DOCKER_HOST=unix:///var/run/docker.sock
unset DOCKER_CONTEXT SUPABASE_ACCESS_TOKEN SUPABASE_DB_PASSWORD SUPABASE_PROJECT_ID SUPABASE_PROJECT_REF
export SUPABASE_EXPERIMENTAL_STACK_ENABLED=0

# No linked project, cached credentials, or app migrations during provider bootstrap.
workdir=$(mktemp -d "${RUNNER_TEMP:-${TMPDIR:-/tmp}}/testerlab-ci-XXXXXXXX")
export SUPABASE_HOME=$workdir/home
project_id=$(basename "$workdir" | tr '[:upper:]' '[:lower:]')
export TESTERLAB_CI_DB_CONTAINER=supabase_db_$project_id
mkdir -p "$SUPABASE_HOME" "$workdir/supabase/migrations"

cli() { npx --yes supabase@3.6.0 --workdir "$workdir" "$@"; }
fail() { echo "$*" >&2; exit 1; }
psql_as_migration_owner() {
  docker exec -i "$TESTERLAB_CI_DB_CONTAINER" psql -XAtq -v ON_ERROR_STOP=1 \
    -h /var/run/postgresql -U postgres -d postgres "$@"
}

started=false
cleanup() {
  local result=$?
  if [[ $started == true ]]; then
    cli stop --no-backup || result=1
  fi
  rm -rf -- "$workdir"
  exit "$result"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

# Fail before touching Docker if a previously applied migration changed.
sha256sum --strict --check "$fixture_dir/be-02-migrations.sha256"

port=$(python3 - <<'PY'
import socket
with socket.socket() as sock:
    sock.bind(('0.0.0.0', 0))
    print(sock.getsockname()[1])
PY
)
[[ $port =~ ^[0-9]+$ && $port != 54322 ]] || fail 'Cannot allocate an isolated database port'
cat > "$workdir/supabase/config.toml" <<EOF_CONFIG
project_id = "$project_id"

[db]
port = $port
major_version = 17

[api]
schemas = ["api"]

[auth]
enabled = true

[db.seed]
enabled = false
EOF_CONFIG

printf 'Starting disposable database %s on runner port %s\n' "$project_id" "$port"
started=true
cli db start

# The default local CLI connection uses postgres, not the provider bootstrap admin.
echo 'Migration login (current role | session role | superuser | create role | bypass RLS):'
psql_as_migration_owner -f - < "$fixture_dir/assert-migration-role.sql"

migrations=(supabase/migrations/*.sql)
for migration in "${migrations[@]}"; do
  filename=${migration##*/}
  printf '%s\n' "${filename%%_*}"
done > "$workdir/expected-ledger"
cp -- "${migrations[@]}" "$workdir/supabase/migrations/"
(cd "$workdir" && sha256sum --strict --check "$fixture_dir/be-02-migrations.sha256")
cli migration up --local

psql_as_migration_owner -c 'select version from supabase_migrations.schema_migrations order by version' \
  > "$workdir/actual-ledger"
diff -u "$workdir/expected-ledger" "$workdir/actual-ledger"
printf 'Verified %s migration ledger entries, in timestamp order\n' "${#migrations[@]}"

# Capture the actual deployed role/ACL invariants with the ordinary migration login.
psql_as_migration_owner -f - < "$fixture_dir/assert-final-security.sql" > "$workdir/security-before"
cat "$workdir/security-before"

# No role changes for the pgTAP runner: provider admin opens local-only fixture
# sessions; the unchanged SQL files switch to the real roles for role assertions.
set +e
prove --exec 'bash supabase/ci/run-pgtap-file.sh' supabase/tests/*.test.sql | tee "$workdir/pgtap.log"
tap_result=$?
set -e
psql_as_migration_owner -f - < "$fixture_dir/assert-final-security.sql" > "$workdir/security-after"
diff -u "$workdir/security-before" "$workdir/security-after"
echo 'Role, ACL and RLS checks unchanged after pgTAP'
[[ $tap_result == 0 ]] || exit "$tap_result"
awk -F '[=, ]+' '/^Files=[0-9]+, Tests=[0-9]+,/ { complete = ($2 >= 9 && $4 >= 96) }
  END { exit !complete }' "$workdir/pgtap.log" || fail 'The full BE-02 pgTAP baseline did not execute'

# Two independent fixture backends SET ROLE to postgres (baseline) or anon (provider).
node "$fixture_dir/check-publication-lock.mjs" docker exec --user postgres -i "$TESTERLAB_CI_DB_CONTAINER" \
  psql -XAtq -v ON_ERROR_STOP=1 -h /var/run/postgresql -U supabase_admin -d postgres

cli db advisors --local --level info --fail-on error
