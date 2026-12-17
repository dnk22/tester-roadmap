#!/usr/bin/env bash
set -euo pipefail

cd -- "$(git -C "$(dirname -- "${BASH_SOURCE[0]}")" rev-parse --show-toplevel)"
export LC_ALL=C DOCKER_HOST=unix:///var/run/docker.sock
unset DOCKER_CONTEXT SUPABASE_STACK SUPABASE_SERVICES_HOSTNAME SUPABASE_ACCESS_TOKEN \
  SUPABASE_DB_PASSWORD SUPABASE_PROJECT_ID SUPABASE_PROJECT_REF SUPABASE_URL SUPABASE_SERVICE_ROLE_KEY
export SUPABASE_EXPERIMENTAL_STACK_ENABLED=0
umask 077

dir=$(mktemp -d "${RUNNER_TEMP:-${TMPDIR:-/tmp}}/testerlab-browser-XXXXXXXX")
project=$(basename "$dir" | tr '[:upper:]' '[:lower:]')
export SUPABASE_HOME="$dir/home"
export TESTERLAB_BROWSER_DB_CONTAINER="supabase_db_$project"
[[ $TESTERLAB_BROWSER_DB_CONTAINER =~ ^supabase_db_testerlab-browser-[a-z0-9]{8}$ ]]
mkdir -p "$SUPABASE_HOME" "$dir/supabase/migrations"
cli() { npx --yes supabase@3.6.0 --workdir "$dir" "$@"; }
started=false
storage_preview_pid=
cleanup() {
  local result=$?
  if [[ -n $storage_preview_pid ]]; then
    kill "$storage_preview_pid" 2>/dev/null || true
    wait "$storage_preview_pid" 2>/dev/null || true
  fi
  if [[ $started == true ]]; then cli stop --no-backup >"$dir/stop.log" 2>&1 || result=1; fi
  rm -rf -- "$dir"
  exit "$result"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

# Allocate the published ports together so the disposable stack does not
# fall back to a service's shared local default (e.g. Mailpit at 54324).
read -r api_port db_port shadow_port studio_port smtp_ui_port analytics_port inspector_port < <(python3 - <<'PY'
import socket
sockets=[socket.socket() for _ in range(7)]
for item in sockets:
    item.bind(('0.0.0.0', 0))
print(' '.join(str(item.getsockname()[1]) for item in sockets))
PY
)
for port in "$api_port" "$db_port" "$shadow_port" "$studio_port" "$smtp_ui_port" "$analytics_port" "$inspector_port"; do
  [[ $port =~ ^[0-9]+$ && $port -gt 1024 ]]
done
cat > "$dir/supabase/config.toml" <<CONFIG
project_id = "$project"

[api]
enabled = true
port = $api_port
schemas = ["api"]
extra_search_path = ["public", "extensions"]
max_rows = 1000

[db]
port = $db_port
shadow_port = $shadow_port
major_version = 17

[studio]
port = $studio_port

[local_smtp]
port = $smtp_ui_port

[analytics]
port = $analytics_port

[edge_runtime]
inspector_port = $inspector_port

[db.seed]
enabled = false

[auth]
enabled = true
site_url = "http://127.0.0.1"

[auth.email]
enabled = true
enable_confirmations = false
CONFIG

pg_as_owner() {
  docker exec --user postgres -i "$TESTERLAB_BROWSER_DB_CONTAINER" \
    psql -XAtq -v ON_ERROR_STOP=1 -h /var/run/postgresql -U postgres -d postgres "$@"
}
bash supabase/ci/check-integrated-migrations.sh
migrations=(supabase/migrations/*.sql)
# The integrated Web Core baseline has 21 migrations. Future reviewed
# forward migrations must be replayed too; never silently ignore a suffix.
[[ ${#migrations[@]} -ge 21 ]]
migration_count=${#migrations[@]}
verify_ledger() {
  local wanted=${1:-$migration_count} file
  for file in "${migrations[@]:0:wanted}"; do
    basename "$file" | cut -d_ -f1
  done > "$dir/expected-ledger"
  pg_as_owner -c 'select version from supabase_migrations.schema_migrations order by version' > "$dir/actual-ledger"
  diff -u "$dir/expected-ledger" "$dir/actual-ledger"
  [[ $(wc -l < "$dir/actual-ledger") -eq $wanted ]]
}
assert_local_traffic_closed() {
  local path code
  for path in /rest/v1/ /graphql/v1 /auth/v1/health; do
    code=0
    curl --silent --noproxy '*' --connect-timeout 1 --max-time 2 \
      "http://127.0.0.1:$api_port$path" >/dev/null 2>&1 || code=$?
    [[ $code == 7 ]] || {
      printf 'Disposable traffic barrier not proven at %s (curl %s)\n' "$path" "$code" >&2
      return 1
    }
  done
}
started=true
# Rehearse the actual hosted migration order with the real locally started
# PostgreSQL but no public data/Auth process. This proves the disposable
# writer barrier, not any particular setting on Hosted DEV.
cli db start
assert_local_traffic_closed
pg_as_owner -f - < supabase/ci/assert-migration-role.sql
sha256sum --strict --check supabase/ci/be-02-migrations.sha256
sha256sum --strict --check supabase/ci/web-core-prefix.sha256
cp -- "${migrations[@]:0:11}" "$dir/supabase/migrations/"
cli migration up --local
verify_ledger 11
[[ $(pg_as_owner -c 'select count(*) from auth.users') == 0 ]]
[[ $(pg_as_owner -c 'select count(*) from private.demo_content_registry') == 6 ]]
cp -- "${migrations[@]:11}" "$dir/supabase/migrations/"
printf '%s\n' "${migrations[@]:11}" | sed 's,.*/,,' > "$dir/expected-dry-suffix"
cli db push --dry-run --skip-vault --yes --output-format json > "$dir/observed-dry-run" 2>&1
node supabase/ci/assert-dry-run.mjs "$dir/observed-dry-run" "$dir/expected-dry-suffix"
verify_ledger 11
cli migration up --local
verify_ledger
assert_local_traffic_closed
pg_as_owner -f - < supabase/ci/assert-final-security.sql
[[ $(pg_as_owner -c "select count(*) from pg_catalog.pg_tables where schemaname in ('platform','private')") == 22 ]]
printf 'Disposable cutover: 11 -> %s exact migrations, 22 app tables, direct DB available while REST/GraphQL/Auth are unreachable.\n' "$migration_count"
# The production publication CLI requires the SQL connection itself to
# report loopback, not a Docker NAT bridge. Give it a psql shim confined to
# the named disposable container and that container's actual TCP port.
internal_port="$(pg_as_owner -c 'show port;')"
[[ $internal_port =~ ^[0-9]+$ ]]
export TESTERLAB_BROWSER_INTERNAL_PORT="$internal_port"
mkdir "$dir/bin"
cat > "$dir/bin/psql" <<'PSQL'
#!/usr/bin/env bash
set -euo pipefail
[[ ${TESTERLAB_BROWSER_DB_CONTAINER:-} =~ ^supabase_db_testerlab-browser-[a-z0-9]{8}$ ]]
[[ ${PGHOST:-} == 127.0.0.1 && ${PGPORT:-} == "$TESTERLAB_BROWSER_INTERNAL_PORT" ]]
[[ ${PGUSER:-} == postgres ]]
[[ ${PGDATABASE:-} == postgres || ${PGDATABASE:-} == testerlab_bank_ci ]]
[[ $# -eq 3 && $1 == -XAtqw && $2 == -v && $3 == ON_ERROR_STOP=1 ]]
exec docker exec --user postgres -i -e "PGPASSWORD=${PGPASSWORD:-}" -e "PGOPTIONS=${PGOPTIONS:-}" \
  "$TESTERLAB_BROWSER_DB_CONTAINER" psql -h 127.0.0.1 -p "$PGPORT" -U postgres -d "$PGDATABASE" "$@"
PSQL
chmod 700 "$dir/bin/psql"
export PATH="$dir/bin:$PATH"

# Clone only the freshly migrated disposable database, before Auth or REST
# opens. The original empty stack remains unchanged for the browser journeys.
pg_as_owner -c 'create database testerlab_bank_ci template postgres;'
(
  cd website
  TESTERLAB_DISPOSABLE_BANK_CI=1 \
    TESTERLAB_PUBLISH_DB_URL="postgresql://postgres@127.0.0.1:$internal_port/testerlab_bank_ci" \
    node tests/fixtures/wc-int-01/smoke-question-bank-import.mjs
)
pg_as_owner -c 'drop database testerlab_bank_ci;'
cli stop
# Exercise the pinned default Auth/PostgREST stack, including the gateway
# and Auth email transport. Its own health checks must all pass.
if ! cli start > "$dir/start.log" 2>&1; then
  echo 'Disposable Supabase failed to start the real Auth/API stack.' >&2
  python3 - "$dir/start.log" <<'PYLOG' >&2
import re
import sys
from pathlib import Path

lines = Path(sys.argv[1]).read_text(errors="replace").splitlines()
for line in lines[-48:]:
    if re.search(r"(password\s*[=:]|authorization\s*:|\bapi[_ -]?key\s*[=:]|secret\s*[=:])", line, re.I):
        continue
    line = re.sub(r"\x1b\[[0-?]*[ -/]*[@-~]", "", line)
    line = re.sub(r"postgres(?:ql)?://[^\s'\"]+|eyJ[\w.-]{12,}|sb_(?:secret|publishable)_[-\w]+", "[redacted]", line)
    if line:
        print(line[:500])
PYLOG
  exit 1
fi
verify_ledger
pg_as_owner -c "notify pgrst, 'reload schema';"
# Machine-readable local status includes other variables never passed on.
# Only pass the disposable web publishable key and ordinary migration login.
cli status --output json --override-name 'api.url=CI_API,db.url=CI_DB,auth.publishable_key=CI_PUBLIC_KEY' >"$dir/status.json" 2>"$dir/status.log"
node --input-type=module - "$dir/status.json" "$api_port" "$db_port" "$internal_port" > "$dir/browser.env" <<'NODE'
import {readFileSync} from "node:fs";
const [file,wantedApi,wantedDb,internalPort] = process.argv.slice(2);
const state = JSON.parse(readFileSync(file,"utf8"));
const [api,db,key] = [state.CI_API ?? state.API_URL ?? state.api?.url,
  state.CI_DB ?? state.DB_URL ?? state.db?.url,
  state.CI_PUBLIC_KEY ?? state.PUBLISHABLE_KEY ?? state.auth?.publishable_key];
let a, d;
try { a = new URL(api); d = new URL(db); }
catch { throw new Error("Invalid local endpoint."); }
if (a.href!==`http://127.0.0.1:${wantedApi}/` || d.hostname!=="127.0.0.1" ||
    d.port!==wantedDb || d.pathname!=="/postgres" || d.username!=="postgres" ||
    !/^sb_publishable_[A-Za-z0-9_-]+$/u.test(key))
  throw new Error("Unexpected local API, database or publishable key.");
d.port=internalPort;
d.search="";
d.hash="";
console.log(a.origin);
console.log(d.href);
console.log(key);
NODE
mapfile -t values < "$dir/browser.env"
[[ ${#values[@]} -eq 3 ]]
export TESTERLAB_BROWSER_API_URL="${values[0]}"
export TESTERLAB_BROWSER_DB_URL="${values[1]}"
export TESTERLAB_BROWSER_PUBLISHABLE_KEY="${values[2]}"
export TESTERLAB_DISPOSABLE_REAL_STACK=1
export TESTERLAB_BROWSER_EMPTY_REVISION_FILE="$dir/empty-revision.txt"
cd website
node tests/fixtures/wc-int-01/smoke-managed-publication.mjs
node tests/fixtures/wc-int-01/smoke-real-stack.mjs
node tests/fixtures/wc-int-01/smoke-storage-startup.mjs
node tests/fixtures/wc-int-01/smoke-lesson-open.mjs

# The precise owner/storage regression remains in the isolated fixture
# configuration: it is never built into the normal site or hosted here.
storage_port=$(python3 - <<'PYPORT'
import socket
with socket.socket() as sock:
    sock.bind(('127.0.0.1', 0))
    print(sock.getsockname()[1])
PYPORT
)
storage_origin="http://127.0.0.1:$storage_port"
config=tests/fixtures/data-core-v2/astro.config.mjs
pnpm exec astro build --config "$config"
pnpm exec astro preview --config "$config" --host 127.0.0.1 --port "$storage_port" > "$dir/storage-preview.log" 2>&1 &
storage_preview_pid=$!
ready=false
for try in $(seq 1 60); do
  if curl --noproxy '*' -fsS "$storage_origin/__fixtures/data-core-v2/" >/dev/null 2>&1; then
    ready=true
    break
  fi
  sleep .25
done
[[ $ready == true ]]
DATA_CORE_V2_SMOKE_URL="$storage_origin" node tests/fixtures/data-core-v2/smoke.mjs
