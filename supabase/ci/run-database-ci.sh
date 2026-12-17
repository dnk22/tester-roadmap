#!/usr/bin/env bash
set -euo pipefail

cd -- "$(git -C "$(dirname -- "${BASH_SOURCE[0]}")" rev-parse --show-toplevel)"
fixture_dir=$PWD/supabase/ci
export LC_ALL=C
export DOCKER_HOST=unix:///var/run/docker.sock
unset DOCKER_CONTEXT SUPABASE_ACCESS_TOKEN SUPABASE_DB_PASSWORD SUPABASE_PROJECT_ID SUPABASE_PROJECT_REF
unset SUPABASE_STACK SUPABASE_SERVICES_HOSTNAME SUPABASE_URL SUPABASE_SERVICE_ROLE_KEY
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

# Fail before touching Docker if any previously integrated migration changed.
sha256sum --strict --check "$fixture_dir/be-02-migrations.sha256"
sha256sum --strict --check "$fixture_dir/web-core-prefix.sha256"
bash "$fixture_dir/check-integrated-migrations.sh"
prefix=${TESTERLAB_DB_START_PREFIX:-0}
[[ $prefix == 0 || $prefix == 11 || $prefix == 12 ]] || fail 'Invalid disposable migration prefix'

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
ledger() {
  psql_as_migration_owner -c 'select version from supabase_migrations.schema_migrations order by version'
}
expected() {
  local limit=$1 i file
  for ((i=0; i<limit; i++)); do
    file=${migrations[i]##*/}
    printf '%s\n' "${file%%_*}"
  done
}
stage_range() {
  local first=$1 last=$2 i
  for ((i=first; i<last; i++)); do
    cp -- "${migrations[i]}" "$workdir/supabase/migrations/"
  done
}
compare_ledger() {
  local limit=$1
  diff -u <(expected "$limit") <(ledger)
  printf 'Verified %s migration ledger entries, in timestamp order\n' "$limit"
}
dry_suffix() {
  local first=$1 last=$2 i
  ledger > "$workdir/ledger-before-dry"
  cli db push --dry-run --skip-vault --yes --output-format json |& tee "$workdir/dry-run"
  ledger > "$workdir/ledger-after-dry"
  diff -u "$workdir/ledger-before-dry" "$workdir/ledger-after-dry"
  for ((i=first; i<last; i++)); do basename "${migrations[i]}"; done > "$workdir/expected-dry"
  node "$fixture_dir/assert-dry-run.mjs" "$workdir/dry-run" "$workdir/expected-dry"
}
run_suite() {
  local suite=$1 floor=$2 count
  shift 2
  count=$#
  [[ $count -gt 0 ]] || fail "No files for $suite"
  prove --exec 'bash supabase/ci/run-pgtap-file.sh' "$@" | tee "$workdir/$suite.tap"
  awk -v files="$count" -v tests="$floor" -F '[=, ]+' '
    /^Files=[0-9]+, Tests=[0-9]+,/ { complete = ($2 == files && $4 >= tests) }
    END { exit !complete }
  ' "$workdir/$suite.tap" || fail "Incomplete assertion evidence for $suite"
}

run_historical_suite() {
  local ref=$1 suite=$2 floor=$3 fixture file
  shift 3
  local files=()
  mkdir -p "$workdir/$suite"
  for file; do
    fixture="$workdir/$suite/${file##*/}"
    git show "$ref:$file" > "$fixture"
    files+=("$fixture")
  done
  run_suite "$suite" "$floor" "${files[@]}"
}

# The independent 11/12-prefix jobs use preserved historical assertions
# against the contracts they were written for before applying the exact suffix.
installed=0
if [[ $prefix != 0 ]]; then
  stage_range 0 "$prefix"
  (cd "$workdir" && sha256sum --strict --check "$fixture_dir/be-02-migrations.sha256")
  cli migration up --local
  compare_ledger "$prefix"
  installed=$prefix
  if [[ $prefix == 11 ]]; then
    run_historical_suite 31df9a6c8b73b0f0d1f98b2bd91dae37cdcf5494 \
      legacy_be02 96 supabase/tests/00[1-9]_*.test.sql
  else
    run_historical_suite 1a20d67347a97971809fc022da9353c8ea27d883 \
      legacy_registry 35 supabase/tests/010_*.test.sql
    stage_range 12 "${#migrations[@]}"
    dry_suffix 12 "${#migrations[@]}"
    # Keep only #13 in this temporary stack to replay its original bank
    # assertions. The prior dry run already proved the full 12→target suffix.
    for ((i=13; i<${#migrations[@]}; i++)); do
      rm -- "$workdir/supabase/migrations/${migrations[i]##*/}"
    done
    dry_suffix 12 13
    cli migration up --local
    compare_ledger 13
    run_historical_suite 954ff9708c5ed01df7bb3b9362fb8af6addcda3c \
      legacy_bank 73 supabase/tests/011_*.test.sql
    installed=13
  fi
fi
stage_range "$installed" "${#migrations[@]}"
(
  cd "$workdir"
  sha256sum --strict --check "$fixture_dir/be-02-migrations.sha256"
  sha256sum --strict --check "$fixture_dir/web-core-prefix.sha256"
)
# A fresh CLI may not create the migration metadata until the first apply;
# the empty lane proves clean replay, the upgrade lanes prove exact dry runs.
if [[ $installed != 0 ]]; then dry_suffix "$installed" "${#migrations[@]}"; fi
cli migration up --local
compare_ledger "${#migrations[@]}"
dry_suffix "${#migrations[@]}" "${#migrations[@]}"

# Capture actual ACL/RLS with the ordinary migration login. Test sessions
# never add a persistent grant or alter the migration login.
psql_as_migration_owner -f - < "$fixture_dir/assert-final-security.sql" > "$workdir/security-before"
cat "$workdir/security-before"
for test_id in 005 {012..029}; do
  required=(supabase/tests/"$test_id"_*.test.sql)
  [[ ${#required[@]} == 1 && -f ${required[0]} ]] || fail "Missing or ambiguous target pgTAP $test_id"
done
target_tests=(supabase/tests/005_*.test.sql)
for file in supabase/tests/[0-9][0-9][0-9]_*.test.sql; do
  [[ ${file##*/} < 012_ ]] || target_tests+=("$file")
done
set +e
( set -e; run_suite target 421 "${target_tests[@]}" )
tap_result=$?
set -e
psql_as_migration_owner -f - < "$fixture_dir/assert-final-security.sql" > "$workdir/security-after"
diff -u "$workdir/security-before" "$workdir/security-after"
echo 'Role, ACL and RLS checks unchanged after target pgTAP'
[[ $tap_result == 0 ]] || exit "$tap_result"

# Two independent fixture backends SET ROLE to postgres (baseline) or anon (provider).
node "$fixture_dir/check-publication-lock.mjs" docker exec --user postgres -i "$TESTERLAB_CI_DB_CONTAINER" \
  psql -XAtq -v ON_ERROR_STOP=1 -h /var/run/postgresql -U supabase_admin -d postgres

cli db advisors --local --level info --fail-on error

# Append a test-only migration after existing acceptance checks and only on the
# disposable fresh lane. Nothing in this fixture accepts a hosted database URL.
if [[ $prefix == 0 ]]; then
  node "$fixture_dir/test-dev-migration-disposable.mjs" "$workdir" "$port"
fi
